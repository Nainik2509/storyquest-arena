# StoryQuest Arena — Implementation Roadmap

A phased, commit-driven development roadmap for the StoryQuest Arena voice-first learning platform. Designed for **iterative hackathon development** with a **functional demo at every major milestone**.

**Related docs:**
- [StoryQuest_Arena_Implementation_Prompts.md](./StoryQuest_Arena_Implementation_Prompts.md) — 11 COSTAR agent prompts mapped to phases below
- [StoryQuest feature platform plan](/Users/nainik/.cursor/plans/storyquest_feature_platform_90d74878.plan.md) — product architecture

---

## Executive Summary

| Phase | Focus | Duration (hackathon) | Demo outcome |
|-------|--------|----------------------|--------------|
| 1 | Scaffolding & setup | 0:00–0:30 | App builds, routes render, git + Render skeleton live |
| 2 | API integrations & auth | 0:30–1:15 | Each AI service returns data via server proxies |
| 3 | Core features (Learning + Arena) | 1:15–2:30 | Full playthrough: topic → story → battle → score |
| 4 | UI/UX + voice controls | 2:30–3:15 | Polished, voice-first cinematic experience |
| 5 | Real-time multiplayer | 3:15–3:45 *(stretch)* | Two browsers share a room |
| 6 | Content + trending topics | Parallel with 3–4 | Home screen shows Exa trending suggestions |
| 7 | Testing & optimization | 3:15–3:45 | Stable demo path with fallbacks verified |
| 8 | Deployment & polish | 3:45–4:00 | Public URL, pitch-ready |

**Team assumption:** 2–3 developers using Cursor for accelerated implementation.

**Critical path:** Phase 1 → 2 → 3 → 4 → 7 → 8. Phases 5 and 6 can run in parallel once Phase 2 is complete.

---

## Dependency Graph

```mermaid
flowchart TD
  P1[Phase1_Scaffolding] --> P2[Phase2_APIs]
  P2 --> P3[Phase3_CoreFeatures]
  P2 --> P6[Phase6_ContentTrending]
  P3 --> P4[Phase4_UIVoice]
  P3 --> P5[Phase5_Multiplayer]
  P4 --> P7[Phase7_Testing]
  P5 --> P7
  P6 --> P7
  P7 --> P8[Phase8_DeployPolish]
```

| Feature | Depends on | Blocks |
|---------|------------|--------|
| ElevenLabs TTS | Phase 1 env + `/api/tts` | Story narration, battle announcements |
| Wispr Flow | Phase 1 + `/api/wispr-token` | Voice branching, voice quiz answers |
| Exa content | Phase 1 + `/api/content` | Facts, trending topics, lesson pipeline |
| Story engine | Exa + story graph types | Learning mode, battle question pool |
| AI opponent | Story engine + quiz grading | Battle arena MVP |
| Voice UI | Wispr + story engine | Phase 4 polish |
| Multiplayer | Socket.IO server + battle events | Phase 5 only |
| Trending topics | Exa suggestions route | Home screen discovery |

---

## Global Prerequisites (Before Phase 1)

### Accounts to create

| Tool | URL | When | Purpose |
|------|-----|------|---------|
| GitHub | github.com | Before Phase 1 | Source control, Render deploy hook |
| Render | render.com | End of Phase 1 | Hosting |
| ElevenLabs | elevenlabs.io | Before Phase 2 | TTS narration |
| Exa | exa.ai | Before Phase 2 | Content + trending |
| Wispr Flow | platform.wisprflow.ai | Before Phase 2 | Voice recognition |
| Cursor | cursor.com | Ongoing | AI-assisted development |

### Environment variables (never commit values)

Create `.env.local` from `.env.local.example`:

