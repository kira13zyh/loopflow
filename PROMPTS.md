# LoopFlow - Implementation Prompts

> A series of code-generation prompts designed for test-driven, incremental implementation.
> Each prompt builds on the previous one. No orphaned code. No big jumps.

---

## Blueprint Overview

### High-Level Phases

```
Phase A: Foundation        → Project scaffold, types, utilities, state management
Phase B: Video Loading     → Initial screen, YouTube player, local player, adapter
Phase C: Core Playback     → Controls, timeline, basic play/pause/seek
Phase D: Section System    → Create, list, navigate, highlight sections
Phase E: Advanced Playback → Speed, mirror, auto-loop, countdown
Phase F: Section Editing   → Rename, delete, creation mode, boundary dragging
Phase G: Session I/O       → JSON export, import, load-new-video modal
Phase H: Fullscreen & UX   → Fullscreen mode, auto-hide, keyboard shortcuts, polish
```

### Iterative Breakdown (Round 1 → Round 2 → Final Steps)

```
Phase A: Foundation
  Round 1: "Scaffold + Types + Utils + State"
  Round 2:
    A1. Scaffold project, install deps, verify builds
    A2. TypeScript types + pure utility functions (youtube, time, colors, validators)
    A3. Session reducer + context provider
  Final:
    Prompt 1  → Project scaffolding
    Prompt 2  → Types + utility functions with tests
    Prompt 3  → Session reducer + context with tests

Phase B: Video Loading
  Round 1: "Initial screen + YouTube + Local + Adapter"
  Round 2:
    B1. InitialScreen (YouTube URL input only, no file/import yet)
    B2. PlayerAdapter interface + YouTube integration
    B3. Local video upload + adapter
    B4. Wire InitialScreen → Player → App layout
  Final:
    Prompt 4  → InitialScreen with YouTube URL input + ErrorToast
    Prompt 5  → PlayerAdapter + YouTubePlayer hook
    Prompt 6  → LocalPlayer hook + file upload on InitialScreen
    Prompt 7  → App layout: wire InitialScreen → VideoPlayer → TopToolbar

Phase C: Core Playback
  Round 1: "Timeline + Controls + Play/Pause/Seek"
  Round 2:
    C1. Timeline (scrubber, seek on click, progress bar)
    C2. PlayerControls (play/pause, time display, volume)
    C3. Wire controls ↔ player adapter ↔ state
  Final:
    Prompt 8  → Timeline component (scrubber + seek)
    Prompt 9  → PlayerControls (play/pause, time display, volume)

Phase D: Section System
  Round 1: "Create sections, sidebar, navigation, highlighting"
  Round 2:
    D1. Section creation via timeline clicks (basic)
    D2. SectionsSidebar + SectionItem list
    D3. Section navigation + active highlighting on timeline
  Final:
    Prompt 10 → Section creation via timeline clicks
    Prompt 11 → SectionsSidebar + SectionItem
    Prompt 12 → Section navigation (click + arrow keys) + timeline markers

Phase E: Advanced Playback
  Round 1: "Speed, mirror, auto-loop, countdown"
  Round 2:
    E1. Speed selector + mirror toggle
    E2. Auto-loop hook
    E3. Countdown overlay
  Final:
    Prompt 13 → Speed control + mirror toggle
    Prompt 14 → Auto-loop hook + countdown overlay

Phase F: Section Editing
  Round 1: "Rename, delete, creation mode, drag boundaries"
  Round 2:
    F1. Inline rename + delete
    F2. Creation mode (Add Section button, escape to cancel, visual indicators)
    F3. Section boundary dragging on timeline
  Final:
    Prompt 15 → Section rename + delete
    Prompt 16 → Section creation mode (Add Section button + visual indicators)
    Prompt 17 → Section boundary dragging on timeline

Phase G: Session I/O
  Round 1: "Export, import, load-new-video"
  Round 2:
    G1. JSON export (serialize + download)
    G2. JSON import (validate + restore)
    G3. Load New Video modal
  Final:
    Prompt 18 → JSON export (YouTube sessions only)
    Prompt 19 → JSON import + InitialScreen import button
    Prompt 20 → Load New Video modal

Phase H: Fullscreen & UX
  Round 1: "Fullscreen, auto-hide, keyboard shortcuts, polish"
  Round 2:
    H1. Keyboard shortcuts
    H2. Auto-hide controls
    H3. Fullscreen mode + overlay
    H4. Visual polish pass
  Final:
    Prompt 21 → Keyboard shortcuts
    Prompt 22 → Auto-hide controls
    Prompt 23 → Fullscreen mode + section overlay
    Prompt 24 → Visual polish + responsive layout + final integration test
```

---

## Reference Context (Include With Every Prompt)

The following context block should be provided to the LLM at the start of a session, or whenever context is lost. It is not a prompt itself — it is the shared knowledge base.

```text
You are building "LoopFlow", a single-page React web app that lets dancers loop,
mirror, and bookmark sections of YouTube or local video files.

Tech stack:
- React 18+ with TypeScript (strict mode)
- Vite for build tooling
- Tailwind CSS for styling
- Vitest + React Testing Library for unit/component tests
- Playwright for E2E tests (later phases)

Key architecture decisions:
- State: React Context + useReducer (SessionContext)
- Player abstraction: a PlayerAdapter interface implemented by useYouTubePlayer
  and useLocalPlayer hooks. The rest of the app never touches YouTube API or
  <video> element directly.
- No backend, no persistent storage, no auth
- All types live in src/types/index.ts
- All pure utility functions live in src/utils/

Refer to DEVELOPER-SPEC.md in the project root for full type definitions,
component architecture, error handling table, JSON schema, and design tokens.
```

---

## Prompt 1 — Project Scaffolding

```text
We are starting the LoopFlow project from scratch.

Scaffold a Vite + React + TypeScript project with the following:

1. Initialize with: npm create vite@latest . -- --template react-ts
   (the project directory already exists with spec files — scaffold into it)

2. Install dependencies:
   - tailwindcss @tailwindcss/vite (Tailwind v4 with Vite plugin)
   - vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event
     jsdom (dev deps for testing)
   - uuid (for section IDs)
   - @types/uuid (dev)

3. Configure Tailwind v4:
   - Add the @tailwindcss/vite plugin to vite.config.ts
   - Replace the contents of src/index.css with: @import "tailwindcss";

4. Configure Vitest in vite.config.ts:
   - Add test config: { globals: true, environment: 'jsdom',
     setupFiles: './src/test/setup.ts' }
   - Create src/test/setup.ts that imports '@testing-library/jest-dom'

5. Create the directory structure (empty files are fine for now):
   src/
     components/
       InitialScreen.tsx
       TopToolbar.tsx
       VideoPlayer/
         VideoPlayer.tsx
         YouTubePlayer.tsx
         LocalPlayer.tsx
         PlayerControls.tsx
         Timeline.tsx
         CountdownOverlay.tsx
       Sections/
         SectionsSidebar.tsx
         SectionItem.tsx
       Modals/
         LoadNewVideoModal.tsx
         ErrorToast.tsx
       FullscreenOverlay.tsx
     context/
       SessionContext.tsx
     hooks/
       useYouTubePlayer.ts
       useLocalPlayer.ts
       useAutoLoop.ts
       useKeyboardShortcuts.ts
       useAutoHide.ts
       useFullscreen.ts
     utils/
       youtube.ts
       time.ts
       colors.ts
       session.ts
       validators.ts
     types/
       index.ts
     test/
       setup.ts

6. Replace App.tsx with a minimal placeholder:
   - Dark background (#0f0f0f), centered white text "LoopFlow" and a subtitle
   - Just enough to confirm the app renders

7. Add npm scripts:
   - "test": "vitest"
   - "test:run": "vitest run"

8. Write one smoke test: src/App.test.tsx
   - Renders <App />, expects "LoopFlow" text to be in the document

9. Verify everything works:
   - npm run build should succeed with no errors
   - npm test should pass the smoke test

Do not add any business logic yet. This is purely scaffolding.
```

---

## Prompt 2 — TypeScript Types + Utility Functions

