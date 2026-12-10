# Run the code-rewriting laptop server on Windows

Every algorithm page has a Python program with an editable **Input** box. When someone types `//` and a request in
that box (for example `// use 50 particles`), the website sends it to a small server running on a laptop. The laptop
asks an AI (ChatGPT, Gemini, Claude, OpenRouter, Groq, DeepSeek or Mistral) to rewrite the program, and the new code
replaces the code on the page.

The site uses **one** laptop for everyone: the address set in `lib/laptop.ts`. Anyone can follow this guide to run
their own copy of the site and laptop.

Your API keys stay on your laptop. The website never sees them.

```
Website  ──your request──►  Tailscale Funnel  ──►  server.py on your laptop  ──►  AI provider
         ◄──Python program──                   ◄──                        ◄──
```

You need about 15 minutes, a Windows 10 or 11 laptop, and at least one API key.

---

## 1. Get an API key

You only need one. Pick any:

| Provider | Where to get a key | Name in `.env` |
| --- | --- | --- |
| ChatGPT (OpenAI) | https://platform.openai.com/api-keys | `OPENAI_API_KEY` |
| Gemini (Google) | https://aistudio.google.com/apikey | `GEMINI_API_KEY` |
| Claude (Anthropic) | `ant auth login`, or a key from https://platform.claude.com | `ANTHROPIC_API_KEY` |
| OpenRouter (many models, one key) | https://openrouter.ai/keys | `OPENROUTER_API_KEY` |
| Groq | https://console.groq.com/keys | `GROQ_API_KEY` |
| DeepSeek | https://platform.deepseek.com/api_keys | `DEEPSEEK_API_KEY` |
| Mistral | https://console.mistral.ai/api-keys | `MISTRAL_API_KEY` |

Each provider bills you for what you use, and some have free tiers. Check their pricing page.

## 2. Download this project

Either:

- On the GitHub page, click **Code → Download ZIP**, then right-click the ZIP and choose **Extract All**, or
- If you have Git: `git clone https://github.com/kaamilstudiesig/gfg.git`

Everything you need is in the `laptop` folder.

## 3. Install uv

`uv` runs the server and installs Python and everything else it needs by itself.

Open **PowerShell** (press Start, type `powershell`, press Enter) and run:

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

Close PowerShell and open it again so it finds `uv`.

## 4. Add your settings

