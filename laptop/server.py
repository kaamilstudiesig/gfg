# /// script
# requires-python = ">=3.10"
# dependencies = ["fastapi", "uvicorn", "anthropic", "openai", "python-dotenv"]
# ///
"""Laptop server that rewrites the Python programs on AlgoNotes pages.

The website sends a "//" request here; this server asks an AI provider to rewrite the
page's program and sends the new program back. API keys stay on this laptop.

Run:  uv run laptop/server.py      (settings come from laptop/.env, see laptop/README.md)
"""

from __future__ import annotations

import hmac
import os
import re
import threading
import time
from pathlib import Path

import anthropic
import openai
import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv(Path(__file__).with_name(".env"))

PASSPHRASE = os.environ.get("PASSPHRASE", "")
PORT = int(os.environ.get("PORT", "8787"))
ALLOWED_ORIGINS = [o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "*").split(",") if o.strip()]
MAX_PER_MINUTE = int(os.environ.get("MAX_PER_MINUTE", "10"))

SYSTEM_PROMPT = (
    "You write complete, runnable Python 3 programs for students learning bio-inspired algorithms. "
    "You are given the current program, its sample input and a change request. Return the whole updated program "
    "in one ```python code block. If the input format or values change, add a second block fenced as ```input "
    "holding the new sample input, one value per line with a # comment naming each value. "
    "Keep reading input from stdin the way the current program does. Use only the standard library unless the "
    "request asks for something else. Comment the main steps and print clear results. Write nothing outside the blocks."
)

# Providers that speak the OpenAI chat-completions protocol: (label, base URL, key variable).
OPENAI_STYLE = {
    "openai": ("ChatGPT (OpenAI)", None, "OPENAI_API_KEY"),
    "gemini": ("Gemini (Google)", "https://generativelanguage.googleapis.com/v1beta/openai/", "GEMINI_API_KEY"),
    "openrouter": ("OpenRouter", "https://openrouter.ai/api/v1", "OPENROUTER_API_KEY"),
    "groq": ("Groq", "https://api.groq.com/openai/v1", "GROQ_API_KEY"),
    "deepseek": ("DeepSeek", "https://api.deepseek.com", "DEEPSEEK_API_KEY"),
    "mistral": ("Mistral", "https://api.mistral.ai/v1", "MISTRAL_API_KEY"),
}
CLAUDE_DEFAULT = "claude-opus-5-5"
# Claude models that accept server-side refusal fallbacks.
CLAUDE_FALLBACK_MODELS = {"claude-fable-5-2", "claude-fable-5-1", "claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5"}


def keep_model(provider: str, model_id: str) -> bool:
    """Hide embedding, audio and image models from the model list."""
    m = model_id.lower()
    if m.endswith(":batch"):
        return False
    if any(word in m for word in ("embed", "tts", "whisper", "audio", "image", "dall-e", "moderation", "realtime", "transcribe", "imagen", "veo")):
        return False
    if provider == "openai":
        return m.startswith(("gpt", "o1", "o3", "o4", "o5", "chatgpt"))
    if provider == "gemini":
        return "gemini" in m
    return True


# ---------- provider clients ----------

_openai_clients: dict[str, openai.OpenAI] = {}
_claude: anthropic.Anthropic | None = None


def openai_client(provider: str) -> openai.OpenAI:
    if provider not in _openai_clients:
        _, base_url, key_var = OPENAI_STYLE[provider]
        _openai_clients[provider] = openai.OpenAI(api_key=os.environ[key_var], base_url=base_url, timeout=300)
    return _openai_clients[provider]


def claude_client() -> anthropic.Anthropic:
    # Zero-arg client: ANTHROPIC_API_KEY, or a profile from `ant auth login`.
    global _claude
    if _claude is None:
        _claude = anthropic.Anthropic(timeout=600)
    return _claude


def configured_providers() -> list[str]:
    names = [p for p, (_, _, key) in OPENAI_STYLE.items() if os.environ.get(key)]
    if os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("CLAUDE_USE_ANT_LOGIN") == "1":
        names.insert(0, "claude")
    return names


_model_cache: dict[str, tuple[float, list[str]]] = {}


def list_models(provider: str) -> list[str]:
    cached = _model_cache.get(provider)
    if cached and time.time() - cached[0] < 600:
        return cached[1]
    if provider == "claude":
        ids = [m.id for m in claude_client().models.list()]
    else:
        ids = [m.id.removeprefix("models/") for m in openai_client(provider).models.list()]
        ids = sorted({i for i in ids if keep_model(provider, i)})
    _model_cache[provider] = (time.time(), ids)
    return ids


# ---------- calling a provider ----------