```text
Building on the scaffolded LoopFlow project, implement the core TypeScript types
and all pure utility functions. Write tests FIRST (TDD), then implement.

## Part 1: Types (src/types/index.ts)

Define all types exactly as specified in DEVELOPER-SPEC.md section 3:
- VideoSource (youtube | local discriminated union)
- Section (id, name, startTime, endTime, color)
- PlaybackSettings (speed, isMirrored, isAutoLoopEnabled, pauseDuration)
- PlaybackSpeed (literal union: 0.25 | 0.5 | 0.75 | 1 | 1.25 | 1.5 | 1.75 | 2)
- SessionState (full state shape)
- CreationMode (discriminated union: inactive, awaiting start, awaiting end)
- SessionAction (all reducer action types)
- ExportedSession (JSON schema type)
- PlayerEvent type

Also export constants:
- VALID_SPEEDS: PlaybackSpeed[] = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]
- MAX_FILE_SIZE = 500 * 1024 * 1024

## Part 2: Utility Functions + Tests

For each utility file below, write the test file FIRST in src/utils/__tests__/,
then implement the source to make all tests pass.

### src/utils/youtube.ts
Function: extractYouTubeVideoId(url: string): string | null

Tests (src/utils/__tests__/youtube.test.ts):
- "https://www.youtube.com/watch?v=dQw4w9WgXcQ" → "dQw4w9WgXcQ"
- "https://youtu.be/dQw4w9WgXcQ" → "dQw4w9WgXcQ"
- "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=120" → "dQw4w9WgXcQ"
- "https://www.youtube.com/embed/dQw4w9WgXcQ" → "dQw4w9WgXcQ"
- "https://m.youtube.com/watch?v=dQw4w9WgXcQ" → "dQw4w9WgXcQ"
- "https://www.youtube.com/watch?v=abc-_12DEF3" → "abc-_12DEF3"
- "" → null
- "https://vimeo.com/12345" → null
- "not a url" → null

### src/utils/time.ts
Functions:
- formatTime(seconds: number): string
- parseTime(formatted: string): number

Tests (src/utils/__tests__/time.test.ts):
- formatTime(0) → "0:00"
- formatTime(5) → "0:05"
- formatTime(90) → "1:30"
- formatTime(3661) → "1:01:01"
- formatTime(59) → "0:59"
- formatTime(600) → "10:00"
- parseTime("0:00") → 0
- parseTime("1:30") → 90
- parseTime("1:01:01") → 3661

### src/utils/colors.ts
Constants: SECTION_COLORS (array of 16 hex colors)
Function: assignColor(usedColors: string[]): string

Tests (src/utils/__tests__/colors.test.ts):
- Empty usedColors → returns SECTION_COLORS[0]
- First 3 used → returns SECTION_COLORS[3]
- All 16 used → returns a string starting with "hsl("
- After deletion frees a color: used = all except index 5 → returns SECTION_COLORS[5]

### src/utils/validators.ts
Functions:
- validateLocalFile(file: File): { valid: boolean; error?: string }
- validateSectionEndpoint(startTime: number, endTime: number): boolean

Tests (src/utils/__tests__/validators.test.ts):
- File 100MB, type "video/mp4" → { valid: true }
- File 600MB, type "video/mp4" → { valid: false, error: "File too big" }
- File 100MB, type "image/png" → { valid: false, error: "Unsupported file type" }
- validateSectionEndpoint(10, 20) → true
- validateSectionEndpoint(20, 10) → false
- validateSectionEndpoint(10, 10) → false

Run all tests to confirm they pass.
```

---

## Prompt 3 — Session Reducer + Context

```text
Building on the LoopFlow types and utilities, implement the session state
management layer. Write tests FIRST, then implement.

## Part 1: Initial State + Reducer (src/context/SessionContext.tsx)

Create and export:
- INITIAL_STATE: SessionState (all defaults — no video, empty sections, speed 1,
  mirror off, auto-loop off, pauseDuration 3, volume 80, not fullscreen, creation
  mode inactive, controls visible)
- sessionReducer(state: SessionState, action: SessionAction): SessionState

Reducer behavior for each action type:

LOAD_YOUTUBE_VIDEO: set video to youtube source, set title+duration, reset sections
  and playback to defaults
LOAD_LOCAL_VIDEO: same but with local source
UNLOAD_VIDEO: reset entire state to INITIAL_STATE
ADD_SECTION: append section to sections array, re-sort by startTime,
  set it as active section
UPDATE_SECTION: find section by id, apply partial changes, re-sort by startTime
DELETE_SECTION: remove by id, if it was active clear activeSectionId, free its color
SET_ACTIVE_SECTION: set activeSectionId, disable auto-loop (sidebar click behavior)
NAVIGATE_SECTION: compute next/previous with wrap-around, set activeSectionId
  (auto-loop stays enabled — this is keyboard navigation)
SET_SPEED: update playback.speed
TOGGLE_MIRROR: toggle playback.isMirrored
TOGGLE_AUTO_LOOP: toggle playback.isAutoLoopEnabled
SET_PAUSE_DURATION: clamp to 3-30, update playback.pauseDuration
SET_PLAYING: update isPlaying
SET_CURRENT_TIME: update currentTime
SET_VOLUME: update volume
TOGGLE_FULLSCREEN: toggle isFullscreen
ENTER_CREATION_MODE: set creationMode to { active: true, startTime: null }
SET_CREATION_START: set creationMode to { active: true, startTime: <value> }
CANCEL_CREATION_MODE: set creationMode to { active: false }
IMPORT_SESSION: restore video, sections, and settings from ExportedSession data

## Part 2: Context Provider

Export:
- SessionContext (React.createContext)
- SessionProvider component that wraps children with context value containing
  { state, dispatch }
- useSession() custom hook that calls useContext(SessionContext) and throws
  if used outside provider

## Part 3: Tests (src/context/__tests__/SessionContext.test.ts)

Test the reducer function directly (no component rendering needed):

- "returns initial state for unknown action"
- "LOAD_YOUTUBE_VIDEO sets video source and resets state"
- "LOAD_LOCAL_VIDEO sets video source and resets state"
- "UNLOAD_VIDEO resets to initial state"
- "ADD_SECTION appends and sorts by startTime"
- "ADD_SECTION sets new section as active"
- "DELETE_SECTION removes section and clears activeSectionId if it was active"
- "DELETE_SECTION does not clear activeSectionId for a different section"
- "SET_ACTIVE_SECTION updates id and disables auto-loop"
- "NAVIGATE_SECTION next wraps from last to first"
- "NAVIGATE_SECTION previous wraps from first to last"
- "NAVIGATE_SECTION with no sections returns null"
- "NAVIGATE_SECTION preserves auto-loop enabled state"
- "SET_SPEED updates speed"
- "TOGGLE_MIRROR flips isMirrored"
- "TOGGLE_AUTO_LOOP flips isAutoLoopEnabled"
- "SET_PAUSE_DURATION clamps to 3-30"
- "ENTER_CREATION_MODE sets active with null startTime"
- "SET_CREATION_START sets startTime"
- "CANCEL_CREATION_MODE resets to inactive"
- "IMPORT_SESSION restores all fields"

Run all tests to confirm they pass. Ensure the existing utility tests still pass.
```

---

## Prompt 4 — InitialScreen + ErrorToast

```text
Building on the LoopFlow state management, implement the InitialScreen and
ErrorToast components. The InitialScreen is the first thing users see. For now,
we only wire up YouTube URL input. Local file and import will be added in
later prompts.

## Part 1: ErrorToast (src/components/Modals/ErrorToast.tsx)

A simple toast notification component:
- Props: { message: string | null; onDismiss: () => void }
- When message is non-null: render a fixed-position bar at bottom-center of screen
  - Dark background (bg-gray-900), white text, rounded, padding, shadow
  - Auto-dismiss after 4 seconds (useEffect with setTimeout calling onDismiss)
  - If message changes, restart the timer
- When message is null: render nothing
- Transition: fade in/out using Tailwind opacity + transition classes

Write component tests (src/components/Modals/__tests__/ErrorToast.test.tsx):
- Renders nothing when message is null
- Renders message text when message is provided
- Calls onDismiss after 4 seconds (use vi.useFakeTimers)
- New message resets the timer

## Part 2: InitialScreen (src/components/InitialScreen.tsx)

Props: { onLoadYouTube: (url: string, videoId: string) => void }
(We will add onLoadLocal and onImportSession props in later prompts.)

Layout — centered card on dark background:
- App title "LoopFlow" large at top
- Subtitle: "Dance Practice Video Looper"
- A "YouTube" section:
  - Text input with placeholder "Paste YouTube URL..."
  - "Load Video" button next to it
  - On submit: validate URL with extractYouTubeVideoId()
  - If valid: call onLoadYouTube(url, videoId)
  - If invalid: show error via local state: "Please enter a valid YouTube URL"
- A divider with "or" text
- A "Local Video" section: disabled file upload button (placeholder for now)
  with text "Upload Video File"
- Another divider
- An "Import" section: disabled button with text "Import Saved Session"
- Display errors using the ErrorToast component

Write component tests (src/components/__tests__/InitialScreen.test.tsx):
- Renders the title "LoopFlow"
- Renders YouTube URL input and Load button
- Calls onLoadYouTube with URL and video ID when valid URL is submitted
- Shows error message for invalid YouTube URL
- Does not call onLoadYouTube for invalid URL
- Shows "Upload Video File" button (disabled for now)
- Shows "Import Saved Session" button (disabled for now)

## Part 3: Wire into App.tsx

Update App.tsx to:
- Wrap everything in <SessionProvider>
- If state.video is null: render <InitialScreen>
- If state.video is not null: render a placeholder div saying
  "Video loaded: {state.videoTitle}" (actual player comes next prompt)
- The onLoadYouTube callback should dispatch LOAD_YOUTUBE_VIDEO
  (use a temporary hardcoded duration of 0 — real duration comes from player)

Run all tests (existing + new). Everything should pass.
```