```bash
# ElevenLabs
ELEVENLABS_API_KEY=
NARRATOR_VOICE_ID=
CHARACTER_VOICE_ID=

# Exa
EXA_API_KEY=

# Wispr Flow (server-side only)
WISPR_API_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

**Render dashboard:** Add the same keys (except `NEXT_PUBLIC_APP_URL` → production URL) before Phase 8 final deploy.

### Repository conventions

- **Branch:** `main` for deployable demos; `feat/<phase>-<feature>` for active work
- **Commits:** Conventional commits (`feat:`, `fix:`, `chore:`, `test:`)
- **PRs (optional):** One PR per phase milestone if team uses review

---

## Phase 1 — Project Scaffolding & Basic Setup

**Goal:** Runnable Next.js app with folder structure, types, and first deploy skeleton.

**Duration:** 30 minutes  
**COSTAR prompt:** [Prompt 1](./StoryQuest_Arena_Implementation_Prompts.md#prompt-1---project-initialization)

### Task order

1. **Create GitHub repo** `storyquest-arena` (empty, add README).
2. **Scaffold Next.js 14+** with TypeScript, Tailwind, App Router, ESLint:
   ```bash
   npx create-next-app@latest storyquest-arena --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*"
   ```
3. **Install dependencies:**
   ```bash
   npm install zustand
   npm install socket.io socket.io-client  # Phase 5 stretch
   ```
4. **Create folder skeleton** (stub files that compile):
   ```
   app/page.tsx
   app/learn/page.tsx
   app/arena/page.tsx
   app/api/tts/route.ts
   app/api/content/route.ts
   app/api/wispr-token/route.ts
   app/api/topic-suggestions/route.ts
   app/api/lesson/route.ts
   lib/types/index.ts
   lib/story/scienceArc.ts
   lib/voice/useVoice.ts
   lib/audio/narrator.ts
   lib/game/engine.ts
   lib/game/quiz.ts
   lib/game/aiOpponent.ts
   components/StoryPanel.tsx
   components/VoiceButton.tsx
   components/ScoreBar.tsx
   components/Leaderboard.tsx
   components/ResultsScreen.tsx
   components/TopicInput.tsx
   components/TrendingTopics.tsx
   ```
5. **Add `.env.local.example`** and confirm `.gitignore` excludes `.env.local`.
6. **Add `render.yaml`** skeleton (build/start commands only).
7. **Initial commit + push** to GitHub.

### External tools this phase

| Tool | Action |
|------|--------|
| GitHub | Create repo, push `main` |
| Render | Create Web Service, connect repo (no env vars yet) |
| Cursor | Use Prompt 1 to generate stubs |

### Commit milestones

| # | Message | What's included |
|---|---------|-----------------|
| 1.1 | `chore: scaffold next.js app with typescript and tailwind` | create-next-app output |
| 1.2 | `chore: add project folder structure and stub modules` | All stub files compile |
| 1.3 | `chore: add env example and render.yaml skeleton` | Deploy config |
| 1.4 | `chore: initial deploy skeleton to render` | Empty app live on URL |

### Testing checkpoint — Demo 1

- [ ] `npm run dev` starts without errors
- [ ] `/`, `/learn`, `/arena` render placeholder content
- [ ] `npm run build` succeeds
- [ ] Render URL loads (even if blank)

### Phase 1 exit criteria

App builds locally and on Render. Team agrees on shared TypeScript types in `lib/types/index.ts`.

---

## Phase 2 — External API Integrations & Authentication Setup

**Goal:** All third-party services reachable through secure server-side proxies; keys never exposed to browser.

**Duration:** 45 minutes  
**COSTAR prompts:** [2](./StoryQuest_Arena_Implementation_Prompts.md#prompt-2---elevenlabs-narrator--character-voice-setup), [3](./StoryQuest_Arena_Implementation_Prompts.md#prompt-3---wispr-flow-voice-recognition-setup-with-fallback), [4](./StoryQuest_Arena_Implementation_Prompts.md#prompt-4---exa-api-integration-for-dynamic-educational-content)

### Task order

1. **ElevenLabs account setup**
   - Sign up → Profile → API Keys → create key
   - Voice Library → pick/clone **Narrator** and **Character** voices → copy `voice_id`s
   - Add `ELEVENLABS_API_KEY`, `NARRATOR_VOICE_ID`, `CHARACTER_VOICE_ID` to `.env.local`

2. **Implement `POST /api/tts`**
   - Input: `{ text, voiceRole: "narrator" | "character" }`
   - Proxy to `https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/stream`
   - Model: `eleven_flash_v2_5`
   - Return streamed `audio/mpeg`

3. **Implement `lib/audio/narrator.ts`**
   - `speakNarrator(text)`, `speakCharacter(text)`, queue, `isSpeaking`

4. **Exa account setup**
   - Sign up → Dashboard → API Keys
   - Add `EXA_API_KEY` to `.env.local`

5. **Implement `POST /api/content`**
   - Input: `{ subject, topic }`
   - Exa `POST https://api.exa.ai/search` with `type: "instant"`, `contents: { highlights: true }`
   - Return `{ fact, sourceUrl, sourceTitle }` + in-memory cache + fallback map