def ask_claude(model: str, message: str) -> str:
    client = claude_client()
    kwargs = dict(
        model=model,
        max_tokens=64000,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": message}],
    )
    if model in CLAUDE_FALLBACK_MODELS:
        # If a safety classifier declines, the API retries on a fallback model in the same call.
        with client.beta.messages.stream(betas=["server-side-fallback-2026-07-01"], fallbacks="default", **kwargs) as stream:
            response = stream.get_final_message()
    else:
        with client.messages.stream(**kwargs) as stream:
            response = stream.get_final_message()
    if response.stop_reason == "refusal":
        raise HTTPException(422, "Claude declined this request. Try rewording it.")
    text = "".join(block.text for block in response.content if block.type == "text")
    if response.stop_reason == "max_tokens":
        text += "\n# (cut off: the program hit the length limit)"
    return text


def ask_openai_style(provider: str, model: str, message: str) -> str:
    response = openai_client(provider).chat.completions.create(
        model=model,
        messages=[{"role": "system", "content": SYSTEM_PROMPT}, {"role": "user", "content": message}],
    )
    if not response.choices:
        return ""
    return response.choices[0].message.content or ""


def extract_program(reply: str) -> tuple[str, str | None, str | None]:
    """Returns (program, new sample input or None, warning or None). Never runs the code."""
    blocks = re.findall(r"```([A-Za-z0-9_+-]*)[ \t]*\r?\n(.*?)```", reply, flags=re.S)
    code_blocks = [body for lang, body in blocks if lang.lower() in ("python", "py", "python3", "")]
    input_blocks = [body for lang, body in blocks if lang.lower() in ("input", "text", "txt", "stdin")]
    if code_blocks:
        program = max(code_blocks, key=len)
    elif not blocks:
        program = reply  # some models skip the fences: accept it only if it is valid Python
        try:
            compile(program, "program.py", "exec")
        except SyntaxError:
            raise HTTPException(422, "The AI answered in words instead of sending a program. Try rewording the request.")
    else:
        raise HTTPException(422, "The AI didn't send back a Python program. Try rewording the request.")
    program = program.strip("\n").rstrip() + "\n"
    if not program.strip():
        raise HTTPException(422, "The AI sent back an empty program. Try again.")
    warning = None
    try:
        compile(program, "program.py", "exec")  # syntax check only
    except SyntaxError as e:
        warning = f"The new program has a syntax error on line {e.lineno}. You may need to fix it before running."
    new_input = input_blocks[-1].strip("\n").rstrip() + "\n" if input_blocks and input_blocks[-1].strip() else None
    return program, new_input, warning


# ---------- web server ----------

app = FastAPI(title="AlgoNotes laptop server", docs_url=None, redoc_url=None)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-Passphrase"],
)

_recent: list[float] = []
_lock = threading.Lock()


def check(passphrase: str | None) -> None:
    if not passphrase or not hmac.compare_digest(passphrase.encode(), PASSPHRASE.encode()):
        time.sleep(1)  # slows down guessing
        raise HTTPException(401, "Wrong passphrase.")


class GenerateRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)  # the change the student asked for
    topic: str = Field(default="", max_length=200)  # algorithm name, e.g. "Particle Swarm Optimization"
    context: str = Field(default="", max_length=6000)  # what the syllabus expects for this algorithm
    code: str = Field(default="", max_length=40000)  # the program currently on the page
    input: str = Field(default="", max_length=6000)  # its sample input
    provider: str | None = Field(default=None, max_length=40)  # optional: otherwise DEFAULT_PROVIDER
    model: str | None = Field(default=None, max_length=200)  # optional: otherwise that provider's default


def default_model(provider: str) -> str:
    model = os.environ.get(f"DEFAULT_MODEL_{provider.upper()}", "").strip()
    if model:
        return model
    if provider == "claude":
        return CLAUDE_DEFAULT
    models = list_models(provider)  # may raise: caught as a provider error
    if provider == "openrouter" and "openrouter/auto" in models:
        return "openrouter/auto"  # OpenRouter picks a suitable model itself
    if not models:
        raise HTTPException(503, f"{provider} lists no models. Set DEFAULT_MODEL_{provider.upper()} in the laptop's .env.")
    return models[0]


def pick_provider(requested: str | None) -> str:
    configured = configured_providers()
    if not configured:
        raise HTTPException(503, "No AI provider is set up on the laptop. Add an API key to its .env and restart the server.")
    if requested:
        if requested not in configured:
            raise HTTPException(400, f"Provider '{requested}' is not set up on the laptop.")
        return requested
    preferred = os.environ.get("DEFAULT_PROVIDER", "").strip().lower()
    if preferred and preferred not in configured:
        raise HTTPException(503, f"DEFAULT_PROVIDER is '{preferred}', but that provider has no API key in the laptop's .env.")
    return preferred or configured[0]