---

## Prompt 5 — PlayerAdapter + YouTube Player

```text
Building on LoopFlow's InitialScreen, implement the player abstraction layer
and the YouTube player integration.

## Part 1: PlayerAdapter Interface (src/types/index.ts)

Add to the existing types file:

  interface PlayerAdapter {
    play(): void;
    pause(): void;
    seekTo(seconds: number): void;
    getCurrentTime(): number;
    getDuration(): number;
    setPlaybackRate(rate: number): void;
    setVolume(volume: number): void;
    destroy(): void;
  }

Export this interface.

## Part 2: useYouTubePlayer Hook (src/hooks/useYouTubePlayer.ts)

This hook manages the YouTube IFrame API lifecycle.

Signature:
  useYouTubePlayer(options: {
    containerRef: RefObject<HTMLDivElement>;
    videoId: string;
    onReady: (adapter: PlayerAdapter) => void;
    onError: (message: string) => void;
    onStateChange: (isPlaying: boolean) => void;
    onTimeUpdate: (time: number) => void;
  }): void

Behavior:
1. On mount, load the YouTube IFrame API script if not already loaded
   (check for window.YT). Use a <script> tag approach.
2. Once API is ready (window.onYouTubeIframeAPIReady), create a new
   YT.Player instance inside the container div.
3. Set playerVars: { autoplay: 0, controls: 0, modestbranding: 1,
   rel: 0, enablejsapi: 1 } — we render our own controls.
4. On player ready event:
   - Build a PlayerAdapter object wrapping YT.Player methods
   - Start a requestAnimationFrame loop that polls getCurrentTime()
     and calls onTimeUpdate
   - Call onReady(adapter)
5. On player state change: call onStateChange with true if playing, false otherwise
6. On player error: map error codes to messages:
   - 2 → "Invalid video ID"
   - 5 → "Cannot play this video"
   - 100 → "Video not found"
   - 101, 150 → "YouTube doesn't allow this, try another video"
   Call onError(message)
7. On unmount: stop the rAF loop, destroy the player instance

Also create a global type declaration file src/types/youtube.d.ts for the YT
namespace (YT.Player, YT.PlayerEvent, etc.) so TypeScript doesn't complain.

## Part 3: YouTubePlayer Component (src/components/VideoPlayer/YouTubePlayer.tsx)

Props: { videoId: string }

- Renders a container div (ref for the hook)
- Uses useYouTubePlayer hook
- On ready: dispatch LOAD_YOUTUBE_VIDEO with duration from adapter.getDuration()
  and title from the video ID (we'll use videoId as title for now, can improve later)
- Store the adapter in a ref and expose it via a context or callback prop
  (we'll use a PlayerContext for this — create a simple one)
- On error: show error via App-level state and return to InitialScreen
- On state change: dispatch SET_PLAYING
- On time update: dispatch SET_CURRENT_TIME

## Part 4: PlayerContext (src/context/PlayerContext.tsx)

A lightweight context to share the current PlayerAdapter with child components:
- PlayerContext with value: PlayerAdapter | null
- PlayerProvider component
- usePlayer() hook

## Part 5: VideoPlayer Wrapper (src/components/VideoPlayer/VideoPlayer.tsx)

- Reads state.video from SessionContext
- If type is 'youtube': render YouTubePlayer
- If type is 'local': render placeholder "Local player coming soon"
- Wraps the result in PlayerProvider once adapter is ready
- Applies mirror CSS: if state.playback.isMirrored, add transform: scaleX(-1)
  to the video container

## Part 6: Update App.tsx

When state.video is not null:
- Render the real <VideoPlayer /> instead of the placeholder text
- Show video title in a basic top bar

Note: No component tests for the YouTube hook (it requires browser APIs).
Instead, write a unit test for the error code mapping function — extract it
as a pure function: mapYouTubeError(code: number): string and test it.

Run all tests. Everything should pass.
```

---

## Prompt 6 — Local Video Player

```text
Building on LoopFlow's YouTube player, implement local video file support.

## Part 1: useLocalPlayer Hook (src/hooks/useLocalPlayer.ts)

Signature:
  useLocalPlayer(options: {
    videoRef: RefObject<HTMLVideoElement>;
    src: string;  // object URL
    onReady: (adapter: PlayerAdapter) => void;
    onError: (message: string) => void;
    onStateChange: (isPlaying: boolean) => void;
    onTimeUpdate: (time: number) => void;
  }): void

Behavior:
1. On mount / when src changes, listen to the <video> element events:
   - 'loadedmetadata': build PlayerAdapter wrapping native video methods,
     call onReady(adapter)
   - 'timeupdate': call onTimeUpdate(videoElement.currentTime)
   - 'play': call onStateChange(true)
   - 'pause': call onStateChange(false)
   - 'error': call onError("Cannot play this video file")
2. PlayerAdapter implementation:
   - play() → videoElement.play()
   - pause() → videoElement.pause()
   - seekTo(s) → videoElement.currentTime = s
   - getCurrentTime() → videoElement.currentTime
   - getDuration() → videoElement.duration
   - setPlaybackRate(r) → videoElement.playbackRate = r
   - setVolume(v) → videoElement.volume = v / 100
   - destroy() → no-op (element cleanup handled by React)
3. On unmount: remove all event listeners

## Part 2: LocalPlayer Component (src/components/VideoPlayer/LocalPlayer.tsx)

Props: { src: string; fileName: string }

- Renders a <video> element with the src, styled to fill container (w-full h-full
  object-contain), with no native controls
- Uses useLocalPlayer hook
- On ready: dispatch LOAD_LOCAL_VIDEO with duration + fileName as title
- On error: dispatch UNLOAD_VIDEO and surface the error
- On state change: dispatch SET_PLAYING
- On time update: dispatch SET_CURRENT_TIME
- Store adapter in PlayerContext

## Part 3: Update InitialScreen — Enable Local File Upload

Add prop: onLoadLocal: (file: File, objectUrl: string) => void

- Enable the "Upload Video File" button
- Wire it to a hidden <input type="file" accept="video/*">
- On file selected:
  - Validate with validateLocalFile()
  - If invalid: show error
  - If valid: create URL.createObjectURL(file), call onLoadLocal(file, objectUrl)

## Part 4: Update VideoPlayer

- When state.video.type is 'local': render <LocalPlayer> with the objectUrl and
  file name
- On unmount when video was local: revoke the object URL (URL.revokeObjectURL)

## Part 5: Update App.tsx

- Pass onLoadLocal to InitialScreen
- The handler dispatches LOAD_LOCAL_VIDEO (duration will be updated by the player
  component on ready)

## Part 6: Tests

Component test for InitialScreen (add to existing test file):
- "calls onLoadLocal when valid video file is selected"
- "shows error for file exceeding 500MB" (mock a File with large size)
- "shows error for non-video file type"

Run all tests. Everything should pass.
```

---

## Prompt 7 — App Layout + TopToolbar