1. In the `laptop` folder, copy `.env.example` and name the copy `.env`.
   (In File Explorer, turn on **View → Show → File name extensions** so it isn't saved as `.env.txt`.)
2. Open `.env` in Notepad.
3. Set `PASSPHRASE` to a long phrase only you know, for example four random words. Anyone who knows it can spend
   your API credit through the website, so don't reuse a real password.
4. Paste your key after the matching name, for example `GEMINI_API_KEY=AIza...`. Leave the others empty.
5. Save.

**Claude without a key:** install the Anthropic CLI, run `ant auth login` once and sign in in the browser, then set
`CLAUDE_USE_ANT_LOGIN=1` in `.env`. On Windows the server must run in the same place you signed in: if `ant` runs in
WSL, start the server there with `uv run server.py` instead of `start-server.bat`. Otherwise use `ANTHROPIC_API_KEY`.

## 5. Start the server

Double-click **`start-server.bat`** in the `laptop` folder.

The first start takes a minute while it downloads what it needs. When you see a line like
`Uvicorn running on http://127.0.0.1:8787`, it's ready. **Keep this window open** while you use the website.

Check it: open http://127.0.0.1:8787/health in your browser. You should see `{"ok":true}`.

## 6. Make it reachable from the website (Tailscale Funnel)

The server only listens on your own laptop. Tailscale Funnel gives it a fixed, secure `https://` address the website
can call, without opening ports on your router.

1. Install Tailscale from https://tailscale.com/download/windows and sign in (a free personal account is enough).
2. In a new PowerShell window, run:

   ```powershell
   tailscale funnel --bg 8787
   ```

   The first time, it prints a link to turn on HTTPS and Funnel for your account. Open it, approve, and run the
   command again.
3. It prints your address, something like `https://your-laptop.your-tailnet.ts.net`. Copy it.

`--bg` keeps Funnel running in the background, even after a restart. To turn it off: `tailscale funnel --bg off`.

## 7. Point the website at your laptop

This goes in the website's code, once:

1. Open `lib/laptop.ts` and replace `https://YOUR-LAPTOP.YOUR-TAILNET.ts.net` with your address from step 6.
   (Or, on your hosting service such as Vercel, set the environment variable `NEXT_PUBLIC_LAPTOP_URL` to it. That wins
   over the file.)
2. Rebuild and deploy the site.
3. Optional: in `.env`, set `ALLOWED_ORIGINS` to your site's address (for example `https://your-site.vercel.app`) so
   only your site can call the laptop.

## 8. Use it

1. Open any algorithm page and scroll to **Python Implementation**.
2. In the **Input** box, add a line starting with `//` and your request, for example `// print every iteration`.
3. Click **Generate output** (or press Ctrl + Enter). The first time, the page asks for your passphrase and remembers it
   in that browser.
4. The new program replaces the code. **Restore original code** puts the original back.

The page sends the AI the current program, its input and what the syllabus expects for that algorithm, so requests
can be short. Your laptop has to be on and awake, with the `start-server.bat` window open. To choose which AI is used,
set `DEFAULT_PROVIDER` (and optionally `DEFAULT_MODEL_...`) in `.env`.

---

## Many students at once

One laptop can serve a whole class:

- Up to 4 AI calls run at the same time. Up to 20 more wait their turn, and the page shows **Generating…** while they
  wait. Waiting doesn't slow the laptop down: the server just waits on the AI provider.
- When several students send exactly the same request (same page, same code, same `//` line) at the same time, the
  laptop makes one AI call and sends the answer to all of them. The same request in the next 15 minutes is answered
  from memory, for free.
- If a student closes the page, their AI call is cancelled, unless someone else is waiting for the same answer.
- Each visitor can start 5 new AI calls a minute, and everyone together 30, so one person can't use up your credit.

Change these in `.env` (see `.env.example`). Open http://127.0.0.1:8787/health on the laptop to see how many calls are
running and waiting.

## Keeping AI costs low

- OpenRouter uses `anthropic/claude-haiku-5.5` by default, a cheap model that writes good code. Don't use
  `openrouter/auto`: it can pick models that cost 50 times more. To choose another model, set
  `DEFAULT_MODEL_OPENROUTER` in `.env`.
- Answers are capped at `MAX_OUTPUT_TOKENS`, and the AI is asked to think briefly and change only what was asked.
- Everyone together can start `MAX_PER_DAY` AI calls a day (300 by default).
- Repeat requests are answered from memory for free (see above).
- The server window shows the tokens each request used.

## Start automatically when Windows starts (optional)

1. Press **Win + R**, type `shell:startup`, press Enter.
2. Right-click `start-server.bat` → **Show more options → Create shortcut**, and move the shortcut into the folder that
   opened.

## Troubleshooting

| What you see | What to do |
| --- | --- |
| `'uv' is not recognized` | Close and reopen PowerShell after installing uv, or restart the laptop. |
| `Set PASSPHRASE (at least 12 characters)` | Your `.env` is missing, still named `.env.txt`, or the passphrase is too short. |
| `PASSPHRASE is still the example` | Change `PASSPHRASE` in `.env` to your own phrase. |
| Website says **This site's laptop address isn't set yet** | Do step 7, then rebuild the site. |
| Website says **Can't reach the laptop** | Check the server window is open, the laptop is awake, Tailscale is connected, and the address in `lib/laptop.ts` starts with `https://`. |
| Website says **Wrong passphrase** | It must match `PASSPHRASE` in `.env` exactly, including capitals. |
| **No AI provider is set up** or **rejected the API key** | Add or fix a key in `.env`, then close and reopen `start-server.bat`. |
| **DEFAULT_PROVIDER is ... but that provider has no API key** | Add that provider's key, or change `DEFAULT_PROVIDER`. |
| **has no model called ...** | Fix `DEFAULT_MODEL_...` in `.env`, or remove it to use the default. |
| **answered in words** or **didn't send back a Python program** | The AI didn't reply with code. Reword the request and try again. |
| **You've sent a lot of requests** / **getting too many requests** | One visitor may start 5 AI calls a minute, everyone together 30. Change `MAX_PER_CLIENT_PER_MINUTE` / `MAX_PER_MINUTE` in `.env`. |
| **The laptop is busy with other students** | 4 calls run at once and 20 can wait. Raise `MAX_CONCURRENT` / `MAX_QUEUE` if your API plan allows. |
| **Too many wrong passphrases** | 8 wrong tries lock that visitor out for 5 minutes. |

## Safety notes

- `.env` holds your keys. Never upload it, share it, or commit it to Git (this project's `.gitignore` already skips it).
- Your laptop answers on one public address, but only to requests with your passphrase, and it only writes programs. It
  never runs anything the website sends.
- To stop everything: close the server window and run `tailscale funnel --bg off`.