def build_message(req: GenerateRequest) -> str:
    parts = []
    if req.topic.strip():
        parts.append(f"Algorithm: {req.topic.strip()}")
    if req.context.strip():
        parts.append(f"What the course expects for this algorithm:\n{req.context.strip()}")
    if req.code.strip():
        parts.append(f"Current program:\n```python\n{req.code.strip()}\n```")
    if req.input.strip():
        parts.append(f"Its sample input:\n```input\n{req.input.strip()}\n```")
    parts.append(f"Change request from the student:\n{req.message.strip()}")
    return "\n\n".join(parts)


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/providers")
def providers(x_passphrase: str | None = Header(default=None)):
    check(x_passphrase)
    out = []
    for p in configured_providers():
        label = "Claude (Anthropic)" if p == "claude" else OPENAI_STYLE[p][0]
        try:
            models = list_models(p)
            error = None
        except Exception as e:  # a bad key or no network should not hide the other providers
            models, error = [], f"{type(e).__name__}: {e}"[:200]
        default = os.environ.get(f"DEFAULT_MODEL_{p.upper()}", "")
        if not default and p == "claude":
            default = CLAUDE_DEFAULT
        elif not default and p == "openrouter" and "openrouter/auto" in models:
            default = "openrouter/auto"  # OpenRouter picks a suitable model itself
        elif not default and models:
            default = models[0]
        out.append({"id": p, "label": label, "models": models, "default": default, "error": error})
    return {"providers": out}


@app.post("/generate")
def generate(req: GenerateRequest, x_passphrase: str | None = Header(default=None)):
    check(x_passphrase)
    if not req.message.strip():
        raise HTTPException(422, "The request is empty. Type what you want after //.")
    with _lock:
        now = time.time()
        _recent[:] = [t for t in _recent if now - t < 60]
        if len(_recent) >= MAX_PER_MINUTE:
            raise HTTPException(429, "Too many requests. Wait a minute and try again.")
        _recent.append(now)

    provider = pick_provider(req.provider)
    start = time.time()
    model = (req.model or "").strip() or "(default)"
    try:
        if model == "(default)":
            model = default_model(provider)
        message = build_message(req)
        if provider == "claude":
            reply = ask_claude(model, message)
        else:
            reply = ask_openai_style(provider, model, message)
    except HTTPException:
        raise
    except anthropic.AuthenticationError:
        raise HTTPException(502, "Claude rejected the API key on the laptop.")
    except anthropic.NotFoundError:
        raise HTTPException(502, f"Claude has no model called '{model}'.")
    except anthropic.RateLimitError:
        raise HTTPException(502, "Claude rate limit reached. Try again shortly.")
    except anthropic.APIStatusError as e:
        raise HTTPException(502, f"Claude error {e.status_code}: {e.message}"[:300])
    except anthropic.APIConnectionError:
        raise HTTPException(502, "The laptop could not reach Claude.")
    except openai.AuthenticationError:
        raise HTTPException(502, f"{provider} rejected the API key on the laptop.")
    except openai.NotFoundError:
        raise HTTPException(502, f"{provider} has no model called '{model}'.")
    except openai.RateLimitError:
        raise HTTPException(502, f"{provider} rate limit reached. Try again shortly.")
    except openai.APIStatusError as e:
        raise HTTPException(502, f"{provider} error {e.status_code}: {e.message}"[:300])
    except openai.APIConnectionError:
        raise HTTPException(502, f"The laptop could not reach {provider}.")
    except Exception as e:  # anything unexpected: report it instead of a bare 500
        print(f"generate failed: {type(e).__name__}: {e}")
        raise HTTPException(502, f"Something went wrong on the laptop ({type(e).__name__}). Check the server window.")

    if not reply or not reply.strip():
        raise HTTPException(502, "The AI sent back an empty answer. Try again.")
    program, new_input, warning = extract_program(reply)
    label = "Claude" if provider == "claude" else OPENAI_STYLE[provider][0]
    return {
        "program": program,
        "input": new_input,
        "warning": warning,
        "provider": label,
        "model": model,
        "seconds": round(time.time() - start, 1),
    }


if __name__ == "__main__":
    if len(PASSPHRASE) < 12:
        raise SystemExit("Set PASSPHRASE (at least 12 characters) in laptop/.env first.")
    print(f"Providers: {', '.join(configured_providers()) or 'none'}")
    uvicorn.run(app, host="127.0.0.1", port=PORT)
