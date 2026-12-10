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

import asyncio
import hashlib
import hmac
import json
import os
import re
from urllib.parse import unquote
import time
from collections import OrderedDict, defaultdict, deque
from pathlib import Path

import anthropic
import openai
import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv(Path(__file__).with_name(".env"))

PASSPHRASE = os.environ.get("PASSPHRASE", "")
PORT = int(os.environ.get("PORT", "8787"))
ALLOWED_ORIGINS = [o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "*").split(",") if o.strip()]


def env_int(name: str, default: int, low: int = 1) -> int:
    try:
        return max(low, int(os.environ.get(name, default)))
    except ValueError:
        return default


# How many people the laptop serves at once (see laptop/README.md, "Many students at once").
MAX_CONCURRENT = env_int("MAX_CONCURRENT", 4)  # AI calls running at the same time
MAX_QUEUE = env_int("MAX_QUEUE", 20, low=0)  # requests allowed to wait for a free slot
QUEUE_WAIT_SECONDS = env_int("QUEUE_WAIT_SECONDS", 120)  # longest wait in the queue
GENERATE_TIMEOUT = env_int("GENERATE_TIMEOUT", 280)  # longest single AI call
JOB_BUDGET = 285  # queue wait + AI call together, just under the page's 300-second limit
MAX_PER_MINUTE = env_int("MAX_PER_MINUTE", 30)  # new AI calls per minute, everyone together
MAX_PER_CLIENT_PER_MINUTE = env_int("MAX_PER_CLIENT_PER_MINUTE", 5)  # new AI calls per minute, per visitor
CACHE_SIZE = env_int("CACHE_SIZE", 200, low=0)  # finished answers kept for identical repeat requests
CACHE_SECONDS = env_int("CACHE_SECONDS", 900, low=0)
REQUIRE_PASSPHRASE = os.environ.get("REQUIRE_PASSPHRASE", "1").strip() != "0"  # 0 = no passphrase (testing only)

# Spending (see laptop/README.md, "Keeping AI costs low")
MAX_OUTPUT_TOKENS = env_int("MAX_OUTPUT_TOKENS", 6000, low=500)  # longest answer; the programs here need about 1,500
MAX_PER_DAY = env_int("MAX_PER_DAY", 300)  # new AI calls per day, everyone together
# A cheap model that is good at code. openrouter/auto can route to models that cost 50x more.
OPENROUTER_DEFAULT = "anthropic/claude-haiku-5.5"