```text
Building on LoopFlow's video players, implement the main application layout
and TopToolbar. This wires everything into the final page structure.

## Part 1: TopToolbar (src/components/TopToolbar.tsx)

Props: { onLoadNewVideo: () => void }

Layout (horizontal bar, 48px height, dark bg):
- Left: "LoopFlow" app title (bold, accent color)
- Center: current video title from state (state.videoTitle), truncated with
  ellipsis if too long
- Right:
  - "Save Session" button (disabled for now — enabled in Prompt 18)
  - "Load New Video" button → calls onLoadNewVideo

Style: fixed top, full width, dark background (bg-gray-900), white text,
flex layout with items centered, px-4 spacing.

## Part 2: App Layout (update App.tsx)

Implement the full layout structure:

When no video loaded (state.video === null):
  - Render <InitialScreen> fullscreen

When video is loaded:
  - TopToolbar (fixed, top)
  - Below toolbar, flex row:
    - Main area (flex-1): <VideoPlayer />
    - Right sidebar (w-[300px]): placeholder div "Sections sidebar coming soon"
  - Full viewport height, dark background

The video player area should:
- Take remaining height below the toolbar
- Maintain 16:9 aspect ratio for the video container
- Center the video within its area

## Part 3: "Load New Video" Flow (basic version)

For now (without the save-prompt modal), onLoadNewVideo simply:
- Dispatches UNLOAD_VIDEO (returns to InitialScreen)
- The modal with save prompt will be added in Prompt 20

## Part 4: Tests

TopToolbar component test (src/components/__tests__/TopToolbar.test.tsx):
- Renders "LoopFlow" title
- Renders the video title from context
- Calls onLoadNewVideo when "Load New Video" is clicked
- Renders disabled "Save Session" button

Update App.test.tsx:
- When no video: renders InitialScreen
- (We can't easily test YouTube loading in unit tests, but verify the
  conditional rendering logic)

Run all tests. Everything should pass.
```

---

## Prompt 8 — Timeline Component

```text
Building on LoopFlow's layout, implement the Timeline component. This is a
video scrubber/progress bar. Section markers will be added in Prompt 12.

## Timeline (src/components/VideoPlayer/Timeline.tsx)

The Timeline reads from SessionContext and uses PlayerContext.

Layout:
- Outer container: full width, h-10 (40px), relative positioning
- Track: full-width bar, 4px height, centered vertically,
  bg-gray-600 (--timeline-bg)
- Progress fill: same bar but filled from left to (currentTime / duration) * 100%,
  bg-white (--timeline-progress)
- Playhead: small circle (12px) at the progress position, white, visible on hover
- Time tooltip: on hover, show timestamp at cursor position (appears above the
  timeline)

Interactions:
- Click on track: calculate clicked time as (clickX / trackWidth) * duration,
  call player.seekTo(time), dispatch SET_CURRENT_TIME
- When in creation mode (state.creationMode.active):
  - Click sets start point (dispatch SET_CREATION_START) if startTime is null
  - Click sets end point and creates section if startTime is set
    (validate endTime > startTime; if invalid, silently ignore)
  - For section creation: round to nearest second, generate section id (uuid),
    assign color via assignColor(), use formatTime for default name,
    dispatch ADD_SECTION, then dispatch CANCEL_CREATION_MODE
- Creation mode visual: when active, add a colored highlight/border to the
  track to indicate mode is active

## Integrate into VideoPlayer

- Render <Timeline /> below the video element inside VideoPlayer.tsx
- Position it at the bottom of the video player area

## Tests (src/components/VideoPlayer/__tests__/Timeline.test.tsx)

Mock SessionContext and PlayerContext for these tests.

- Renders a progress bar
- Progress width reflects currentTime / duration ratio
- Click on track calls seekTo with correct time
- In creation mode: first click dispatches SET_CREATION_START
- In creation mode with startTime set: click dispatches ADD_SECTION
  with correct start/end times
- Invalid end point (before start) is silently ignored
- Shows visual indicator when in creation mode

Run all tests. Everything should pass.
```

---

## Prompt 9 — PlayerControls

```text
Building on LoopFlow's Timeline, implement the PlayerControls bar. This prompt
covers play/pause, time display, and volume. Speed, mirror, auto-loop, and
fullscreen buttons will be added in later prompts as placeholders.

## PlayerControls (src/components/VideoPlayer/PlayerControls.tsx)

Reads from SessionContext and PlayerContext.

Layout — horizontal bar below (or overlaying bottom of) the video:
- Left group:
  - Play/Pause button: icon-based (use unicode ▶ / ⏸ or simple SVG)
    - Click: toggle — if playing call player.pause(), else player.play()
    - Dispatch SET_PLAYING accordingly
  - Time display: "currentTime / duration" formatted with formatTime()
    (e.g., "1:30 / 4:52")

- Center group (placeholders for now):
  - Speed selector: render a single "1x" label (functional in Prompt 13)
  - Mirror button: render "Mirror" text (functional in Prompt 13)
  - Auto-Loop button: render "Loop" text (functional in Prompt 14)

- Right group:
  - Volume: range input (0-100), updates player.setVolume() and dispatches
    SET_VOLUME
  - Fullscreen button: render "Fullscreen" text (functional in Prompt 23)

Style: dark semi-transparent background (bg-black/70), white text/icons,
flex layout with justify-between, items-center, py-2 px-4.

## Integrate into VideoPlayer

- Render <PlayerControls /> below <Timeline /> inside VideoPlayer.tsx
- Both Timeline and PlayerControls sit at the bottom of the video area

## Tests (src/components/VideoPlayer/__tests__/PlayerControls.test.tsx)

- Renders play button (shows play icon when paused)
- Renders pause button (shows pause icon when playing)
- Clicking play calls player.play() and dispatches SET_PLAYING true
- Clicking pause calls player.pause() and dispatches SET_PLAYING false
- Displays formatted current time and duration
- Volume slider dispatches SET_VOLUME on change
- Renders placeholder text for speed, mirror, loop, fullscreen

Run all tests. Everything should pass.
```

---

## Prompt 10 — Section Creation via Timeline

```text
Building on LoopFlow's controls, implement the core section creation flow.
Users can now create sections by clicking on the timeline.

Currently, the Timeline already handles creation mode clicks (from Prompt 8).
This prompt focuses on making section creation accessible and verifying the
end-to-end flow.

## Part 1: Creation Mode Entry

For now (before the sidebar "Add Section" button exists), add a temporary
"+ New Section" button in the PlayerControls bar (between the center group
and right group). Clicking it dispatches ENTER_CREATION_MODE.

This button will be moved to the sidebar in Prompt 11, but we need it now
to test the creation flow.

## Part 2: Creation Mode Banner

Add a banner/message that appears above the Timeline when creation mode is active:
- When creationMode = { active: true, startTime: null }:
  Display "Click timeline to set start point"
- When creationMode = { active: true, startTime: <number> }:
  Display "Click timeline to set end point" and show a marker at the start
  point position
- Style: small text, accent color, centered above the timeline
- Pressing Escape dispatches CANCEL_CREATION_MODE (this will be handled by
  keyboard shortcuts in Prompt 21, but for now add an onKeyDown listener
  on the timeline container)

## Part 3: Verify End-to-End Flow

The full flow should now work:
1. Click "+ New Section" → enters creation mode
2. Banner shows "Click timeline to set start point"
3. Click timeline at some position → start point set, banner updates
4. Click timeline at a later position → section created (ADD_SECTION dispatched),
   creation mode exits
5. Section appears in state.sections

## Part 4: Tests

Integration-style component test (src/components/VideoPlayer/__tests__/SectionCreation.test.tsx):

Set up a rendered VideoPlayer with mock contexts (video loaded, duration = 120s).

- "clicking + New Section enters creation mode and shows banner"
- "clicking timeline in creation mode sets start point and updates banner"
- "clicking timeline again creates section with correct start/end times"
- "created section has auto-assigned color and formatted name"
- "created section becomes the active section"
- "Escape key cancels creation mode"
- "clicking end point before start point is silently ignored"

Run all tests. Everything should pass.
```

---

## Prompt 11 — Sections Sidebar

