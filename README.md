# StoryQuest Arena

**Speak your way through a story. Learn real facts. Out-duel an AI rival in real time.**

StoryQuest Arena is a voice-controlled multiplayer learning game built for hackathon speed and demo impact. Learners choose a topic, experience a narrated branching lesson powered by AI voices, answer lightning questions grounded in live web knowledge, then compete in a Quiz Battle Arena — all without relying on keyboard-first UX.

> Voice is the controller. Learning is the game. Competition makes it stick.

---

## Why it stands out

| Traditional edtech | StoryQuest Arena |
|---|---|
| Tap-based quizzes | Hands-free voice branching + spoken answers |
| Static question banks | Live educational content via Exa |
| Silent UI | Cinematic multi-character narration (ElevenLabs) |
| Solo practice | Real-time competitive arena (AI opponent MVP; human PvP stretch) |

Judges see the innovation in under 90 seconds: pick a topic → speak a story choice → hear a character respond → answer an Exa-sourced lightning question → race an AI opponent to the leaderboard.

---

## Two core features

### 1. Interactive AI Learning
Users enter (or speak) a study topic and receive a gamified, branching story lesson.

- Topic input via text or voice (Wispr Flow)
- Exa discovers fresh, source-grounded facts
- ElevenLabs narrates scenes with distinct narrator + character voices
- Spoken branch choices advance the plot (`"follow the river"`, `"challenge the claim"`)
- Checkpoint lightning questions reinforce learning

### 2. Quiz Battle Arena
After (or alongside) the lesson, players prove mastery in a timed competitive battle.

- **MVP:** Human vs simulated AI opponent (reliable on stage, zero networking risk)
- **Stretch:** Human vs Human rooms via Socket.IO
- Spoken answers + speed/streak scoring
- Live dual score bars and end-of-battle leaderboard
- Next-quest recommendations powered by Exa

---

## Technology stack

| Layer | Choice | Role |
|---|---|---|
| Framework | **Next.js 16** (App Router) | UI + server Route Handlers in one app |
| Language | **TypeScript** (strict) | End-to-end type safety |
| Styling | **Tailwind CSS v4** | Utility-first UI (no component libraries) |
| State | **Zustand** | Game engine / scores |
| Narration | **ElevenLabs** | Streaming TTS (`eleven_flash_v2_5`) |
| Voice input | **Wispr Flow** | Real-time speech-to-text (+ Web Speech fallback) |
| Content intelligence | **Exa API** | Facts, trending topics, source citations |
| Realtime (stretch) | **Socket.IO** | Shared multiplayer rooms |
| Hosting | **Render** | Single web service deploy |
| Package manager | **Yarn** (`nodeLinker: node-modules`) | Install & scripts |

**Architecture note:** There is no separate backend. Secure third-party integration lives in Next.js Route Handlers under `app/api/*`. Secrets never reach the browser.

---

## Quick start

### Prerequisites