SYSTEM_PROMPT = (
    "You write complete, runnable Python 3 programs for students learning bio-inspired algorithms. "
    "You are given the current program, its sample input and a change request. Return the whole updated program "
    "in one ```python code block. If the input format or values change, add a second block fenced as ```input "
    "holding the new sample input, one value per line with a # comment naming each value. "
    "Keep reading input from stdin the way the current program does. Use only the standard library unless the "
    "request asks for something else. Keep comments short and on the main steps only, change only "
    "what the request needs, and print clear results. Write nothing outside the blocks."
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


# ---------- provider clients (async: waiting on an AI never blocks other visitors) ----------

_openai_clients: dict[str, openai.AsyncOpenAI] = {}
_claude: anthropic.AsyncAnthropic | None = None


def openai_client(provider: str) -> openai.AsyncOpenAI:
    if provider not in _openai_clients:
        _, base_url, key_var = OPENAI_STYLE[provider]
        _openai_clients[provider] = openai.AsyncOpenAI(api_key=os.environ[key_var], base_url=base_url, timeout=GENERATE_TIMEOUT)
    return _openai_clients[provider]


def claude_client() -> anthropic.AsyncAnthropic:
    # Zero-arg client: ANTHROPIC_API_KEY, or a profile from `ant auth login`.
    global _claude
    if _claude is None:
        _claude = anthropic.AsyncAnthropic(timeout=GENERATE_TIMEOUT)
    return _claude


def configured_providers() -> list[str]:
    names = [p for p, (_, _, key) in OPENAI_STYLE.items() if os.environ.get(key)]
    if os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("CLAUDE_USE_ANT_LOGIN") == "1":
        names.insert(0, "claude")
    return names


_model_cache: dict[str, tuple[float, list[str]]] = {}
_model_locks: defaultdict[str, asyncio.Lock] = defaultdict(asyncio.Lock)


async def list_models(provider: str) -> list[str]:
    """Model ids from the provider, fetched once every 10 minutes however many requests ask."""
    async with _model_locks[provider]:
        cached = _model_cache.get(provider)
        if cached and time.time() - cached[0] < 600:
            return cached[1]
        if provider == "claude":
            ids = [m.id async for m in claude_client().models.list()]
        else:
            ids = [m.id.removeprefix("models/") async for m in openai_client(provider).models.list()]
            ids = sorted({i for i in ids if keep_model(provider, i)})
        _model_cache[provider] = (time.time(), ids)
        return ids


# ---------- calling a provider ----------


async def ask_claude(model: str, message: str) -> str:
    client = claude_client()
    kwargs = dict(
        model=model,
        max_tokens=MAX_OUTPUT_TOKENS,
        output_config={"effort": "low"},  # short, focused edits don't need deep thinking
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": message}],
    )
    if model in CLAUDE_FALLBACK_MODELS:
        # If a safety classifier declines, the API retries on a fallback model in the same call.
        async with client.beta.messages.stream(betas=["server-side-fallback-2026-07-01"], fallbacks="default", **kwargs) as stream:
            response = await stream.get_final_message()
    else:
        async with client.messages.stream(**kwargs) as stream:
            response = await stream.get_final_message()
    if response.stop_reason == "refusal":
        raise HTTPException(422, "Claude declined this request. Try rewording it.")
    text = "".join(block.text for block in response.content if block.type == "text")
    if response.stop_reason == "max_tokens":
        text += "\n# (cut off: the program hit the length limit)"
    return text


async def ask_openai_style(provider: str, model: str, message: str) -> str:
    extra = {"reasoning": {"effort": "low"}} if provider == "openrouter" else None  # less hidden thinking to pay for
    response = await openai_client(provider).chat.completions.create(
        model=model,
        max_tokens=MAX_OUTPUT_TOKENS,
        messages=[{"role": "system", "content": SYSTEM_PROMPT}, {"role": "user", "content": message}],
        extra_body=extra,
    )
    if response.usage:
        print(f"{provider} {model}: {response.usage.prompt_tokens} in, {response.usage.completion_tokens} out")
    if not response.choices:
        return ""
    choice = response.choices[0]
    if getattr(choice.message, "refusal", None) or choice.finish_reason == "content_filter":
        raise HTTPException(422, "The AI declined this request. Try rewording it.")
    text = choice.message.content or ""
    if choice.finish_reason == "length":
        text += "\n# (cut off: the program hit the length limit)"
    return text


def to_http(e: Exception, provider: str, model: str) -> HTTPException:
    """Turn a provider error into a message the page can show."""
    name = "Claude" if provider == "claude" else provider
    if isinstance(e, HTTPException):
        return e
    if isinstance(e, (anthropic.AuthenticationError, openai.AuthenticationError)):
        return HTTPException(502, f"{name} rejected the API key on the laptop.")
    if isinstance(e, (anthropic.NotFoundError, openai.NotFoundError)):
        return HTTPException(502, f"{name} has no model called '{model}'.")
    if isinstance(e, (anthropic.RateLimitError, openai.RateLimitError)):
        return HTTPException(503, f"{name} rate limit reached. Try again in a minute.")
    if isinstance(e, (anthropic.APITimeoutError, openai.APITimeoutError, asyncio.TimeoutError)):
        return HTTPException(504, f"{name} took too long to answer. Try a smaller change.")
    if isinstance(e, (anthropic.APIStatusError, openai.APIStatusError)):
        return HTTPException(502, f"{name} error {e.status_code}: {e.message}"[:300])
    if isinstance(e, (anthropic.APIConnectionError, openai.APIConnectionError)):
        return HTTPException(502, f"The laptop could not reach {name}.")
    print(f"generate failed: {type(e).__name__}: {e}".encode("ascii", "replace").decode())
    return HTTPException(502, f"Something went wrong on the laptop ({type(e).__name__}). Check the server window.")


def extract_program(reply: str) -> tuple[str, str | None, str | None]:
    """Returns (program, new sample input or None, warning or None). Never runs the code."""
    blocks = re.findall(r"^[ \t]*```[ \t]*([A-Za-z0-9_+-]*)[ \t]*\r?\n(.*?)^[ \t]*```[ \t]*\r?$", reply, flags=re.M | re.S)
    if not blocks:  # some models close a fence at the end of a line
        blocks = re.findall(r"```[ \t]*([A-Za-z0-9_+-]*)[ \t]*\r?\n(.*?)```", reply, flags=re.S)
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
    new_input = (input_blocks[-1].strip("\n").rstrip() + "\n" if input_blocks[-1].strip() else "") if input_blocks else None
    return program, new_input, warning


# ---------- web server ----------

api = FastAPI(title="AlgoNotes laptop server", docs_url=None, redoc_url=None, openapi_url=None)
MAX_BODY_BYTES = 200_000  # the biggest real request is about 60 KB


def size_limit(inner):
    """Refuses oversized bodies before they are read, so nobody can fill the laptop's memory."""

    async def limited(scope, receive, send):
        if scope["type"] == "http":
            length = dict(scope.get("headers") or []).get(b"content-length", b"0")
            if not length.isdigit() or int(length) > MAX_BODY_BYTES:
                response = JSONResponse({"detail": "The request is too large."}, status_code=413)
                return await response(scope, receive, send)
        return await inner(scope, receive, send)

    return limited


def client_id(request: Request) -> str:
    """Who is asking. Tailscale Funnel appends the visitor's real address to X-Forwarded-For,
    so the last entry is trusted; earlier entries could be typed in by the visitor."""
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded.strip():
        return forwarded.split(",")[-1].strip()[:64]
    return request.client.host if request.client else "unknown"


class Window:
    """Counts events per key over a sliding time window."""

    def __init__(self, seconds: float, max_keys: int = 10000):
        self.seconds = seconds
        self.max_keys = max_keys
        self.events: OrderedDict[str, deque[float]] = OrderedDict()  # least recently active first

    def count(self, key: str) -> int:
        cutoff = time.monotonic() - self.seconds
        while self.events:  # forget visitors who have been quiet for the whole window
            oldest = next(iter(self.events.values()))
            if oldest and oldest[-1] > cutoff:
                break
            self.events.popitem(last=False)
        q = self.events.get(key)
        if not q:
            return 0
        while q and q[0] <= cutoff:
            q.popleft()
        return len(q)

    def add(self, key: str) -> None:
        self.count(key)
        if key not in self.events and len(self.events) >= self.max_keys:
            self.events.popitem(last=False)  # memory stays bounded
        self.events.setdefault(key, deque()).append(time.monotonic())
        self.events.move_to_end(key)


_calls = Window(60)  # AI calls started, per visitor and in total ("*")
_daily = Window(24 * 3600)  # AI calls in the last 24 hours, for MAX_PER_DAY
_bad_passphrase = Window(300)  # wrong passphrases per visitor
LOCKOUT_AFTER = 8


async def check(passphrase: str | None, who: str) -> None:
    if not REQUIRE_PASSPHRASE:
        return  # turned off in .env: anyone with the address can use the laptop
    given = passphrase or ""
    if given.startswith("utf8:"):
        given = unquote(given[5:])
    if not given:  # first try from a new visitor: ask for it, don't count it as a guess
        raise HTTPException(401, "This laptop needs a passphrase.")
    right = bool(given) and hmac.compare_digest(given.encode(), PASSPHRASE.encode())
    # A locked-out address can't keep guessing, but the right passphrase still works,
    # so one person's typos can't lock out a whole class on the same school network.
    if _bad_passphrase.count(who) >= LOCKOUT_AFTER or _bad_passphrase.count("*") >= 200:
        if not right:
            raise HTTPException(429, "Too many wrong passphrases. Wait 5 minutes and try again.")
    if not right:
        _bad_passphrase.add(who)
        _bad_passphrase.add("*")
        await asyncio.sleep(1)  # slows down guessing without blocking anyone else
        raise HTTPException(401, "Wrong passphrase.")


class GenerateRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)  # the change the student asked for
    topic: str = Field(default="", max_length=200)  # algorithm name, e.g. "Particle Swarm Optimization"
    context: str = Field(default="", max_length=6000)  # what the syllabus expects for this algorithm
    code: str = Field(default="", max_length=40000)  # the program currently on the page
    input: str = Field(default="", max_length=6000)  # its sample input
    provider: str | None = Field(default=None, max_length=40)  # optional: otherwise DEFAULT_PROVIDER
    model: str | None = Field(default=None, max_length=200)  # optional: otherwise that provider's default