6. **Wispr Flow account setup**
   - platform.wisprflow.ai → API Keys (org approval required)
   - Add `WISPR_API_KEY` to `.env.local` (server only)

7. **Implement `POST /api/wispr-token`**
   - Mint short-lived client token for browser WebSocket auth

8. **Implement `lib/voice/useVoice.ts`**
   - Wispr WebSocket primary path (16kHz PCM WAV base64)
   - Web Speech API fallback behind same interface
   - Export: `{ transcript, isListening, startListening, stopListening, error }`

9. **Add API health test page** (dev-only): `app/dev/api-test/page.tsx` — buttons to test TTS, Exa, Wispr token.

10. **Push env vars to Render** (all keys from Phase 2).

### API key integration map

| Env var | Used in | Exposed to client? |
|---------|---------|-------------------|
| `ELEVENLABS_API_KEY` | `/api/tts` | No |
| `NARRATOR_VOICE_ID` | `/api/tts` | No (server picks by role) |
| `CHARACTER_VOICE_ID` | `/api/tts` | No |
| `EXA_API_KEY` | `/api/content`, `/api/topic-suggestions` | No |
| `WISPR_API_KEY` | `/api/wispr-token` | No |

### Commit milestones

| # | Message | What's included |
|---|---------|-----------------|
| 2.1 | `feat: add elevenlabs tts proxy and narrator audio queue` | `/api/tts`, `narrator.ts` |
| 2.2 | `feat: add exa content proxy with cache and fallbacks` | `/api/content` |
| 2.3 | `feat: add wispr token route and useVoice hook with fallback` | `/api/wispr-token`, `useVoice.ts` |
| 2.4 | `chore: add dev api test page and render env vars` | Manual verification |

### Testing checkpoint — Demo 2

- [ ] `curl /api/tts` returns playable audio
- [ ] `curl /api/content` returns fact + source for `"science", "photosynthesis"`
- [ ] `/api/wispr-token` returns client token (or fallback path documented)
- [ ] `useVoice` shows transcript when speaking (Wispr or Web Speech)
- [ ] No API keys visible in browser Network tab

### Phase 2 exit criteria

All three AI services work independently through server proxies. Audio plays in browser. Voice returns text.

---

## Phase 3 — Core Feature Development (AI Learning + Quiz Arena)

**Goal:** End-to-end game logic for Feature 1 (Interactive AI Learning) and Feature 2 (Quiz Battle Arena) without final UI polish.