```text
Building on LoopFlow's section creation, implement the sections sidebar. This
is where users see, select, and manage their bookmarked sections.

## Part 1: SectionItem (src/components/Sections/SectionItem.tsx)

Props: {
  section: Section;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

Layout — horizontal row:
- Left: color indicator (8px circle filled with section.color)
- Center: section name (section.name — e.g., "0:30 - 1:45" or custom name)
- Right: delete button (small X icon)
- When isActive: highlighted background (use section.color at low opacity)
  or a left border in section.color

Interactions:
- Click row (not delete button): call onSelect(section.id)
- Click delete button: call onDelete(section.id), stop event propagation

## Part 2: SectionsSidebar (src/components/Sections/SectionsSidebar.tsx)

Reads from SessionContext.

Layout — vertical sidebar:
- Top: "Add New Section" button (accent color, full width)
  - Click: dispatch ENTER_CREATION_MODE
- Below: scrollable list of SectionItem components
  - Sorted by startTime (state.sections is already sorted by reducer)
  - Pass isActive = (section.id === state.activeSectionId)
- If no sections: show subtle message "No sections yet. Create one to start
  practicing!"

Interactions:
- onSelect: dispatch SET_ACTIVE_SECTION(id), then call player.seekTo(section.startTime)
  and player.play()
- onDelete: dispatch DELETE_SECTION(id)

Style: bg-gray-900, border-l border-gray-700, w-[300px], overflow-y-auto,
full height below toolbar.

## Part 3: Update App Layout

- Replace the sidebar placeholder in App.tsx with <SectionsSidebar />
- Remove the temporary "+ New Section" button from PlayerControls (it now
  lives in the sidebar)

## Part 4: Tests

SectionItem (src/components/Sections/__tests__/SectionItem.test.tsx):
- Renders section name and color indicator
- Calls onSelect when row is clicked
- Calls onDelete when delete button is clicked
- Shows active styling when isActive is true
- Does not show active styling when isActive is false

SectionsSidebar (src/components/Sections/__tests__/SectionsSidebar.test.tsx):
- Renders "Add New Section" button
- Renders list of sections from context
- Clicking section dispatches SET_ACTIVE_SECTION
- Clicking delete dispatches DELETE_SECTION
- Shows empty state message when no sections
- Clicking "Add New Section" dispatches ENTER_CREATION_MODE

Run all tests. Everything should pass.
```

---

## Prompt 12 — Section Navigation + Timeline Markers

```text
Building on LoopFlow's sidebar, implement section navigation and visual
section markers on the timeline.

## Part 1: Timeline Section Markers

Update Timeline.tsx to render visual markers for each section:

- For each section in state.sections:
  - Render a colored bar on the timeline track
  - Position: left = (startTime / duration) * 100%, width = ((endTime - startTime) / duration) * 100%
  - Color: section.color with ~40% opacity (for non-active) or ~70% opacity (for active)
  - Active section also gets a subtle border/outline
- Overlapping sections: stack vertically (each overlapping layer adds 3px of height
  above the track). Use a simple algorithm:
  - Sort sections by startTime
  - For each section, find the first "row" where it doesn't overlap with an
    already-placed section in that row
  - Position each row as bottom offset from the track

## Part 2: Section Navigation Logic

The reducer already handles NAVIGATE_SECTION (from Prompt 3). Now wire it up:

When NAVIGATE_SECTION results in a new activeSectionId:
- The sidebar highlights the new active section (already works via state)
- The video should seek to the new section's startTime and play

Create a useEffect in VideoPlayer.tsx (or a dedicated hook) that watches
state.activeSectionId. When it changes:
  - If there's a player adapter: player.seekTo(activeSection.startTime)
  - player.play()
  - Dispatch SET_PLAYING(true)

This handles both sidebar clicks (via SET_ACTIVE_SECTION) and arrow key
navigation (via NAVIGATE_SECTION).

## Part 3: Tests

Timeline markers (add to Timeline test file):
- "renders colored markers for each section"
- "active section marker has distinct styling"
- "markers are positioned correctly based on start/end times"
- "no markers rendered when sections array is empty"

Navigation integration test (src/components/__tests__/SectionNavigation.test.tsx):
- Set up context with 3 sections, activeSectionId = first section
- Dispatch NAVIGATE_SECTION 'next' → active is now second section
- Dispatch NAVIGATE_SECTION 'next' twice more → wraps to first section
- Dispatch NAVIGATE_SECTION 'previous' from first → wraps to last

Run all tests. Everything should pass.
```

---

## Prompt 13 — Speed Control + Mirror Toggle

```text
Building on LoopFlow's section system, replace the placeholder speed and mirror
controls with fully functional implementations.

## Part 1: Speed Selector

Update PlayerControls.tsx — replace the "1x" placeholder:

- Render a row of small buttons, one for each speed:
  0.25x, 0.5x, 0.75x, 1x, 1.25x, 1.5x, 1.75x, 2x
- Active speed button is highlighted (accent color background, white text)
- Inactive buttons: semi-transparent background, gray text
- Clicking a speed button:
  - Dispatches SET_SPEED
  - Calls player.setPlaybackRate(speed)
- On initial load or video change, the player rate should be synced to
  state.playback.speed (add a useEffect)

Style: compact buttons, small text (text-xs), slight rounding, grouped
together with a subtle border.

## Part 2: Mirror Toggle

Update PlayerControls.tsx — replace the "Mirror" placeholder:

- Render a toggle button labeled "Mirror" (or with a flip icon ↔)
- When state.playback.isMirrored is true:
  - Button has "lit" styling: accent color background (--accent-lit)
  - The video container already applies CSS transform from VideoPlayer.tsx
- Clicking: dispatch TOGGLE_MIRROR
- Verify that VideoPlayer.tsx applies `style={{ transform: 'scaleX(-1)' }}`
  when isMirrored is true (this should already be implemented from Prompt 5;
  verify and fix if needed)

## Part 3: Sync Player State

Add a useEffect in VideoPlayer.tsx that syncs playback settings to the player
adapter whenever they change:
- When speed changes: player.setPlaybackRate(state.playback.speed)
- When volume changes: player.setVolume(state.volume)

This ensures settings are always in sync, especially after import or navigation.

## Part 4: Tests

PlayerControls (add to existing test file):
- "renders speed buttons for all 8 preset speeds"
- "active speed button is highlighted"
- "clicking speed button dispatches SET_SPEED"
- "mirror button shows lit state when isMirrored is true"
- "clicking mirror button dispatches TOGGLE_MIRROR"

VideoPlayer sync (src/components/VideoPlayer/__tests__/VideoPlayer.test.tsx):
- "applies scaleX(-1) transform when mirrored"
- "no transform when not mirrored"

Run all tests. Everything should pass.
```

---

## Prompt 14 — Auto-Loop + Countdown Overlay

```text
Building on LoopFlow's playback controls, implement the auto-loop feature
and countdown overlay. This is the core practice feature.

## Part 1: useAutoLoop Hook (src/hooks/useAutoLoop.ts)

Signature:
  useAutoLoop(options: {
    player: PlayerAdapter | null;
    isEnabled: boolean;
    activeSection: Section | null;
    currentTime: number;
    pauseDuration: number;
    onCountdownStart: () => void;
    onCountdownTick: (number: number) => void;  // 3, 2, 1
    onCountdownEnd: () => void;
    onLoopRestart: () => void;
  }): { isInCountdown: boolean; countdownNumber: number | null; cancel: () => void }

Behavior:
1. Watch currentTime. When it >= activeSection.endTime AND isEnabled AND
   not already in countdown:
   - Call player.pause()
   - Call onCountdownStart()
   - Calculate silentWait = max(0, pauseDuration - 3) seconds
   - After silentWait ms: start visual countdown
   - Tick "3" (onCountdownTick(3)), wait 1s
   - Tick "2" (onCountdownTick(2)), wait 1s
   - Tick "1" (onCountdownTick(1)), wait 1s
   - Call onCountdownEnd()
   - Seek to activeSection.startTime, play
   - Call onLoopRestart()
2. Use refs for timers so they can be cancelled
3. cancel() clears all pending timeouts, resets countdown state
4. When isEnabled changes to false: call cancel()
5. When activeSection changes while in countdown: cancel current countdown
   (the new section will trigger a fresh loop when its end is reached)
6. Cleanup on unmount: cancel()

## Part 2: CountdownOverlay (src/components/VideoPlayer/CountdownOverlay.tsx)

Props: { number: number | null; visible: boolean }

- When visible and number is not null:
  - Render a full-size overlay centered on the video
  - Display the number (3, 2, or 1) in large text (96px / text-8xl)
  - Semi-transparent dark background
  - Fade in/out animation: use CSS transition on opacity
    (animate between opacity-0 and opacity-100)
- When not visible: render nothing (or render with opacity-0 for smooth transition)

## Part 3: Auto-Loop Toggle in PlayerControls

Replace the "Loop" placeholder:

- Toggle button labeled "Loop" (or with a loop icon ↻)
- When state.playback.isAutoLoopEnabled is true: lit styling (like mirror)
- Clicking: dispatch TOGGLE_AUTO_LOOP
- When toggled ON (spec says): immediately seek to start of active section
  and begin playing (if there is an active section)
- Next to it: pause duration input
  - Number input, value = state.playback.pauseDuration
  - Min 3, max 30, step 1
  - Label: "Pause (s)"
  - On change: dispatch SET_PAUSE_DURATION

## Part 4: Wire into VideoPlayer

In VideoPlayer.tsx:
- Use the useAutoLoop hook
- Pass countdown state to a <CountdownOverlay /> rendered on top of the video
- The hook manages the timing; the component just displays the number

## Part 5: Tests

useAutoLoop (src/hooks/__tests__/useAutoLoop.test.ts):
Use vi.useFakeTimers() for all timer-based tests.

- "does nothing when disabled"
- "does nothing when no active section"
- "triggers countdown when currentTime reaches section end"
- "silent wait + 3-second countdown sequence for pauseDuration=5"
- "immediate countdown for pauseDuration=3"
- "seeks to section start and plays after countdown"
- "cancel() stops pending timers"
- "disabling auto-loop cancels active countdown"
- "section change cancels active countdown"

CountdownOverlay (src/components/VideoPlayer/__tests__/CountdownOverlay.test.tsx):
- "renders nothing when not visible"
- "renders the countdown number when visible"
- "renders with large text styling"

Run all tests. Everything should pass.
```