async def default_model(provider: str) -> str:
    model = os.environ.get(f"DEFAULT_MODEL_{provider.upper()}", "").strip()
    if model:
        return model
    if provider == "claude":
        return CLAUDE_DEFAULT
    models = await list_models(provider)  # may raise: turned into a provider error
    if provider == "openrouter":
        return OPENROUTER_DEFAULT if OPENROUTER_DEFAULT in models else "openrouter/auto"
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


# ---------- sharing work between visitors ----------


class Job:
    """One AI call. Visitors who send the exact same request at the same time share it."""

    def __init__(self, task: asyncio.Task):
        self.task = task
        self.waiters = 0
        self.abandoned = False  # cancelled because everyone left; never join it


_jobs: dict[str, Job] = {}
_cache: OrderedDict[str, tuple[float, dict]] = OrderedDict()
_slots = asyncio.Semaphore(MAX_CONCURRENT)
_running = 0
_waiting = 0
_admitted: set[asyncio.Task] = set()  # jobs accepted and not finished (running or queued)


def cache_get(key: str) -> dict | None:
    hit = _cache.get(key)
    if not hit:
        return None
    if time.monotonic() - hit[0] > CACHE_SECONDS:
        _cache.pop(key, None)
        return None
    _cache.move_to_end(key)
    return hit[1]


