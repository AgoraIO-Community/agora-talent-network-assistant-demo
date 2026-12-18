# Build a voice-guided startup talent application

Community recipe by [Hermes (@digitallysavvy)](https://github.com/digitallysavvy)

![A glass profile card above a colorful voice waveform](docs/recipe-cover.webp)

## 1. Overview

Give startup candidates a way to talk through what they built and what they want next. The applicant controls the draft. Quinn asks one question at a time. The browser renders the appropriate input from a bounded set of components. A student gets a graduation date and a work arrangement picker. A builder sees their project alongside a follow-up about individual impact. The last screen assembles a profile card and an editable review.

The [field map](APPLICATION.md) separates observed signup fields from the proposed profile stage. This is an independent practice app. Use fictional data.

## 2. Try it

Choose **Try voice with a sample profile**. Answer the founding question, say you study full time and give a future graduation date including the day. Choose two arrangements. Tap your newsletter preference and say “next.” Load the résumé example or dictate a brief background. Describe a project, your contribution, goals and constraints. Review the preferences and download the draft.

Edit student status to No. The date and work schedule disappear from both the screen and export. **Start over** clears the current draft. Reloading loses access to it.

## 3. How it works

1. Contact details remain in React state. After them the browser obtains an opaque session key. The sample shortcut skips typing those three fields.
2. The [session endpoint](app/api/session/route.ts) issues a channel token and starts an Agora Conversational AI agent. Deepgram handles speech recognition, OpenAI handles reasoning and MiniMax handles synthesis through the managed pipeline.
3. The model calls ReadDraft to discover the current field, exact choices and revision. RecordAnswer passes a field ID, value and revision to the [application endpoint](app/api/application/route.ts). A per-call secret authenticates the callback. The browser uses a separate session header.
4. The [flow reducer](lib/flow.ts) validates the answer and advances the draft. The tool returns the next question to Quinn. The server publishes an RTM invalidation without candidate data. The page fetches the new state and renders a date, choice group, editor or review. Sync can recover a missed event.
5. Clicks use the same reducer. A stale write fails safely. After changing the screen by hand, say “next” to cue Quinn. Only the applicant can choose the newsletter setting or download a file.

## 4. Setup

Use Node 24 and pnpm 9.15.9. Typed mode needs no service keys.

```sh
pnpm install --frozen-lockfile
cp -n env.local.example .env.local
pnpm dev
```

Open [the app](http://localhost:3000). For voice, enable Conversational AI and RTM in an Agora project. Supply the app ID in NEXT_PUBLIC_AGORA_APP_ID and the certificate in NEXT_AGORA_APP_CERTIFICATE. Keep the certificate server-side. Set AGENT_TOOL_SERVER_URL to a public HTTPS origin without a trailing slash. Restart the server after changing settings.

For local voice testing, forward authenticated POST requests to /api/application on the same process. For example, place a reverse proxy that permits only that callback in front of port 3000 and point ngrok at the proxy port. Disable tunnel inspection to avoid recording authorization headers. Keep the session endpoint private. Voice uses a microphone on localhost or HTTPS and may consume Agora credits.

## 5. Validation and production boundaries

Run `pnpm test`, `pnpm typecheck` and `pnpm build`. Check that a spoken answer updates the sidebar without a refresh, that edits invalidate old answers, and that declining the newsletter reaches the practice stage.

The demo uses a single Node process with at most 300 drafts. Keys expire 30 minutes after creation and expired entries are swept on subsequent access. No database or file upload is required. Spoken content reaches the configured voice services. Text answers after contact are stored in process memory. The export includes contact fields. No application is submitted.

Before public use add authentication, rate limits and spend limits, retention controls, consent and a shared transactional store if using multiple replicas. Only connect a real submission endpoint under an authorized integration with explicit final confirmation. Review any résumé text before use and keep untrusted file contents out of system instructions.