---

## Prompt 15 — Section Rename + Delete

```text
Building on LoopFlow's auto-loop, add inline section renaming and enhance
the delete functionality.

## Part 1: Inline Section Rename

Update SectionItem.tsx:

- Double-clicking on the section name enters "edit mode"
- In edit mode: replace the name text with a text input, pre-filled with
  current name, auto-focused and text-selected
- On Enter or blur: commit the change — dispatch UPDATE_SECTION with new name
- On Escape: cancel edit, revert to original name
- If the user clears the input and commits, revert to the default timestamp
  name (formatTime(startTime) + " - " + formatTime(endTime))

## Part 2: Delete Confirmation Behavior

Verify that section deletion (already implemented in Prompt 11):
- Immediately removes the section, no confirmation dialog
- If the deleted section was active, activeSectionId becomes null
- The section's color is freed (reducer handles this by removing from sections
  array; assignColor checks current sections' colors)

No changes needed to delete logic if it already works — just verify with tests.

## Part 3: Tests

Update SectionItem tests (add to existing file):
- "double-clicking name enters edit mode with input"
- "pressing Enter commits the new name"
- "pressing Escape cancels edit mode"
- "blurring input commits the name"
- "empty name reverts to timestamp format"
- "delete button removes section without confirmation"

Run all tests. Everything should pass.
```

---

## Prompt 16 — Section Creation Mode (Button + Visual Indicators)

```text
Building on LoopFlow's section editing, fully implement the formal "section
creation mode" triggered by the sidebar's "Add New Section" button.

## Part 1: Visual Enhancements to Creation Mode

Update Timeline.tsx creation mode visuals:
- When creation mode is active: timeline track gets a pulsing/glowing border
  (e.g., ring-2 ring-cyan-400 animate-pulse or similar Tailwind classes)
- When start point is set: render a vertical marker line at the start
  position on the timeline (small colored line, 2px wide, accent color)
- Cursor changes to crosshair when hovering the timeline in creation mode

Update the creation mode banner (from Prompt 10):
- Style it more prominently: accent-colored background strip, white text,
  centered, with a subtle "Press Escape to cancel" hint on the right

## Part 2: SectionsSidebar Integration

Verify the "Add New Section" button in SectionsSidebar:
- Dispatches ENTER_CREATION_MODE (already done)
- When creation mode IS active: change button text to "Cancel" and style it
  differently (red-ish or muted), clicking dispatches CANCEL_CREATION_MODE
- This gives users two ways to cancel: the button or Escape key

## Part 3: Creation Flow Polish

Ensure the end-to-end flow:
1. User clicks "Add New Section" → banner appears, timeline glows
2. Clicking "Cancel" or Escape → mode exits, banner disappears
3. Click timeline → start marker appears
4. Click timeline again (valid end) → section created, added to sidebar,
   becomes active, mode exits
5. Click timeline again (invalid end, before start) → nothing happens

## Part 4: Tests

Update SectionsSidebar tests:
- "button text changes to Cancel during creation mode"
- "clicking Cancel dispatches CANCEL_CREATION_MODE"

Update Timeline tests:
- "timeline shows pulsing border in creation mode"
- "start point marker appears after first click in creation mode"

Integration test — full creation via sidebar button:
- Click "Add New Section" → creation mode active
- Click timeline at 30s → start set
- Click timeline at 60s → section created with name "0:30 - 1:00"
- Section appears in sidebar
- Creation mode is exited

Run all tests. Everything should pass.
```

---

## Prompt 17 — Section Boundary Dragging

```text
Building on LoopFlow's creation mode, implement section boundary dragging on
the timeline. This lets users adjust section start/end points by dragging.

## Part 1: Drag Handles on Timeline

Update Timeline.tsx to render drag handles for each section marker:

- Each section marker gets two small handle elements:
  - Left handle at the start position (for startTime)
  - Right handle at the end position (for endTime)
- Handles: small rectangles (6px wide, 16px tall), slightly above the section
  marker bar, same color as section, cursor: ew-resize
- Handles are visible when:
  - The section is active (state.activeSectionId === section.id), OR
  - The user is hovering over the section marker

## Part 2: Drag Interaction

Implement drag behavior using mousedown/mousemove/mouseup:

On mousedown on a handle:
- Capture which section and which boundary (start or end) is being dragged
- Add mousemove and mouseup listeners to window (for smooth dragging)

On mousemove:
- Calculate new time from mouse position: (mouseX - trackLeft) / trackWidth * duration
- Round to nearest second (1-second precision)
- Clamp to valid range:
  - For start handle: 0 to (endTime - 1)
  - For end handle: (startTime + 1) to duration
- Show a timestamp tooltip near the cursor with the new time value
- Dispatch UPDATE_SECTION with the new boundary value (real-time preview)
- Call player.seekTo(newTime) to preview the video at that position

On mouseup:
- Remove event listeners
- Hide tooltip
- Final UPDATE_SECTION dispatch (if not already done)

## Part 3: Timestamp Tooltip

- Small floating div that follows the cursor during drag
- Shows the formatted timestamp (e.g., "1:30")
- Positioned above the cursor
- Semi-transparent dark background, white text, small rounded corners

## Part 4: Tests

src/components/VideoPlayer/__tests__/TimelineDrag.test.tsx:

- "renders drag handles for active section"
- "dragging start handle updates section startTime"
- "dragging end handle updates section endTime"
- "start handle cannot be dragged past end handle"
- "end handle cannot be dragged before start handle"
- "tooltip shows formatted time during drag"
- "dispatches UPDATE_SECTION on drag end"

Run all tests. Everything should pass.
```

---

## Prompt 18 — JSON Export

```text
Building on LoopFlow's section management, implement session export as JSON.

## Part 1: Export Utility (src/utils/session.ts)

Functions:

buildExportData(state: SessionState): ExportedSession | null
  - Returns null if video is not YouTube (export is YouTube-only)
  - Builds the ExportedSession object matching the schema from DEVELOPER-SPEC.md
  - Includes: version (1), appName ("LoopFlow"), exportedAt (ISO string),
    video (type, url, videoId, title), sections (all), settings (speed,
    isMirrored, isAutoLoopEnabled, pauseDuration)

getExportFilename(videoTitle: string): string
  - Sanitizes title: remove non-alphanumeric (except spaces, hyphens),
    replace spaces with hyphens, lowercase, truncate to 50 chars
  - Format: "dance-practice-{sanitized}-{YYYY-MM-DD}.json"

downloadJson(data: ExportedSession, filename: string): void
  - Serialize to JSON string (pretty-printed with 2-space indent)
  - Create a Blob, create an object URL, create a temporary <a> element,
    trigger download, revoke URL

## Part 2: Enable Save Button in TopToolbar

Update TopToolbar:
- "Save Session" button is now enabled when state.video?.type === 'youtube'
- Disabled (with title tooltip "Save is only available for YouTube videos")
  when video is local or null
- On click: call buildExportData, if non-null call downloadJson

## Part 3: Tests

src/utils/__tests__/session.test.ts:

buildExportData:
- "builds correct export object for YouTube session"
- "returns null for local video session"
- "returns null when no video loaded"
- "includes all sections with correct fields"
- "includes current playback settings"

getExportFilename:
- "generates correct filename format"
- "sanitizes special characters from title"
- "truncates long titles to 50 chars"
- "handles empty title gracefully"

TopToolbar (add to existing tests):
- "Save Session button is enabled for YouTube video"
- "Save Session button is disabled for local video"

Run all tests. Everything should pass.
```