def cache_put(key: str, result: dict) -> None:
    if CACHE_SIZE == 0 or CACHE_SECONDS == 0:
        return
    _cache[key] = (time.monotonic(), result)
    _cache.move_to_end(key)
    while len(_cache) > CACHE_SIZE:
        _cache.popitem(last=False)


async def run_job(key: str, provider: str, model: str | None, message: str) -> dict:
    """Waits for a free slot, calls the AI and returns the page's answer."""
    global _running, _waiting
    queued_at = time.monotonic()
    _waiting += 1
    try:
        await asyncio.wait_for(_slots.acquire(), timeout=min(QUEUE_WAIT_SECONDS, JOB_BUDGET - 30))
    except asyncio.TimeoutError:
        raise HTTPException(503, "The laptop is busy with other students. Try again in a minute.")
    finally:
        _waiting -= 1
    _running += 1
    start = time.monotonic()
    chosen = model or "(default)"
    try:
        async def call_provider() -> str:
            nonlocal chosen
            chosen = model or await default_model(provider)
            if provider == "claude":
                return await ask_claude(chosen, message)
            return await ask_openai_style(provider, chosen, message)

        remaining = JOB_BUDGET - (time.monotonic() - queued_at)
        reply = await asyncio.wait_for(call_provider(), timeout=max(5, min(GENERATE_TIMEOUT, remaining)))
    except asyncio.CancelledError:
        raise  # everyone waiting left: stop paying for this call
    except Exception as e:
        raise to_http(e, provider, chosen)
    finally:
        _running -= 1
        _slots.release()

    if not reply or not reply.strip():
        raise HTTPException(502, "The AI sent back an empty answer. Try again.")
    program, new_input, warning = extract_program(reply)
    result = {
        "program": program,
        "input": new_input,
        "warning": warning,
        "provider": "Claude" if provider == "claude" else OPENAI_STYLE[provider][0],
        "model": chosen,
        "seconds": round(time.monotonic() - start, 1),
        "queued_seconds": round(start - queued_at, 1),
        "cached": False,
    }
    print(f"done: {result['provider']} {chosen} in {result['seconds']} s (waited {result['queued_seconds']} s)")
    if warning is None and "# (cut off:" not in program:
        cache_put(key, result)  # only clean answers are reused
    return result


