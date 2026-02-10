# LoopFlow

A single-page web app that lets dancers loop, mirror, and bookmark sections of YouTube or local video files for focused practice.

Load a dance tutorial, mark the sections you want to drill, and LoopFlow handles the rest — auto-looping with a configurable countdown, adjustable playback speed, and mirrored view so you can follow along as if you're looking in a studio mirror.

## Features

- **YouTube and local video support** — Paste a YouTube URL or upload a video file from your device.
- **Section bookmarking** — Click the timeline to mark start and end points. Sections are color-coded and listed in a sidebar for quick navigation.
- **Auto-loop with countdown** — Enable looping on any section. LoopFlow pauses at the end, counts down 3-2-1, and restarts from the top.
- **Speed control** — Eight playback speeds from 0.25x to 2x. Slow a section down to learn it, speed it up to polish it.
- **Mirror mode** — Flip the video horizontally so you can follow along without mentally reversing left and right.
- **Keyboard shortcuts** — Space to play/pause, arrow keys to navigate sections, M to toggle mirror, Escape to cancel section creation.
- **Session export/import** — Save your YouTube sessions (sections, speed, settings) as JSON. Import them later to pick up where you left off.
- **Inline section editing** — Click the pencil icon (or double-click) to rename a section. Drag section boundaries on the timeline to adjust timing.
- **Resizable sidebar** — Drag the sidebar edge to resize it between 200px and 600px for your preferred layout.
- **Timeline scrubbing** — Click and drag on the timeline to scrub through the video. Works in both normal and section creation modes.

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### Other commands

| Command | Description |
|---|---|
| `npm run build` | Type-check and build for production |
| `npm test` | Run tests in watch mode |
| `npm run test:run` | Run tests once |
| `npm run lint` | Lint with ESLint |

## Technical Architecture

### Tech Stack

- **React 18+** with TypeScript (strict mode)
- **Vite** for dev server and production builds
- **Tailwind CSS v4** with the `@tailwindcss/vite` plugin
- **Vitest** + React Testing Library for unit and component tests

### State Management

All application state flows through a single `SessionContext` powered by React's `useReducer`. A `sessionReducer` handles ~20 action types covering video loading, section CRUD, playback settings, creation mode, and session import. There is no external state library — the Context + useReducer pattern keeps the dependency footprint small and the data flow predictable.

### Player Abstraction

A `PlayerAdapter` interface abstracts over two video backends:

- `useYouTubePlayer` — wraps the YouTube IFrame API, polls current time via `requestAnimationFrame`, and maps YouTube error codes to user-facing messages.
- `useLocalPlayer` — wraps the native `<video>` element, listening to standard media events (`loadedmetadata`, `timeupdate`, `play`, `pause`).

The rest of the application interacts only with `PlayerAdapter` methods (`play`, `pause`, `seekTo`, `setPlaybackRate`, etc.), so the two backends are fully interchangeable. The adapter is shared through a `PlayerContext`.

### Component Layout

```
App
├── InitialScreen          — video input (YouTube URL, file upload, JSON import)
└── [video loaded]
    ├── TopToolbar          — title, save, load-new-video
    ├── VideoPlayer
    │   ├── YouTubePlayer / LocalPlayer
    │   ├── CountdownOverlay
    │   ├── Timeline        — scrubber, section markers, creation mode
    │   └── PlayerControls  — play/pause, speed, mirror, loop, volume
    ├── SectionsSidebar
    │   └── SectionItem     — color dot, name (editable), delete
    └── LoadNewVideoModal
```

### Custom Hooks

| Hook | Purpose |
|---|---|
| `useAutoLoop` | Watches `currentTime` against the active section's end time. Triggers a pause, optional silent wait, 3-2-1 countdown, then seeks back to the section start. |
| `useKeyboardShortcuts` | Global `keydown` listener for Space, arrows, M, Escape. Ignores events when an input is focused. |
| `useAutoHide` | Fades out controls and hides the cursor after 3 seconds of mouse inactivity. |

### Session I/O

Sessions are exported as JSON files containing the YouTube video reference, all sections, and playback settings. On import, `validateImport` checks the schema, clamps out-of-range values, and filters invalid sections before restoring state. Export is YouTube-only since local file paths aren't portable.

### Project Structure

```
src/
├── components/          — React components
│   ├── VideoPlayer/     — player, timeline, controls, countdown
│   ├── Sections/        — sidebar and section items
│   └── Modals/          — error toast, load-new-video modal
├── context/             — SessionContext, PlayerContext
├── hooks/               — useAutoLoop, useKeyboardShortcuts, useAutoHide
├── types/               — TypeScript types and constants
└── utils/               — pure functions (youtube, time, colors, validators, session)
```