---

## Prompt 19 — JSON Import

```text
Building on LoopFlow's export, implement session import from JSON files.

## Part 1: Import Validation (src/utils/session.ts)

Function:

validateImport(data: unknown): { valid: boolean; session?: ExportedSession; error?: string }
  - Rejects if not an object, or version !== 1, or appName !== "LoopFlow"
  - Rejects if video is missing or not type 'youtube'
  - Clamps settings.speed to nearest valid speed (or default 1)
  - Clamps settings.pauseDuration to 3-30
  - Defaults missing boolean settings to false
  - Filters out invalid sections (missing fields, endTime <= startTime,
    negative times)
  - Returns { valid: true, session } on success
  - Returns { valid: false, error: "Invalid session file" } on failure

## Part 2: Enable Import on InitialScreen

Add prop: onImportSession: (session: ExportedSession) => void

Update InitialScreen:
- Enable the "Import Saved Session" button
- Wire to hidden <input type="file" accept=".json">
- On file selected:
  - Read file contents with FileReader.readAsText()
  - JSON.parse the text (catch parse errors → "Invalid session file")
  - Run through validateImport()
  - If valid: call onImportSession(session)
  - If invalid: show error via ErrorToast

## Part 3: Handle Import in App.tsx

When onImportSession is called:
- Dispatch IMPORT_SESSION with the validated session data
- The reducer sets up the YouTube video source from session.video
- The YouTubePlayer component will load the video (it receives the videoId
  from state)
- After the player fires onReady, settings are already in state so they'll
  be synced by the existing useEffect (speed, volume, mirror)

## Part 4: Update Reducer for IMPORT_SESSION

Verify (or implement) the IMPORT_SESSION handler in the reducer:
- Sets video to { type: 'youtube', url: session.video.url, videoId: session.video.videoId }
- Sets videoTitle to session.video.title
- Sets sections to session.sections
- Sets playback settings from session.settings
- Sets activeSectionId to first section id (if any) or null
- Resets creation mode to inactive

## Part 5: Tests

validateImport (add to session.test.ts):
- "validates correct session data"
- "rejects non-object input"
- "rejects wrong version"
- "rejects wrong appName"
- "rejects missing video"
- "rejects non-youtube video type"
- "clamps out-of-range speed to 1"
- "clamps pauseDuration to 3-30"
- "filters sections with invalid times"
- "handles missing optional fields gracefully"

InitialScreen (add to existing tests):
- "Import button is enabled"
- "calls onImportSession with valid JSON file"
- "shows error for invalid JSON content"

Reducer (add to existing tests):
- "IMPORT_SESSION restores video, sections, and settings"
- "IMPORT_SESSION sets first section as active"

Run all tests. Everything should pass.
```

---

## Prompt 20 — Load New Video Modal

```text
Building on LoopFlow's import, implement the "Load New Video" modal that
prompts users to save before switching videos.

## Part 1: LoadNewVideoModal (src/components/Modals/LoadNewVideoModal.tsx)

Props: {
  isOpen: boolean;
  canSave: boolean;  // true only for YouTube videos
  onSave: () => void;
  onDontSave: () => void;
  onCancel: () => void;
}

Layout — centered modal overlay:
- Dark semi-transparent backdrop (click backdrop → onCancel)
- Modal card: dark bg, rounded, padding, max-w-md
- Title: "Save current session?"
- Body text: "You'll lose your current sections and settings."
- Three buttons:
  - "Save" (accent color) — only shown when canSave is true. Calls onSave.
  - "Don't Save" (muted/gray) — calls onDontSave
  - "Cancel" (outline/transparent) — calls onCancel
- Escape key closes modal (onCancel)

## Part 2: Wire Into App.tsx

Replace the simple UNLOAD_VIDEO dispatch in the "Load New Video" handler:

1. When "Load New Video" is clicked in TopToolbar:
   - If there are no sections: skip modal, directly unload and go to InitialScreen
   - If there are sections: show the LoadNewVideoModal
2. Modal callbacks:
   - onSave: call the export function (buildExportData + downloadJson), then
     dispatch UNLOAD_VIDEO
   - onDontSave: dispatch UNLOAD_VIDEO directly
   - onCancel: close modal, do nothing

Manage modal visibility with local state in App.tsx (useState<boolean>).

## Part 3: Tests

LoadNewVideoModal (src/components/Modals/__tests__/LoadNewVideoModal.test.tsx):
- "renders nothing when isOpen is false"
- "renders modal content when isOpen is true"
- "shows Save button only when canSave is true"
- "hides Save button when canSave is false"
- "calls onSave when Save is clicked"
- "calls onDontSave when Don't Save is clicked"
- "calls onCancel when Cancel is clicked"
- "calls onCancel when backdrop is clicked"
- "calls onCancel on Escape key"

App integration (add to App tests):
- "Load New Video with no sections goes directly to InitialScreen"
- "Load New Video with sections shows modal"

Run all tests. Everything should pass.
```

---

## Prompt 21 — Keyboard Shortcuts

```text
Building on LoopFlow's session management, implement global keyboard shortcuts.

## Part 1: useKeyboardShortcuts Hook (src/hooks/useKeyboardShortcuts.ts)

Parameters: reads from SessionContext (state + dispatch) and PlayerContext.

Register a global keydown listener (on window):

- Ignore events when the target is an INPUT or TEXTAREA element
  (user is typing in section name or URL input)
- Space: toggle play/pause
  - e.preventDefault() to prevent page scroll
  - If playing: player.pause(), dispatch SET_PLAYING(false)
  - If paused: player.play(), dispatch SET_PLAYING(true)
- ArrowRight: next section
  - e.preventDefault()
  - dispatch NAVIGATE_SECTION('next')
- ArrowLeft: previous section
  - e.preventDefault()
  - dispatch NAVIGATE_SECTION('previous')
- M (KeyM): toggle mirror
  - dispatch TOGGLE_MIRROR
- Escape: cancel creation mode (only if creation mode is active)
  - dispatch CANCEL_CREATION_MODE

Cleanup: remove listener on unmount.

## Part 2: Integrate Into App

Call useKeyboardShortcuts() from App.tsx (or VideoPlayer.tsx — whichever
component has access to both contexts). It should only be active when a
video is loaded.

Remove any temporary Escape key handlers added in earlier prompts (the
timeline's local onKeyDown for Escape) — this hook now handles it globally.

## Part 3: Tests

src/hooks/__tests__/useKeyboardShortcuts.test.tsx:

Render a test component that uses the hook with mock contexts.

- "Space toggles play to pause"
- "Space toggles pause to play"
- "Space does not fire when input is focused"
- "ArrowRight dispatches NAVIGATE_SECTION next"
- "ArrowLeft dispatches NAVIGATE_SECTION previous"
- "M dispatches TOGGLE_MIRROR"
- "M does not fire when input is focused"
- "Escape dispatches CANCEL_CREATION_MODE when in creation mode"
- "Escape does nothing when not in creation mode"

Run all tests. Everything should pass.
```

---

## Prompt 22 — Auto-Hide Controls

```text
Building on LoopFlow's keyboard shortcuts, implement the auto-hide behavior
for video controls.

## Part 1: useAutoHide Hook (src/hooks/useAutoHide.ts)

Signature:
  useAutoHide(options: {
    containerRef: RefObject<HTMLElement>;
    timeout?: number;  // default 3000ms
    enabled?: boolean; // default true
  }): { visible: boolean; onMouseMove: () => void }

Behavior:
- Track mouse movement within the container
- On any mouse move: set visible = true, restart a timeout
- When timeout fires (3 seconds of inactivity): set visible = false
- If mouse leaves the container entirely: start the timeout
- If enabled is false: always return visible = true
- Cleanup on unmount

## Part 2: Apply to VideoPlayer

Wrap the controls area (PlayerControls + Timeline) in a container div:
- Use the useAutoHide hook on the video player container
- When visible: controls rendered with opacity-100, pointer-events-auto
- When not visible: controls rendered with opacity-0, pointer-events-none
- CSS transition for smooth fade: transition-opacity duration-300

The sidebar is NOT affected by auto-hide (it's always visible outside fullscreen).

## Part 3: Apply cursor hiding

When controls are hidden, also hide the mouse cursor over the video:
- cursor-none class when controls are not visible
- cursor-auto (or default) when controls are visible

## Part 4: Tests

src/hooks/__tests__/useAutoHide.test.tsx:

Use vi.useFakeTimers().

- "visible is true initially"
- "visible becomes false after timeout with no mouse movement"
- "mouse move resets the timeout"
- "visible is always true when disabled"

Run all tests. Everything should pass.
```