async def wait_for_job(job: Job, request: Request) -> dict:
    """Waits for the shared job, but gives up (and frees the job) if this visitor disconnects."""
    job.waiters += 1
    try:
        while True:
            done, _ = await asyncio.wait({job.task}, timeout=1.0)
            if done:
                if job.task.cancelled():
                    raise HTTPException(503, "The request was cancelled on the laptop. Try again.")
                return job.task.result()
            if await request.is_disconnected():
                raise HTTPException(499, "Client closed the request.")
    finally:
        job.waiters -= 1
        if job.waiters == 0 and not job.task.done():
            job.abandoned = True
            job.task.cancel()


@api.get("/health")
async def health():
    return {"ok": True, "running": _running, "waiting": _waiting, "max_concurrent": MAX_CONCURRENT}


@api.get("/providers")
async def providers(request: Request, x_passphrase: str | None = Header(default=None)):
    await check(x_passphrase, client_id(request))

    async def one(p: str) -> dict:
        label = "Claude (Anthropic)" if p == "claude" else OPENAI_STYLE[p][0]
        try:
            models, error = await list_models(p), None
        except Exception as e:  # a bad key or no network should not hide the other providers
            models, error = [], f"{type(e).__name__}: {e}"[:200]
        try:
            default = await default_model(p) if not error else os.environ.get(f"DEFAULT_MODEL_{p.upper()}", "")
        except Exception:
            default = ""
        return {"id": p, "label": label, "models": models, "default": default, "error": error}

    return {"providers": await asyncio.gather(*(one(p) for p in configured_providers()))}


@api.post("/generate")
async def generate(req: GenerateRequest, request: Request, x_passphrase: str | None = Header(default=None)):
    who = client_id(request)
    await check(x_passphrase, who)
    if not req.message.strip():
        raise HTTPException(422, "The request is empty. Type what you want after //.")

    provider = pick_provider(req.provider)
    model = (req.model or "").strip() or None
    message = build_message(req)
    key = hashlib.sha256(json.dumps([provider, model, message]).encode()).hexdigest()

    cached = cache_get(key)
    if cached:  # someone asked exactly this a moment ago: free and instant
        return {**cached, "cached": True, "seconds": 0, "queued_seconds": 0}

    job = _jobs.get(key)
    if job is not None and (job.abandoned or job.task.done()):
        job = None
    if job is None:  # a new AI call: check limits first
        if _calls.count(who) >= MAX_PER_CLIENT_PER_MINUTE:
            raise HTTPException(429, "You've sent a lot of requests. Wait a minute and try again.")
        if _calls.count("*") >= MAX_PER_MINUTE:
            raise HTTPException(429, "The laptop is getting too many requests. Wait a minute and try again.")
        if _daily.count("*") >= MAX_PER_DAY:
            raise HTTPException(429, "Today's limit of AI requests is used up. Try again tomorrow.")
        if len(_admitted) >= MAX_CONCURRENT + MAX_QUEUE:
            raise HTTPException(503, "The laptop is busy with other students. Try again in a minute.")
        _calls.add(who)
        _calls.add("*")
        _daily.add("*")
        task = asyncio.create_task(run_job(key, provider, model, message))
        _admitted.add(task)
        task.add_done_callback(_admitted.discard)
        job = _jobs[key] = Job(task)
        task.add_done_callback(lambda _t, k=key, j=job: _jobs.pop(k, None) if _jobs.get(k) is j else None)
        task.add_done_callback(lambda t: t.cancelled() or t.exception())  # mark errors as seen
    return await wait_for_job(job, request)


# CORS goes outermost, so the page can read every answer, even an unexpected error.
app = CORSMiddleware(
    size_limit(api),
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-Passphrase"],
)

if __name__ == "__main__":
    if len(PASSPHRASE) < 12:
        raise SystemExit("Set PASSPHRASE (at least 12 characters) in laptop/.env first.")
    if PASSPHRASE == "change-me-to-a-long-random-phrase":
        raise SystemExit("PASSPHRASE is still the example from .env.example. Change it in laptop/.env first.")
    print(f"Providers: {', '.join(configured_providers()) or 'none'}")
    if not REQUIRE_PASSPHRASE:
        print("WARNING: REQUIRE_PASSPHRASE=0, so anyone with the address can use your API credit.")
    print(f"Up to {MAX_CONCURRENT} AI calls at once, {MAX_QUEUE} waiting.")
    uvicorn.run(app, host="127.0.0.1", port=PORT, timeout_keep_alive=30, proxy_headers=False)
