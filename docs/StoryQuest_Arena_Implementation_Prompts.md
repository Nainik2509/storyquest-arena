# StoryQuest Arena - 11 COSTAR Implementation Prompts

Each prompt below follows the **COSTAR** framework (Context, Objective, Style, Tone, Audience, Response format) and is designed to be pasted directly into a coding agent (e.g. Cursor Agent) one at a time, in order. They assume the 4-hour / 2-3 person scope from the build plan: one story arc, ElevenLabs narrator + character voice, Wispr Flow voice input (with Web Speech fallback), Exa live content, a local AI opponent, and a Render deploy.

Before starting, have these accounts/keys ready:

| Service | Account creation | Key needed | Where it's used |
|---|---|---|---|
| ElevenLabs | [elevenlabs.io](https://elevenlabs.io) -> sign up -> Profile -> API Keys | `ELEVENLABS_API_KEY` | `/api/tts` |
| Exa | [exa.ai](https://exa.ai) -> sign up -> Dashboard -> API Keys | `EXA_API_KEY` | `/api/content` |
| Wispr Flow | [platform.wisprflow.ai](https://platform.wisprflow.ai) (requires org approval - email enterprise@wisprflow.ai if not yet approved) | `WISPR_API_KEY` (+ client token minting) | `/api/wispr-token` |
| Render | [render.com](https://render.com) -> sign up -> New Web Service | N/A (deploy target) | Hosting |

---

## Prompt 1 - Project Initialization

**Context:** We are building "StoryQuest Arena," a voice-controlled, single-page learning game for a 4-hour hackathon. We need a clean Next.js + TypeScript foundation that the whole team (2-3 people) can build on in parallel without merge conflicts, with the folder structure already stubbed out for audio, voice, story, and game-engine modules.

**Objective:** Scaffold a new Next.js 14+ App Router project with TypeScript, Tailwind CSS, and the exact folder/file skeleton needed for the rest of the build. Install all dependencies we'll need across the whole project now, so no one blocks on `npm install` mid-hackathon. Initialize git and make the first commit.

**Style:** Precise shell commands and file trees, minimal prose, no filler explanations.

**Tone:** Fast, pragmatic, hackathon-speed - optimize for zero setup friction.

**Audience:** A developer with a terminal open, about to run commands directly.

**Response format:** Provide, in order: (1) the exact `create-next-app` command with flags for TypeScript + Tailwind + App Router + ESLint, (2) `npm install` commands for all runtime deps (`zustand`, `socket.io-client` (stretch), `socket.io` (stretch)) and dev deps, (3) a full folder tree to create under `app/`, `lib/`, and `components/` matching:
```
app/page.tsx
app/arena/page.tsx
app/api/tts/route.ts
app/api/content/route.ts
app/api/wispr-token/route.ts
lib/story/scienceArc.ts
lib/voice/useVoice.ts
lib/audio/narrator.ts
lib/game/engine.ts
components/StoryPanel.tsx
components/VoiceButton.tsx
components/ScoreBar.tsx
components/Leaderboard.tsx
components/ResultsScreen.tsx
```
(4) a `.env.local.example` file listing `ELEVENLABS_API_KEY`, `EXA_API_KEY`, `WISPR_API_KEY` with placeholder values and a `.gitignore` entry confirming `.env.local` is excluded, (5) `git init && git add . && git commit` commands for the first commit. Each stub file should contain a one-line placeholder export so the project builds immediately with zero TypeScript errors.

---

## Prompt 2 - ElevenLabs Narrator & Character Voice Setup

**Context:** StoryQuest Arena needs a cinematic AI narrator plus at least one distinct character voice, both powered by ElevenLabs text-to-speech, streamed for low latency. The API key must never reach the browser. We already created an ElevenLabs account and generated `ELEVENLABS_API_KEY` (from elevenlabs.io -> Profile -> API Keys); we also need to pick or clone two `voice_id`s from the ElevenLabs Voice Library (one narrator-appropriate, one character-appropriate) and record them as `NARRATOR_VOICE_ID` and `CHARACTER_VOICE_ID`.

**Objective:** Implement `app/api/tts/route.ts` as a server-side Route Handler that accepts `{ text: string, voiceRole: "narrator" | "character" }`, calls the ElevenLabs streaming TTS endpoint with the appropriate `voice_id` and the `eleven_flash_v2_5` model for lowest latency, and streams the audio bytes back to the client. Implement `lib/audio/narrator.ts` as a client-side queue that calls `/api/tts`, plays the returned audio via the Web Audio API / `<audio>` element, and exposes `speakNarrator(text)` and `speakCharacter(text)` functions plus an `isSpeaking` flag so the UI can show a "narrator speaking" state and avoid overlapping playback.

**Style:** Production-quality TypeScript with explicit types, no `any`. Include the exact ElevenLabs REST endpoint and required headers.

**Tone:** Careful about security (keys stay server-side) but still moving at hackathon speed - skip elaborate error UI, just log and retry once.

**Audience:** A developer implementing this directly in the Next.js App Router project from Prompt 1.

**Response format:** Provide (1) the two env vars to add to `.env.local` and Render (`ELEVENLABS_API_KEY`, `NARRATOR_VOICE_ID`, `CHARACTER_VOICE_ID`) with a note on where to find voice IDs in the ElevenLabs dashboard, (2) the full code for `app/api/tts/route.ts` using `fetch` to `https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/stream` with `xi-api-key` header, `model_id: "eleven_flash_v2_5"`, and returning the streamed response with `Content-Type: audio/mpeg`, (3) the full code for `lib/audio/narrator.ts` with the queueing/playback logic and a simple in-memory queue to prevent overlapping speech, (4) a 3-line manual test snippet (curl or fetch) to verify the route works before wiring it into the UI.

---

## Prompt 3 - Wispr Flow Voice Recognition Setup (with Fallback)

**Context:** Players control the story by speaking, not typing. Wispr Flow provides a low-latency WebSocket speech-to-text API at `wss://platform-api.wisprflow.ai/api/v1/dash/client_ws`, authenticated via a short-lived client token (recommended over raw API-key auth for lower latency). Our org has approved Wispr Flow dev access and we have `WISPR_API_KEY`. Audio must be sent as base64-encoded, single-channel, 16-bit PCM WAV at 16kHz. Because dev access or mic permissions can fail live on stage, we need a same-interface fallback to the browser's built-in Web Speech API (`SpeechRecognition`).

**Objective:** Implement `app/api/wispr-token/route.ts` to mint a short-lived client token server-side using `WISPR_API_KEY` (never expose the raw API key to the browser). Implement `lib/voice/useVoice.ts` as a React hook exposing `{ transcript, isListening, startListening, stopListening, error }`, where the primary implementation opens the Wispr Flow WebSocket, captures mic audio via `MediaRecorder`/`AudioContext`, converts it to 16kHz PCM WAV, base64-encodes and streams `append` messages, and resolves the final transcript on the `final: true` response. If the Wispr connection fails to establish within ~2 seconds or errors, automatically fall back to `window.SpeechRecognition`/`webkitSpeechRecognition` behind the exact same hook interface so calling code never needs to know which backend is active.

**Style:** Detailed, defensive TypeScript - this is the highest-risk integration point (audio format conversion, WebSocket lifecycle), so include comments only where the audio encoding logic is non-obvious.

**Tone:** Risk-aware and pragmatic: prioritize "always returns a usable transcript" over perfect Wispr fidelity.

**Audience:** A developer who has read the Wispr Flow WebSocket API docs but needs a working reference implementation fast.

**Response format:** Provide (1) env vars needed (`WISPR_API_KEY` server-side only), (2) full code for `app/api/wispr-token/route.ts` that calls the Wispr token-minting endpoint and returns a client token to the browser, (3) full code for `lib/voice/useVoice.ts` including: mic capture setup, PCM/WAV conversion helper, the WebSocket `auth`/`append`/`commit` message sequence per the Wispr WebSocket API, a 2-second connection timeout that triggers the Web Speech fallback, and cleanup on unmount, (4) a short manual test checklist (e.g. "click Start, say a phrase, confirm `transcript` updates within 1s") to validate both the Wispr path and the fallback path independently (test fallback by temporarily setting an invalid `WISPR_API_KEY`).

---

## Prompt 4 - Exa API Integration for Dynamic Educational Content

**Context:** At each story branch node, the game shows a real, freshly-sourced fact or "lightning question" instead of a static quiz bank, using the Exa search API (`POST https://api.exa.ai/search`). We created an Exa account and have `EXA_API_KEY`. We want low latency (Exa's `instant` search type, ~250ms) and token-efficient content (`contents.highlights`), scoped by subject category (e.g. `research paper` for Science, `news` for History/current events).

**Objective:** Implement `app/api/content/route.ts` as a server Route Handler accepting `{ subject: string, topic: string }`, calling Exa's `/search` endpoint with `type: "instant"`, `numResults: 3`, `contents: { highlights: true }`, and an appropriate `category`, then transforming the response into a simplified `{ fact: string, sourceUrl: string, sourceTitle: string }` shape (picking the best highlight from the top result). Add a lightweight in-memory cache keyed by `subject+topic` so repeated node visits during rehearsal don't burn API calls or add latency.

**Style:** Clean REST integration code, explicit response typing, defensive handling of empty/short highlights (fall back to a hardcoded backup fact per node so the UI never shows nothing).

**Tone:** Reliability-first - this call happens live during the demo, so failure must degrade gracefully, never crash the story.

**Audience:** A developer wiring this into the story engine from Prompt 6/8.

**Response format:** Provide (1) the `EXA_API_KEY` env var setup, (2) full code for `app/api/content/route.ts` with the exact request body sent to `https://api.exa.ai/search` (headers including `x-api-key` and `Content-Type: application/json`), the highlight-extraction/transform logic, and the in-memory cache, (3) the fallback fact map structure (one backup fact object per story node id) so the route always returns something valid even if Exa errors or times out, (4) a sample curl command to test the route directly with a subject/topic before UI integration.

---

## Prompt 5 - Real-Time Multiplayer Architecture (WebSockets)

**Context:** The MVP demo mode is Human vs a local AI opponent (no networking required). This prompt covers the **stretch** capability: a real Human-vs-Human shared room over WebSockets, to be attempted only if the team is ahead of schedule (per the timeline, after the 2:30 integration checkpoint). Next.js's default Route Handlers don't support persistent WebSocket servers, so we need a custom Node server wrapping Next.js with Socket.IO.

**Objective:** Implement a custom `server.js` that wraps the Next.js request handler and attaches a Socket.IO server on the same HTTP server/port (so Render only needs one Web Service). Define a minimal room protocol: `join-room { roomId, playerName }`, `player-choice { roomId, nodeId, choiceId }`, and server-broadcast `room-state { players: [{id, name, score, currentNodeId}] }`. Update `package.json` scripts so `dev`/`start` run through `server.js` instead of the default Next.js server, and update the deploy config accordingly.

**Style:** Clearly marked as optional/stretch throughout; keep the protocol minimal (3 event types total) so it can be implemented in under 45 minutes.

**Tone:** Explicitly low-pressure - this is a bonus feature and the response should include a one-line reminder that MVP works without it.

**Audience:** A developer deciding in real time whether there's enough runway left to attempt this.

**Response format:** Provide (1) full code for `server.js` (Node HTTP server + Next.js request handler + Socket.IO attached), (2) the Socket.IO event contract as a TypeScript interface shared between client and server, (3) a minimal `lib/multiplayer/useRoom.ts` client hook exposing `{ players, joinRoom, sendChoice }`, (4) the one-line `package.json` script changes needed, (5) an explicit "go/no-go checklist" (e.g. "only attempt this if MVP demo already works end-to-end and it's before hour 3") reiterating this is stretch-only and the AI-opponent mode remains the fallback demo path.

---

## Prompt 6 - Minimalist Gamified UI/UX Design

**Context:** StoryQuest Arena's UI must feel cinematic and immersive (storytelling-first) while still clearly gamified (visible scores, a race against an AI opponent, a timer). The design should be minimalist - dark background, large typography, generous whitespace - so it reads well projected on a screen for judges and doesn't distract from the narrator's voice.

**Objective:** Implement the visual design system and core components: a dark, high-contrast Tailwind theme; `components/StoryPanel.tsx` with typewriter-style text reveal synced to narrator speech; `components/VoiceButton.tsx` with a pulsing/glowing mic state driven by `isListening`/`isSpeaking`; `components/ScoreBar.tsx` as an animated dual progress bar (Player vs AI); a countdown `Timer` element; and `components/Leaderboard.tsx` / `components/ResultsScreen.tsx` for the end screen. All components should be purely presentational (props in, no data fetching) so they can be built in parallel with the game logic.

**Style:** Modern minimalist aesthetic - large serif or clean sans-serif display font for narrator text, single accent color for interactive/voice elements, subtle motion (CSS transitions/`framer-motion` optional) rather than heavy animation.

**Tone:** Design-conscious but time-boxed - favor a small number of polished touches (typewriter text, glowing mic, animated bars) over broad but shallow styling.

**Audience:** A frontend developer who will wire these components to live state in Prompt 7/9.

**Response format:** Provide (1) the Tailwind theme additions (colors, font, custom animation keyframes for the typewriter and glow effects) in `tailwind.config.ts`, (2) full component code for `StoryPanel`, `VoiceButton`, `ScoreBar`, `Leaderboard`, and `ResultsScreen` with clearly typed props (e.g. `ScoreBarProps { label: string; score: number; maxScore: number; variant: "player" | "ai" }`), (3) the `app/arena/page.tsx` layout composing these components with placeholder/mock data so the screen is visually complete and demoable even before game logic is wired in, (4) a short note on which 2-3 polish touches to prioritize first if time runs short (per the plan's 2:30-3:15 polish window).

---

## Prompt 7 - Voice-Controlled Story Branching System

**Context:** This is the core innovation: players advance a branching story by speaking a choice aloud instead of clicking. We already have `useVoice()` (Prompt 3) returning live transcripts and `lib/audio/narrator.ts` (Prompt 2) for playback. We need the story data model and the matching logic that turns a spoken transcript into a branch decision.

**Objective:** Define the story graph shape and author one complete arc in `lib/story/scienceArc.ts`: 5-6 nodes, each with `id`, `narratorText`, optional `characterLine`, and exactly two `choices`, each choice having `id`, `label`, `keywords: string[]` (for fuzzy voice matching), and `nextNodeId`. Implement the branch-matching function (lowercase the transcript, check for keyword substring/fuzzy overlap against each choice's `keywords`, pick the best match, and require a minimum confidence before advancing) plus a manual click-to-choose fallback so every voice-driven choice also has a clickable equivalent for demo safety.

**Style:** Data-first: the story graph should be plain, editable JSON-like TypeScript objects so non-technical teammates can tweak story text quickly under time pressure.

**Tone:** Narrative and engaging in the authored story content itself, but the matching code should be simple and debuggable (no ML/embedding matching - keyword/fuzzy string matching is enough for 4 hours).

**Audience:** One teammate writing story content, another wiring the matching logic into the engine (Prompt 9).

**Response format:** Provide (1) the TypeScript types `StoryNode`, `Choice`, `StoryArc`, (2) the fully authored `lib/story/scienceArc.ts` content (5-6 nodes of connected, sensible science-themed narrative with two branches each), (3) the `matchTranscriptToChoice(transcript: string, choices: Choice[]): Choice | null` function implementation with the confidence threshold logic, (4) a small standalone test list of 5 example transcripts and which choice each should (or shouldn't) match, so the team can sanity check matching accuracy before demo day.

---

## Prompt 8 - Educational Content Management & Quiz Integration

**Context:** Beyond branching, each story node should teach something real: after the Exa-sourced fact (Prompt 4) is shown, the player answers a short "lightning question" tied to that fact, which feeds into scoring. We need a consistent data flow from Exa's raw response into an in-game quiz moment, plus a way to grade the spoken/clicked answer.

**Objective:** Extend the story node model with an optional `lightningQuestion: { prompt: string; options: string[]; correctOptionIndex: number }` that is either authored statically per node as a safe fallback, or dynamically generated by lightly templating the Exa fact returned from `/api/content` (e.g. turn the fact into a true/false or multiple-choice prompt). Implement `lib/game/quiz.ts` with `gradeAnswer(question, answerIndex, responseTimeMs): { correct: boolean; points: number }`, where points combine a correctness base score and a speed bonus (faster correct answers score more, wrong answers score zero).

**Style:** Small, pure, testable functions - grading logic must be deterministic and easy to reason about live if judges ask "how is this scored?"

**Tone:** Educationally credible (the fact/question should feel like real learning, not filler) while staying simple enough to author 5-6 of in the time available.

**Audience:** A developer connecting Exa content (Prompt 4) and the UI (Prompt 6) to the scoring system (Prompt 10).

**Response format:** Provide (1) the extended `StoryNode`/`LightningQuestion` TypeScript types, (2) the static fallback question authored for each of the 5-6 nodes in `scienceArc.ts` (aligned with the fallback facts from Prompt 4), (3) full code for `lib/game/quiz.ts` including the point formula (state it explicitly, e.g. `basePoints = correct ? 100 : 0; speedBonus = correct ? Math.max(0, 50 - Math.floor(responseTimeMs/200)) : 0`), (4) a short explanation of how a teammate can author a new question in under 2 minutes, for use if there's time to add a second subject arc.

---

## Prompt 9 - AI vs Human Battle Arena Mechanics

**Context:** The headline "battle mode" for the demo is Human vs a simulated local AI opponent, chosen specifically because it requires zero networking and is 100% reliable on stage (real PvP is stretch-only per Prompt 5). The AI opponent should feel alive - progressing through the same story nodes and lightning questions on a visible, competing score bar - without needing real inference calls that could add latency or cost during the demo.

**Objective:** Implement `lib/game/aiOpponent.ts` that simulates an opponent racing through the same `StoryArc`: on each node, after a randomized "thinking" delay (e.g. 1.5-4s, tunable), the AI "answers" the lightning question with a configurable accuracy probability (e.g. 70%) and reports a synthetic response time, producing points via the same `gradeAnswer` function from Prompt 8 for fairness/consistency. Expose `startAiOpponent(arc, onProgress: (event) => void)` that emits progress events the UI's AI `ScoreBar` (Prompt 6) can subscribe to, keeping it fully decoupled from the player's own state.

**Style:** Simple timer/interval-driven simulation, no external AI API calls (this must be free, instant, and offline-safe for the demo).

**Tone:** Showmanship-aware - tune the difficulty so the race feels close (player should win narrowly, not blow the AI out, to maximize demo drama) but remains simple to adjust live.

**Audience:** A developer wiring this alongside the player's real engine state (Prompt 10) so both race in parallel on screen.

**Response format:** Provide (1) full code for `lib/game/aiOpponent.ts` with the timer-driven simulation, configurable `accuracy`/`minDelayMs`/`maxDelayMs` parameters, and the progress-event callback shape, (2) a short guidance note on tuning these parameters so the AI finishes slightly behind the player (e.g. suggested `accuracy: 0.65`, delay range) based on the story arc's expected total playtime, (3) the TypeScript event type emitted on each AI node completion (`{ nodeId, correct, points, totalScore }`) matching what `ScoreBar`/`Leaderboard` expect, (4) a one-paragraph note on how this same module could later be swapped for a real PvP opponent (Prompt 5) via the identical event interface, without touching the UI.

---

## Prompt 10 - Scoring & Progression System with Leaderboard

**Context:** All the pieces - branching (Prompt 7), quiz grading (Prompt 8), and the AI opponent (Prompt 9) - need to be unified into one game state machine that tracks both the player's and AI's progress through the story arc, computes running totals, and produces a final leaderboard/results screen at the end.

**Objective:** Implement `lib/game/engine.ts` as the central state machine (using Zustand or React context, per the plan) with state `{ currentNodeId, playerScore, aiScore, history: [], status: "playing" | "finished" }` and actions `advanceOnChoice(choice)`, `submitAnswer(answerIndex, responseTimeMs)`, and internal wiring to `startAiOpponent` so the AI's score updates flow into the same store. When the player reaches the arc's final node, set `status: "finished"` and compute the final ranking (Player vs AI, plus any stretch PvP players from Prompt 5) for display.

**Style:** Single source of truth, unidirectional data flow - all UI components (Prompt 6) should be pure consumers of this store, never mutating state directly.

**Tone:** Integration-focused - this prompt is the "glue" step, so be explicit about the full data flow from voice transcript to final leaderboard.

**Audience:** The developer doing the "1:30-2:30 Integration" step of the timeline, wiring every previous prompt's output together for the first full playthrough.

**Response format:** Provide (1) full code for `lib/game/engine.ts` (Zustand store or context+reducer, developer's choice, but pick one and commit to it), (2) the exact sequence of calls per turn: `useVoice()` transcript -> `matchTranscriptToChoice` -> `engine.advanceOnChoice` -> `narrator.speakNarrator`/`speakCharacter` for the new node -> `/api/content` fetch -> lightning question shown -> voice/click answer -> `quiz.gradeAnswer` -> `engine.submitAnswer`, written out as commented pseudocode or a sequence diagram in code comments, (3) full code for `components/Leaderboard.tsx`'s data wiring (reading final scores from the store) and the ranking/sort logic, (4) a manual end-to-end test script (numbered steps a teammate can follow) to validate one complete playthrough from landing page to leaderboard.

---

## Prompt 11 - Render Deployment Configuration

**Context:** We need StoryQuest Arena live on a public URL well before the pitch, with a safety redeploy near the end of the timeline (0:30 initial skeleton deploy, 3:15 final deploy per the build plan). We're using Render's free/hackathon credits for hosting. All three API keys (`ELEVENLABS_API_KEY`, `EXA_API_KEY`, `WISPR_API_KEY`) plus `NARRATOR_VOICE_ID`/`CHARACTER_VOICE_ID` must be set as Render environment variables, never committed to git.

**Objective:** Create a `render.yaml` defining a single Web Service for the Next.js app (or the Socket.IO-wrapped `server.js` if the Prompt 5 stretch goal was completed), with the correct build command (`npm install && npm run build`) and start command (`npm run start` or `node server.js`), Node version pinned, and a health check path. Document the exact steps to create the Render account/service, connect the git repo, and set each environment variable in the Render dashboard.

**Style:** Step-by-step runbook format - numbered steps, exact field values to enter in the Render UI, no ambiguity about ordering.

**Tone:** Calm and checklist-driven - this runs under time pressure at both 0:30 and 3:15, so it must be followable without re-reading.

**Audience:** Whichever teammate is free to handle deployment while others keep coding; assume they haven't used Render before.

**Response format:** Provide (1) the full `render.yaml` content with `services:` block (type `web`, `env: node`, `buildCommand`, `startCommand`, `envVars` listed by key with `sync: false` so values are entered manually in the dashboard, not committed), (2) a numbered account/service creation runbook: sign up at render.com -> New -> Web Service -> connect GitHub repo -> confirm detected `render.yaml` -> add each env var value in the "Environment" tab -> Create Web Service, (3) the exact list of environment variables to enter with a one-line reminder of where each key came from (Prompts 2/3/4), (4) a short post-deploy smoke-test checklist (load the URL, confirm narrator audio plays, confirm mic prompt appears, confirm a full playthrough completes) to run immediately after both the 0:30 skeleton deploy and the 3:15 final deploy.