---

## Prompt 23 — Fullscreen Mode + Section Overlay

```text
Building on LoopFlow's auto-hide controls, implement fullscreen mode.

## Part 1: useFullscreen Hook (src/hooks/useFullscreen.ts)

Signature:
  useFullscreen(elementRef: RefObject<HTMLElement>): {
    isFullscreen: boolean;
    enterFullscreen: () => void;
    exitFullscreen: () => void;
    toggleFullscreen: () => void;
  }

Behavior:
- enterFullscreen: call elementRef.current.requestFullscreen()
  (with webkit/moz fallbacks for Safari)
- exitFullscreen: call document.exitFullscreen()
- Listen for 'fullscreenchange' event on document to track isFullscreen state
- Sync with SessionContext: dispatch TOGGLE_FULLSCREEN when state changes
- Handle promise rejection silently (some browsers deny fullscreen)
- Cleanup listener on unmount

## Part 2: FullscreenOverlay (src/components/FullscreenOverlay.tsx)

Reads from SessionContext.

- Only renders when state.isFullscreen is true
- Positioned: fixed, top-right corner (top-4 right-4)
- Displays: active section name or "No section selected"
- Style: semi-transparent dark bg (bg-black/60), white text, rounded, px-3 py-1,
  text-sm
- Follows the same auto-hide behavior as controls (use the shared visibility
  state from the parent)

## Part 3: Fullscreen Layout Changes

When fullscreen is active (state.isFullscreen):
- Hide the SectionsSidebar (don't render it)
- Hide the TopToolbar (don't render it)
- The VideoPlayer takes up the full screen
- The PlayerControls and Timeline still render (with auto-hide)
- Render <FullscreenOverlay /> on top

## Part 4: Fullscreen Button in PlayerControls

Replace the "Fullscreen" placeholder:
- Button with fullscreen icon (⛶ or simple SVG) at the right end of controls
- On click: call toggleFullscreen()
- When in fullscreen: icon changes to exit-fullscreen variant

## Part 5: Wire Fullscreen Container

In App.tsx (or a wrapper component):
- Attach the fullscreen ref to the main app container (not just the video)
  so that our custom controls render inside the fullscreen element
- This ensures keyboard shortcuts, controls, and overlays all work in fullscreen

## Part 6: Tests

useFullscreen (src/hooks/__tests__/useFullscreen.test.tsx):
- "isFullscreen is false initially"
- "enterFullscreen calls requestFullscreen on element"
- "exitFullscreen calls document.exitFullscreen"
- (Note: Full Fullscreen API testing is limited in jsdom; test the logic,
  mock the API)

FullscreenOverlay (src/components/__tests__/FullscreenOverlay.test.tsx):
- "renders nothing when not fullscreen"
- "renders active section name when fullscreen"
- "renders 'No section selected' when no active section in fullscreen"

Layout:
- "sidebar is hidden in fullscreen mode"
- "toolbar is hidden in fullscreen mode"

Run all tests. Everything should pass.
```

---

## Prompt 24 — Visual Polish + Responsive Layout + Final Integration

```text
This is the final prompt. Polish the visual design, add responsive layout
adjustments, and run a comprehensive integration check.

## Part 1: Design Token Application

Ensure all design tokens from DEVELOPER-SPEC.md are applied consistently:
- Background colors: #0f0f0f (main), #1a1a2e (sidebar), rgba(0,0,0,0.7) (controls)
- Text colors: white primary, #a0a0a0 secondary
- Accent: #4ECDC4 for active states, #7EEEE6 for "lit" states
- Font: Inter (add to index.html or Tailwind config), fallback to system-ui
- Countdown numbers: text-8xl (96px)
- Consistent spacing (4/8/16/24px using Tailwind spacing scale)

## Part 2: Button & Control Styling

Audit all interactive elements for consistent styling:
- Buttons: rounded-md, subtle hover state (brightness increase), active state
  (slight scale or bg change), transition-all duration-150
- Speed buttons: compact group, active state clearly visible
- Mirror/Loop toggle: clear "lit up" state with accent background
- Play/pause: larger click target, clear icon
- Delete (X) button on sections: subtle until hover, then red
- Input fields (pause duration, section name): dark bg, border, focus ring

## Part 3: Responsive Sidebar

Make the sidebar resizable:
- Add a drag handle on the left edge of the sidebar (thin vertical bar, 4px wide)
- On drag: adjust sidebar width between min 200px and max 500px
- Cursor: col-resize when hovering the drag handle
- Default width: 300px

Responsive breakpoints:
- >= 1024px: sidebar visible by default
- 768-1023px: sidebar collapsed by default, toggle button visible
- < 768px: sidebar above/below video (stacked layout)

## Part 4: Transition & Animation Polish

- Controls fade: opacity transition (0.3s ease) — verify working
- Countdown numbers: fade in (0.5s), hold, fade out (0.5s)
- Section creation mode: pulsing timeline border animation
- Section list: subtle slide-in animation when new section is added
- Modal: fade-in backdrop + slide-up modal card

## Part 5: Edge Case Fixes

Review and fix:
- Ensure clicking the video area toggles play/pause (common video player UX)
- Ensure timeline click works correctly even when browser is zoomed
- Ensure sections with very short duration (1-2 seconds) are still clickable on timeline
- Ensure very long video titles in TopToolbar truncate with ellipsis
- Ensure the app doesn't break with 0 sections in any view

## Part 6: Final Integration Smoke Test

Write a comprehensive integration test (src/tests/integration/FullWorkflow.test.tsx)
that exercises the main workflow with mock players:

1. App renders InitialScreen
2. Enter YouTube URL → video loads (mock the YouTube player)
3. Create two sections via creation mode
4. Verify both appear in sidebar
5. Click second section → video seeks to its startTime
6. Navigate to first section via arrow key
7. Toggle mirror → verify transform applied
8. Change speed to 0.75x → verify state
9. Enable auto-loop → verify it's enabled
10. Delete the first section → verify removed
11. Rename second section → verify updated
12. Export session → verify JSON structure
13. Click Load New Video → modal appears
14. Click Don't Save → returns to InitialScreen

This test validates that all pieces are wired together correctly.

Run ALL tests across the entire project. Fix any failures. Verify the build
succeeds with no TypeScript errors.
```

---

## Prompt Dependency Graph

```
Prompt 1  (scaffold)
    └── Prompt 2  (types + utils)
         └── Prompt 3  (reducer + context)
              └── Prompt 4  (InitialScreen + ErrorToast)
                   └── Prompt 5  (PlayerAdapter + YouTube)
                        └── Prompt 6  (Local video)
                             └── Prompt 7  (App layout + TopToolbar)
                                  └── Prompt 8  (Timeline)
                                       └── Prompt 9  (PlayerControls)
                                            └── Prompt 10 (Section creation)
                                                 └── Prompt 11 (Sidebar)
                                                      └── Prompt 12 (Navigation + markers)
                                                           ├── Prompt 13 (Speed + mirror)
                                                           └── Prompt 14 (Auto-loop + countdown)
                                                                └── Prompt 15 (Rename + delete)
                                                                     └── Prompt 16 (Creation mode)
                                                                          └── Prompt 17 (Boundary drag)
                                                                               └── Prompt 18 (JSON export)
                                                                                    └── Prompt 19 (JSON import)
                                                                                         └── Prompt 20 (Load modal)
                                                                                              └── Prompt 21 (Keyboard shortcuts)
                                                                                                   └── Prompt 22 (Auto-hide)
                                                                                                        └── Prompt 23 (Fullscreen)
                                                                                                             └── Prompt 24 (Polish + integration)
```

---

*Generated: February 7, 2026 | Based on: loopflow-spec.md + DEVELOPER-SPEC.md*