- Node.js 20+
- Yarn 4+
- Accounts / API keys for [ElevenLabs](https://elevenlabs.io), [Exa](https://exa.ai), and [Wispr Flow](https://platform.wisprflow.ai) (org approval may be required for Wispr)

### 1. Clone & install

```bash
cd storyquest-arena
yarn install
```

### 2. Configure environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in real values:

```bash
# ElevenLabs — Profile → API Keys + Voice Library voice IDs
ELEVENLABS_API_KEY=your_elevenlabs_api_key
NARRATOR_VOICE_ID=your_narrator_voice_id
CHARACTER_VOICE_ID=your_character_voice_id

# Exa — Dashboard → API Keys
EXA_API_KEY=your_exa_api_key

# Wispr Flow — platform.wisprflow.ai → API Keys (server-side only)
WISPR_API_KEY=your_wispr_api_key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

| Variable | Where used | Client-visible? |
|---|---|---|
| `ELEVENLABS_API_KEY` | `/api/tts` | No |
| `NARRATOR_VOICE_ID` | `/api/tts` | No |
| `CHARACTER_VOICE_ID` | `/api/tts` | No |
| `EXA_API_KEY` | `/api/content` (+ suggestions) | No |
| `WISPR_API_KEY` | `/api/wispr-token` | No |
| `NEXT_PUBLIC_APP_URL` | Public app URL only | Yes (non-secret) |

> Never prefix secrets with `NEXT_PUBLIC_`. Never commit `.env.local`.

### 3. Run the app

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Development commands

```bash
yarn install          # install dependencies
yarn dev              # development server (http://localhost:3000)
yarn lint             # ESLint (eslint-config-next)
yarn lint --fix       # auto-fix
yarn tsc --noEmit     # type-check
yarn build            # production build
yarn start            # serve production build
```

Quality gate before considering work done: `yarn lint` and `yarn build` both succeed.

---

## Folder structure

Feature-first organization at the repo root (no `src/`):

```
storyquest-arena/
├── app/                         # App Router pages + layout
│   ├── page.tsx                 # Landing / topic entry
│   ├── arena/page.tsx           # Quiz Battle Arena screen
│   ├── globals.css              # Tailwind v4 entry (@import "tailwindcss")
│   └── api/
│       ├── tts/route.ts         # ElevenLabs streaming proxy
│       ├── content/route.ts     # Exa search proxy + cache
│       └── wispr-token/route.ts # Wispr client-token minting
├── components/                  # Presentational UI (Tailwind only)
│   ├── StoryPanel.tsx
│   ├── VoiceButton.tsx
│   ├── ScoreBar.tsx
│   ├── Leaderboard.tsx
│   └── ResultsScreen.tsx
├── lib/                         # Shared logic & types
│   ├── story/scienceArc.ts      # Branching story graph
│   ├── voice/useVoice.ts        # Wispr + Web Speech fallback
│   ├── audio/narrator.ts        # TTS playback queue
│   └── game/engine.ts           # Game state machine
├── docs/                        # Implementation plan & COSTAR prompts
├── .cursor/rules/               # AI assistant project rules
├── AGENTS.md                    # Development guidelines (source of truth)
├── .env.local.example           # Tracked env template
└── package.json
```

**Tailwind CSS v4:** styles enter via `@import "tailwindcss";` in `app/globals.css`. There is no `tailwind.config.ts` and no `@tailwind base/components/utilities` directives. Theme tokens use `@theme` in CSS.

---

## Architecture overview

```
┌─────────────┐     voice / click      ┌──────────────────┐
│   Browser   │ ───────────────────────►│  Next.js App     │
│  (React UI) │◄── audio + JSON ───────│  (App Router)    │
└─────────────┘                        └────────┬─────────┘
                                                │ Route Handlers
                     ┌──────────────────────────┼──────────────────────────┐
                     ▼                          ▼                          ▼
              ┌─────────────┐           ┌─────────────┐            ┌─────────────┐
              │ ElevenLabs  │           │  Exa API    │            │ Wispr Flow  │
              │   TTS       │           │  content    │            │  STT token  │
              └─────────────┘           └─────────────┘            └─────────────┘
```

### Layer responsibilities

| Layer | Responsibility |
|---|---|
| `app/api/*` | Validate input, call external APIs with server keys, return typed DTOs / error envelopes |
| `app/*` pages | Compose screens; RSC where useful for first paint |
| `components/*` | UI behavior, voice buttons, score bars (no secrets, no raw provider payloads) |
| `lib/*` | Story graph, voice hook, narrator queue, game engine, shared types |

Game state (story progress, scores, AI opponent) runs **client-side**. Caching for Exa is in-memory inside the Route Handler (fine for hackathon demos).

### API integrations

| Endpoint | Provider | Purpose |
|---|---|---|
| `POST /api/tts` | ElevenLabs | Stream narrator / character speech (`audio/mpeg`) |
| `POST /api/content` | Exa | Instant search + highlights → fact + source citation |
| `POST /api/wispr-token` | Wispr Flow | Mint short-lived client token for WebSocket STT |

Planned expansions (see roadmap): `/api/lesson`, `/api/topic-suggestions`, optional `server.js` + Socket.IO for PvP.

---

## Deployment (Render)

StoryQuest deploys as **one** Render Web Service — the Next.js app includes its own API routes.

### Steps

1. Push this repo to GitHub.
2. In [Render](https://render.com): **New → Web Service** → connect the repo.
3. Configure:
   - **Build command:** `yarn install && yarn build`
   - **Start command:** `yarn start`  
     (If multiplayer stretch is enabled later: `node server.js`)
4. Add the same environment variables from `.env.local.example` in the Render **Environment** tab (use real keys; never commit them).
5. Deploy. Set `NEXT_PUBLIC_APP_URL` to the public Render URL.

### Smoke test after deploy

- [ ] Landing page loads
- [ ] Narrator audio plays (ElevenLabs)
- [ ] Mic permission / voice transcript works (or click fallback)
- [ ] Exa fact / source appears in a lesson node
- [ ] Full learn → battle → results loop completes

Keep `yarn dev` running locally as a pitch backup if the live URL hiccups.

---

## Implementation plan (11-step + phased roadmap)

This repo includes the full hackathon build plan:

| Doc | Contents |
|---|---|
| [docs/StoryQuest_Arena_Implementation_Roadmap.md](docs/StoryQuest_Arena_Implementation_Roadmap.md) | 8-phase roadmap, commit milestones, timeline, dependency graph |
| [docs/StoryQuest_Arena_Implementation_Prompts.md](docs/StoryQuest_Arena_Implementation_Prompts.md) | 11 COSTAR agent prompts (scaffold → APIs → features → UI → deploy) |
| [AGENTS.md](AGENTS.md) | Hard constraints & coding standards (Cursor / AI assistants) |

**Suggested build order:** Phase 1 scaffold (done) → Phase 2 API proxies → Phase 3 learning + battle engine → Phase 4 voice-first UI → Phase 6 trending content (parallel) → Phase 7 harden → Phase 8 Render polish. Phase 5 multiplayer is stretch-only.

---

## Contributing

This is a hackathon-paced codebase. Keep PRs and commits small and demo-oriented.

1. Read [AGENTS.md](AGENTS.md) — hard constraints are non-negotiable.
2. Branch from `main` as `feat/<short-name>`.
3. Prefer Yarn scripts; do not add UI component libraries.
4. Keep API keys server-side; never commit `.env.local`.
5. Every voice interaction must include a click/keyboard fallback.
6. Before opening a PR / marking work done:
   - `yarn lint`
   - `yarn tsc --noEmit`
   - `yarn build`
7. Use conventional commits (`feat:`, `fix:`, `chore:`, `docs:`).

---

## Demo flow (90 seconds)

1. Land → pick **Science** (or speak a topic).
2. Narrator (ElevenLabs) sets the scene.
3. Speak a branch choice — story advances; character voice replies.
4. Exa lightning question with a real source citation → answer by voice or click.
5. Enter **Quiz Battle Arena** — AI rival score bar climbs beside yours.
6. Results / leaderboard + next-quest suggestion.

---

## License

Hackathon project — all rights reserved by the team unless otherwise stated.

---

**Built with Next.js · ElevenLabs · Wispr Flow · Exa · Render**
