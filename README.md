# StoryQuest Arena

A minimal Next.js project for running the local app and getting started quickly.

## Prerequisites

- Node.js 20 or newer
- Yarn 4 or newer

## Installation

```bash
git clone <repository-url>
cd storyquest-arena
yarn install
```

Create a local environment file:

```bash
cp .env.local.example .env.local
```

Fill in the required values in `.env.local` before starting the app.

## Development

Run the app locally:

```bash
yarn dev
```

Then open http://localhost:3000 in your browser.

## Useful commands

```bash
yarn dev
yarn build
yarn lint
```

## Project structure

```text
app/          # App Router pages and route handlers
components/  # UI components
lib/          # Shared logic and helpers
public/       # Static assets
```