**Duration:** 75 minutes  
**COSTAR prompts:** [7](./StoryQuest_Arena_Implementation_Prompts.md#prompt-7---voice-controlled-story-branching-system), [8](./StoryQuest_Arena_Implementation_Prompts.md#prompt-8---educational-content-management--quiz-integration), [9](./StoryQuest_Arena_Implementation_Prompts.md#prompt-9---ai-vs-human-battle-arena-mechanics), [10](./StoryQuest_Arena_Implementation_Prompts.md#prompt-10---scoring--progression-system-with-leaderboard)

### Task order

#### Feature 1 — Interactive AI Learning

1. **Define types** in `lib/types/index.ts`:
   - `StoryNode`, `Choice`, `StoryArc`, `LightningQuestion`, `TopicSuggestion`

2. **Author first story arc** — `lib/story/scienceArc.ts`
   - 5–6 nodes, 2 choices each, `keywords[]` per choice
   - Static fallback questions per node

3. **Implement `matchTranscriptToChoice()`** in `lib/game/branchMatcher.ts`
   - Lowercase, substring/fuzzy keyword match, confidence threshold

4. **Implement `POST /api/lesson`** (MVP: template-based)
   - Input: `{ topic, subject }`
   - Fetch Exa facts → merge into story template OR return `scienceArc` with topic swapped in narrator intro
   - Cache by `subject+topic`

5. **Implement learning flow in `lib/game/engine.ts`**
   - States: `idle` → `story` → `question` → `story` → … → `lessonComplete`
   - Actions: `startLesson(arc)`, `advanceOnChoice(choice)`, `submitAnswer(index, timeMs)`

#### Feature 2 — Quiz Battle Arena

6. **Implement `lib/game/quiz.ts`**
   - `gradeAnswer(question, answerIndex, responseTimeMs) → { correct, points }`
   - Formula: `base = correct ? 100 : 0`; `speedBonus = correct ? max(0, 50 - floor(ms/200)) : 0`

7. **Implement `lib/game/aiOpponent.ts`**
   - `startAiOpponent(arc, onProgress)` — timer-driven, `accuracy: 0.65`, delay 1.5–4s
   - Emits `{ nodeId, correct, points, totalScore }`

8. **Extend engine for battle mode**
   - `startBattle()`, parallel player + AI score tracking
   - `status: "playing" | "finished"`

9. **Wire `/learn` page** (functional, minimal UI)
   - Load lesson → narrator speaks → voice/click choice → Exa fact → lightning question → repeat

10. **Wire `/arena` page** (functional, minimal UI)
    - Start battle after lesson OR standalone with topic
    - Dual score bars, timer, results

### Commit milestones

| # | Message | What's included |
|---|---------|-----------------|
| 3.1 | `feat: add story arc types and science story graph` | Types + `scienceArc.ts` |
| 3.2 | `feat: add voice branch matcher and lesson api` | Branch matching + `/api/lesson` |
| 3.3 | `feat: add quiz grading and game engine state machine` | `quiz.ts`, `engine.ts` |
| 3.4 | `feat: add ai opponent simulation for battle arena` | `aiOpponent.ts` |
| 3.5 | `feat: wire learn and arena pages with core game loop` | End-to-end logic |

### Testing checkpoint — Demo 3 (Critical milestone)

- [ ] Enter topic on `/learn` → story plays with narration
- [ ] Speak a branch keyword → story advances
- [ ] Exa fact appears with source link
- [ ] Lightning question scores correctly (speed bonus visible)
- [ ] Transition to `/arena` → AI opponent score bar moves
- [ ] Battle completes → winner shown
- [ ] Full loop completable with **click fallbacks only** (no mic)

### Phase 3 exit criteria

A judge can play topic → lesson → battle → result using ugly but functional UI. This is the **minimum viable hackathon demo**.

---

## Phase 4 — UI/UX Implementation with Voice Controls

**Goal:** Cinematic minimalist design; voice-first interactions with visible fallbacks.

**Duration:** 45 minutes  
**COSTAR prompt:** [6](./StoryQuest_Arena_Implementation_Prompts.md#prompt-6---minimalist-gamified-uiux-design)

### Task order

1. **Design system** — `tailwind.config.ts`
   - Dark theme: `bg-slate-950`, accent `amber-400` or `violet-400`
   - Fonts: display (e.g. Playfair) + body (Inter)
   - Keyframes: `typewriter`, `pulse-glow`, `score-fill`

2. **Landing page** — `app/page.tsx`
   - Hero, "Enter Arena", subject picker, link to `/learn`

3. **`components/StoryPanel.tsx`**
   - Typewriter text synced to `isSpeaking`
   - Exa source citation chip

4. **`components/VoiceButton.tsx`**
   - Mic states: idle / listening (glow) / processing / error
   - Live transcript preview

5. **`components/ScoreBar.tsx`**
   - Animated dual bars (Player vs AI)

6. **`components/TopicInput.tsx`**
   - Text + voice input for topic entry

7. **`components/ResultsScreen.tsx` + `Leaderboard.tsx`**
   - Final ranks, XP, rematch CTA

8. **Voice command UX**
   - Every choice rendered as speakable chip + click button
   - Battle: "Answer A/B/C" voice matching

9. **Polish `/learn` and `/arena`** with new components

10. **Accessibility fallbacks**
    - All voice actions have click equivalents
    - Keyboard focus on choice buttons

### Commit milestones

| # | Message | What's included |
|---|---------|-----------------|
| 4.1 | `feat: add dark theme design system and tailwind animations` | Theme tokens |
| 4.2 | `feat: add story panel voice button and score bar components` | Core UI |
| 4.3 | `feat: polish learn and arena pages with voice-first ux` | Integrated screens |
| 4.4 | `feat: add results screen and leaderboard presentation` | End-state UI |

### Testing checkpoint — Demo 4

- [ ] Projected on large screen: text readable, bars visible
- [ ] Voice button glows while listening
- [ ] Typewriter effect runs during narration
- [ ] Transcript preview shows what Wispr heard
- [ ] Click fallback works on every voice action
- [ ] **Live voice demo:** speak a branch choice on stage

### Phase 4 exit criteria

Demo looks and feels like a product, not a prototype. Voice is the primary interaction; clicks are the safety net.

---

## Phase 5 — Real-Time Multiplayer Functionality

**Goal:** Human-vs-Human rooms via WebSockets (stretch — only if Phase 3 demo is stable before hour 3).

**Duration:** 30 minutes (stretch)  
**COSTAR prompt:** [5](./StoryQuest_Arena_Implementation_Prompts.md#prompt-5---real-time-multiplayer-architecture-websockets)

### Go / no-go gate

Proceed only if:
- [ ] Demo 3 passes with click fallbacks
- [ ] At least 45 minutes remain before final deploy
- [ ] AI opponent mode already works (multiplayer is additive, not replacement)

### Task order

1. **Add `server.js`** — HTTP server + Next.js handler + Socket.IO
2. **Update `package.json`** — `"dev": "node server.js"`, `"start": "node server.js"`
3. **Define event contract** — `lib/multiplayer/types.ts`:
   - `join-room`, `player-choice`, `answer-submitted`, `room-state`
4. **Implement `lib/multiplayer/useRoom.ts`**
   - `joinRoom(roomId, name)`, `sendChoice`, `players[]`
5. **Server room state** — in-memory Map (no DB for hackathon)
6. **Arena UI** — "Create Room" / "Join Room" toggle alongside AI battle
7. **Unify event shape** — AI opponent and PvP both emit same `ProgressEvent`
8. **Update `render.yaml`** — `startCommand: node server.js`

### Commit milestones

| # | Message | What's included |
|---|---------|-----------------|
| 5.1 | `feat: add socket.io custom server for next.js` | `server.js` |
| 5.2 | `feat: add multiplayer room hooks and event protocol` | `useRoom.ts` |
| 5.3 | `feat: integrate pvp mode in arena with shared score events` | UI toggle |

### Testing checkpoint — Demo 5

- [ ] Two browser tabs join same room
- [ ] Player A choice updates Player B's view
- [ ] Scores sync on `room-state` broadcast
- [ ] AI battle still works when not in PvP mode
- [ ] Render deploy with `node server.js` succeeds

### Phase 5 exit criteria

Optional. If skipped, AI opponent remains the headline battle mode.

---

## Phase 6 — Content Management & Trending Topics

**Goal:** Exa-powered discovery layer — trending quests, autocomplete, post-battle recommendations.

**Duration:** 30–45 minutes (can start after Phase 2, finish in parallel with Phase 3–4)

**COSTAR prompt:** Extends [Prompt 4](./StoryQuest_Arena_Implementation_Prompts.md#prompt-4---exa-api-integration-for-dynamic-educational-content)

### Task order

1. **Implement `POST /api/topic-suggestions`**
   - Modes: `trending` | `autocomplete` | `recommend`
   - Exa queries by subject category (`research paper`, `news`, general)
   - Return `TopicSuggestion[]`: `{ title, subject, trendReason, sourceUrl }`

2. **`components/TrendingTopics.tsx`**
   - Home screen carousel/grid of trending quests
   - Click → pre-fills topic and navigates to `/learn`

3. **Topic autocomplete**
   - Debounced fetch on `TopicInput` typing (300ms)
   - `type: "instant"` for speed

4. **Lesson pipeline enhancement** — `POST /api/lesson`
   - Merge Exa highlights into per-node `fact` fields
   - Store `sources[]` on `StoryArc` for citation footer

5. **Post-battle recommendations** on `ResultsScreen`
   - `recommend` mode: adjacent concepts from Exa based on completed topic

6. **Content cache layer** — `lib/content/cache.ts`
   - TTL 1 hour for trending; session cache for lesson generation

7. **Fallback content pack** — `lib/story/fallbacks.ts`
   - Pre-authored facts/questions if Exa fails

### Commit milestones

| # | Message | What's included |
|---|---------|-----------------|
| 6.1 | `feat: add exa topic suggestions api` | `/api/topic-suggestions` |
| 6.2 | `feat: add trending topics and topic autocomplete ui` | Home + input |
| 6.3 | `feat: enrich lesson pipeline with exa sources and recommendations` | Lesson + results |

### Testing checkpoint — Demo 6

- [ ] Home shows 3+ trending topics with source attribution
- [ ] Typing "photo" suggests photosynthesis-related topics
- [ ] Lesson facts include Exa-sourced citations
- [ ] Results screen shows "Next quest" recommendation
- [ ] Exa outage → fallback content still loads

### Phase 6 exit criteria

Platform feels "alive" with fresh, discoverable content — strong judge differentiator.

---

## Phase 7 — Testing & Optimization

**Goal:** Stable, rehearsed demo path; latency and failure modes handled.

**Duration:** 30 minutes (overlaps with Phase 5 decision window)

### Task order

1. **Define golden path script** — `docs/DEMO_SCRIPT.md`
   - 90-second live demo steps
   - Exact phrases to speak for branch matching

2. **Pre-warm APIs**
   - On app load: fetch trending topics + cache first node TTS
   - `lib/demo/prewarm.ts` called from landing page

3. **AI opponent tuning**
   - `accuracy: 0.60–0.70` so player wins narrowly
   - Delay tuned to ~70% of player pace

4. **Voice fallback verification**
   - Test with invalid `WISPR_API_KEY` → Web Speech still works

5. **Error boundaries**
   - API route try/catch → return fallback content, never 500 to client

6. **Performance**
   - ElevenLabs: use `eleven_flash_v2_5` only
   - Exa: `instant` only in hot path
   - Limit narration to <300 chars per node for speed

7. **Dev hotkeys** (remove before production if desired)
   - `Shift+D` → skip to next node
   - `Shift+W` → force win battle

8. **Manual test matrix**

| Test | Pass criteria |
|------|---------------|
| Happy path voice | Full loop with spoken choices |
| Happy path click | Full loop without mic |
| Slow network | Fallback content loads <3s |
| Mic denied | Click fallbacks work |
| Exa down | Static facts appear |
| Wispr down | Web Speech works |
| Mobile viewport | Layout doesn't break |

### Commit milestones

| # | Message | What's included |
|---|---------|-----------------|
| 7.1 | `feat: add demo prewarm and api error fallbacks` | Resilience |
| 7.2 | `chore: add demo script and tune ai opponent difficulty` | Demo docs |
| 7.3 | `fix: address issues from manual test matrix` | Bug fixes |

### Testing checkpoint — Demo 7

- [ ] Golden path completed 3x in a row without failure
- [ ] Second teammate can run demo from script alone
- [ ] localhost backup running during rehearsal

### Phase 7 exit criteria

Team confident in live demo. All fallbacks verified.

---

## Phase 8 — Deployment & Final Polish

**Goal:** Production deploy on Render; pitch-ready URL and README.

**Duration:** 15–30 minutes  
**COSTAR prompt:** [11](./StoryQuest_Arena_Implementation_Prompts.md#prompt-11---render-deployment-configuration)

### Task order

1. **Finalize `render.yaml`**
   ```yaml
   services:
     - type: web
       name: storyquest-arena
       env: node
       buildCommand: npm install && npm run build
       startCommand: npm run start  # or node server.js if Phase 5
       envVars:
         - key: ELEVENLABS_API_KEY
           sync: false
         - key: NARRATOR_VOICE_ID
           sync: false
         - key: CHARACTER_VOICE_ID
           sync: false
         - key: EXA_API_KEY
           sync: false
         - key: WISPR_API_KEY
           sync: false
         - key: NEXT_PUBLIC_APP_URL
           sync: false
   ```

2. **Verify all env vars in Render dashboard**

3. **Production build test locally**
   ```bash
   npm run build && npm run start
   ```

4. **Final deploy** — push to `main`, trigger Render build

5. **Post-deploy smoke test** (on live URL)
   - [ ] Landing loads
   - [ ] Trending topics appear
   - [ ] Narrator audio plays
   - [ ] Mic permission prompt works
   - [ ] Full golden path completes

6. **README.md**
   - One-liner pitch
   - Tech stack badges (Next.js, ElevenLabs, Wispr, Exa, Render)
   - Setup instructions
   - Live demo URL
   - Architecture diagram (optional)

7. **Tag release**
   ```bash
   git tag v1.0.0-demo && git push origin v1.0.0-demo
   ```

### Commit milestones

| # | Message | What's included |
|---|---------|-----------------|
| 8.1 | `chore: finalize render config and production env` | `render.yaml` |
| 8.2 | `docs: add readme with setup and demo url` | README |
| 8.3 | `chore: release v1.0.0-demo` | Tag |

### Testing checkpoint — Demo 8 (Final)

- [ ] Live URL shared in pitch deck
- [ ] Demo run on production URL (not localhost)
- [ ] localhost kept as backup on presenter laptop

### Phase 8 exit criteria

Public, stable demo URL. README documents the stack for judges.

---

## Master Timeline (4-Hour Hackathon)

```
Hour 0:00 ──────────────────────────────────────────────────── Hour 4:00

[Phase 1 ████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░] 0:00-0:30
[Phase 2 ░░░░████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░] 0:30-1:15
[Phase 3 ░░░░░░░░░░░░████████████████████░░░░░░░░░░░░░░░░░░░░░░] 1:15-2:30
[Phase 4 ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░████████░░░░░░░░░░░░░░] 2:30-3:15
[Phase 6 ░░░░░░░░░░░░░░░░████████████░░░░░░░░░░░░░░░░░░░░░░░░░░] 0:45-2:00 (parallel)
[Phase 5 ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░████░░░░░░░░░░░░] 3:15-3:45 (stretch)
[Phase 7 ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░████░░░░░░░░] 3:15-3:45
[Phase 8 ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░████░░░░] 3:45-4:00
```

### Demo schedule for judges / team

| Time | Demo | What to show |
|------|------|--------------|
| 0:30 | Demo 1 | "App is live on Render" |
| 1:15 | Demo 2 | "AI services connected" — play TTS, show Exa fact, voice transcript |
| 2:30 | Demo 3 | "Full game loop" — lesson + battle (ugly UI ok) |
| 3:15 | Demo 4 | "Polished experience" — voice branch on stage |
| 3:45 | Demo 7 | "Rehearsed golden path" — 90 seconds |
| 4:00 | Pitch | Live production URL |

---

## Extended Timeline (2–3 Day Hackathon)

If you have more than 4 hours, stretch each phase:

| Day | Phases | Outcome |
|-----|--------|---------|
| Day 1 AM | 1 + 2 | All APIs integrated |
| Day 1 PM | 3 + 6 | Core loop + trending topics |
| Day 2 AM | 4 | Full UI polish |
| Day 2 PM | 5 + 7 | Multiplayer + testing |
| Day 3 AM | 8 + pitch prep | Deploy + rehearse |

---

## Team Parallelization (2–3 Devs)

| Developer | Primary phases | Focus |
|-----------|----------------|-------|
| **Dev A (Frontend)** | 1, 4, 6 UI | Pages, components, design system |
| **Dev B (Voice/Audio)** | 2, 4 voice | ElevenLabs, Wispr, `useVoice`, fallbacks |
| **Dev C (Game/Backend)** | 2 APIs, 3, 5, 6 APIs | Engine, quiz, AI opponent, Exa routes |

**Sync points:** End of Phase 1 (types agreed), end of Phase 2 (APIs work), start of Phase 3 integration (hour 1:30).

---

## Complete Commit Log (Reference)

Use this as a checklist; skip Phase 5 commits if stretch not attempted.

```
chore: scaffold next.js app with typescript and tailwind
chore: add project folder structure and stub modules
chore: add env example and render.yaml skeleton
chore: initial deploy skeleton to render
feat: add elevenlabs tts proxy and narrator audio queue
feat: add exa content proxy with cache and fallbacks
feat: add wispr token route and useVoice hook with fallback
chore: add dev api test page and render env vars
feat: add story arc types and science story graph
feat: add voice branch matcher and lesson api
feat: add quiz grading and game engine state machine
feat: add ai opponent simulation for battle arena
feat: wire learn and arena pages with core game loop
feat: add exa topic suggestions api
feat: add trending topics and topic autocomplete ui
feat: add dark theme design system and tailwind animations
feat: add story panel voice button and score bar components
feat: polish learn and arena pages with voice-first ux
feat: add results screen and leaderboard presentation
feat: enrich lesson pipeline with exa sources and recommendations
feat: add socket.io custom server for next.js          # stretch
feat: add multiplayer room hooks and event protocol     # stretch
feat: integrate pvp mode in arena with shared score events  # stretch
feat: add demo prewarm and api error fallbacks
chore: add demo script and tune ai opponent difficulty
fix: address issues from manual test matrix
chore: finalize render config and production env
docs: add readme with setup and demo url
chore: release v1.0.0-demo
```

---

## Risk Register & Mitigations

| Risk | Phase | Mitigation |
|------|-------|------------|
| Wispr API access delayed | 2 | Web Speech fallback from day 1 |
| ElevenLabs latency | 2, 7 | `eleven_flash_v2_5`, short text chunks, pre-warm |
| Exa slow/empty results | 2, 6 | `instant` type, fallback content pack |
| Multiplayer breaks demo | 5 | AI opponent is primary; PvP is stretch |
| Mic fails on stage | 4, 7 | Click fallback on every action; rehearse clicks |
| Render cold start | 8 | Pre-warm on landing; keep localhost backup |
| Scope creep | 3 | One story arc, three subjects max for templates |

---

## Definition of Done (Hackathon)

- [ ] User selects or speaks a topic
- [ ] Exa trending suggestions visible on home
- [ ] Narrated branching story lesson completes
- [ ] Voice OR click controls work for all choices
- [ ] Exa-sourced fact with citation shown
- [ ] Quiz battle vs AI opponent with live score race
- [ ] Leaderboard / results screen with next-topic recommendation
- [ ] Deployed on Render with all API keys in env (not in repo)
- [ ] 90-second demo rehearsed on production URL

---

## Next Step

Start **Phase 1** using [COSTAR Prompt 1](./StoryQuest_Arena_Implementation_Prompts.md#prompt-1---project-initialization) in Cursor, then proceed phase-by-phase in order.
