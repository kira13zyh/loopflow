# LoopFlow - Developer Specification

> **Dance Practice Video Looper** - A single-page web application for dancers to loop, mirror, and bookmark sections of choreography videos.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack & Architecture](#2-technology-stack--architecture)
3. [Application State & Data Models](#3-application-state--data-models)
4. [Component Architecture](#4-component-architecture)
5. [Feature Specifications](#5-feature-specifications)
6. [Error Handling Strategy](#6-error-handling-strategy)
7. [Keyboard Shortcuts](#7-keyboard-shortcuts)
8. [JSON Export/Import Schema](#8-json-exportimport-schema)
9. [UI/UX Specifications](#9-uiux-specifications)
10. [Testing Plan](#10-testing-plan)
11. [Implementation Priority](#11-implementation-priority)
12. [Out of Scope](#12-out-of-scope)

---

## 1. Project Overview

**Product:** LoopFlow
**Purpose:** Enable dancers to practice choreography by looping specific video sections with mirroring, speed control, and section bookmarking.

**Core Workflow:**
1. User loads a YouTube URL, local video file, or imports a saved JSON session
2. User creates bookmarked sections by setting start/end points on the timeline
3. User practices each section with looping, adjustable speed, and optional mirroring
4. User navigates between sections via sidebar or keyboard
5. User optionally exports the session as JSON for later use

**Constraints:**
- No backend server - entirely client-side
- No persistent storage - session lives only in browser memory
- No user authentication
- Single video per session

---

## 2. Technology Stack & Architecture

### Recommended Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | **React 18+** with TypeScript | Component model fits the UI; TypeScript ensures type safety for complex state |
| Build Tool | **Vite** | Fast dev server, simple config, excellent TS support |
| Styling | **Tailwind CSS** | Rapid UI development, utility-first, responsive design built-in |
| YouTube Player | **YouTube IFrame Player API** | Official API with playback control, speed, seek, event hooks |
| Local Video | **HTML5 `<video>` element** | Native browser support, full programmatic control |
| State Management | **React Context + useReducer** | Sufficient for single-page app with moderate state complexity; no external library needed |
| Testing | **Vitest + React Testing Library + Playwright** | Unit/component tests (Vitest + RTL), E2E tests (Playwright) |
| Linting | **ESLint + Prettier** | Code quality and consistent formatting |

### Project Structure

```
loopflow/
├── public/
│   └── index.html
├── src/
│   ├── main.tsx                  # Entry point
│   ├── App.tsx                   # Root component, layout orchestration
│   ├── components/
│   │   ├── InitialScreen.tsx     # Video input / import screen
│   │   ├── TopToolbar.tsx        # App title, video title, save/load buttons
│   │   ├── VideoPlayer/
│   │   │   ├── VideoPlayer.tsx       # Unified player wrapper
│   │   │   ├── YouTubePlayer.tsx     # YouTube IFrame API integration
│   │   │   ├── LocalPlayer.tsx       # HTML5 <video> integration
│   │   │   ├── PlayerControls.tsx    # Play/pause, speed, mirror, volume, fullscreen
│   │   │   ├── Timeline.tsx          # Scrubber + section markers
│   │   │   └── CountdownOverlay.tsx  # "3, 2, 1" loop countdown
│   │   ├── Sections/
│   │   │   ├── SectionsSidebar.tsx   # Right sidebar with section list
│   │   │   ├── SectionItem.tsx       # Individual section entry
│   │   │   └── SectionCreator.tsx    # Section creation mode logic/UI
│   │   ├── FullscreenOverlay.tsx     # Section name overlay in fullscreen
│   │   └── Modals/
│   │       ├── LoadNewVideoModal.tsx # "Save current session?" prompt
│   │       └── ErrorToast.tsx        # Transient error messages
│   ├── context/
│   │   └── SessionContext.tsx    # Global session state (useReducer)
│   ├── hooks/
│   │   ├── useYouTubePlayer.ts  # YouTube API lifecycle
│   │   ├── useLocalPlayer.ts    # HTML5 video lifecycle
│   │   ├── useAutoLoop.ts       # Auto-loop + countdown logic
│   │   ├── useKeyboardShortcuts.ts # Global keyboard listener
│   │   ├── useAutoHide.ts       # Mouse inactivity timer for controls
│   │   └── useFullscreen.ts     # Fullscreen API wrapper
│   ├── utils/
│   │   ├── youtube.ts           # URL parsing, video ID extraction
│   │   ├── time.ts              # Timestamp formatting (seconds <-> "M:SS")
│   │   ├── colors.ts            # Section color assignment
│   │   ├── session.ts           # JSON export/import serialization
│   │   └── validators.ts        # Input validation (URL, file size, sections)
│   └── types/
│       └── index.ts             # All TypeScript interfaces/types
├── tests/
│   ├── unit/                    # Vitest unit tests
│   ├── component/               # React Testing Library component tests
│   └── e2e/                     # Playwright E2E tests
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── playwright.config.ts
```

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         App.tsx                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │               SessionContext (useReducer)                 │   │
│  │  Holds: video source, sections[], playback settings,     │   │
│  │         UI mode, creation mode state                      │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│         ┌────────────────────┼─────────────────────┐            │
│         ▼                    ▼                     ▼            │
│  ┌─────────────┐   ┌──────────────────┐   ┌──────────────┐    │
│  │ TopToolbar   │   │  VideoPlayer     │   │ Sections     │    │
│  │ - title      │   │  ┌────────────┐  │   │ Sidebar      │    │
│  │ - save/load  │   │  │ YouTube OR │  │   │ - list       │    │
│  └─────────────┘   │  │ Local      │  │   │ - add button │    │
│                     │  └────────────┘  │   │ - navigation │    │
│                     │  ┌────────────┐  │   └──────────────┘    │
│                     │  │ Timeline   │  │                        │
│                     │  │ + markers  │  │                        │
│                     │  └────────────┘  │                        │
│                     │  ┌────────────┐  │                        │
│                     │  │ Controls   │  │                        │
│                     │  └────────────┘  │                        │
│                     └──────────────────┘                        │
└─────────────────────────────────────────────────────────────────┘
```

### Player Abstraction Layer

YouTube and local video have different APIs. Create a unified interface:

```typescript
interface PlayerAdapter {
  play(): void;
  pause(): void;
  seekTo(seconds: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  setPlaybackRate(rate: number): void;
  getVideoTitle(): Promise<string>;
  on(event: PlayerEvent, callback: () => void): void;
  off(event: PlayerEvent, callback: () => void): void;
  destroy(): void;
}

type PlayerEvent = 'ready' | 'playing' | 'paused' | 'ended' | 'error' | 'timeupdate';
```

Both `YouTubePlayer` and `LocalPlayer` implement this interface. The rest of the app interacts only with `PlayerAdapter`, never directly with the YouTube API or `<video>` element.

---

## 3. Application State & Data Models

### TypeScript Types

```typescript
// --- Core Types ---

type VideoSource =
  | { type: 'youtube'; url: string; videoId: string }
  | { type: 'local'; file: File; objectUrl: string };

interface Section {
  id: string;              // UUID
  name: string;            // Custom name or default timestamp label
  startTime: number;       // Seconds (integer, 1s precision)
  endTime: number;         // Seconds (integer, 1s precision)
  color: string;           // Hex color, e.g. "#FF6B6B"
}

interface PlaybackSettings {
  speed: PlaybackSpeed;
  isMirrored: boolean;
  isAutoLoopEnabled: boolean;
  pauseDuration: number;   // 3-30 seconds, integer
}

type PlaybackSpeed = 0.25 | 0.5 | 0.75 | 1 | 1.25 | 1.5 | 1.75 | 2;

// --- Session State ---

interface SessionState {
  // Video
  video: VideoSource | null;
  videoTitle: string;
  videoDuration: number;         // Total duration in seconds

  // Sections
  sections: Section[];           // Sorted by startTime
  activeSectionId: string | null;

  // Playback
  playback: PlaybackSettings;
  isPlaying: boolean;
  currentTime: number;
  volume: number;                // 0-100

  // UI Mode
  isFullscreen: boolean;
  creationMode: CreationMode;
  controlsVisible: boolean;
}

type CreationMode =
  | { active: false }
  | { active: true; startTime: null }                // Awaiting start point
  | { active: true; startTime: number };              // Awaiting end point

// --- Reducer Actions ---

type SessionAction =
  | { type: 'LOAD_YOUTUBE_VIDEO'; url: string; videoId: string; title: string; duration: number }
  | { type: 'LOAD_LOCAL_VIDEO'; file: File; objectUrl: string; title: string; duration: number }
  | { type: 'UNLOAD_VIDEO' }
  | { type: 'ADD_SECTION'; section: Section }
  | { type: 'UPDATE_SECTION'; id: string; changes: Partial<Pick<Section, 'name' | 'startTime' | 'endTime'>> }
  | { type: 'DELETE_SECTION'; id: string }
  | { type: 'SET_ACTIVE_SECTION'; id: string | null }
  | { type: 'NAVIGATE_SECTION'; direction: 'next' | 'previous' }
  | { type: 'SET_SPEED'; speed: PlaybackSpeed }
  | { type: 'TOGGLE_MIRROR' }
  | { type: 'TOGGLE_AUTO_LOOP' }
  | { type: 'SET_PAUSE_DURATION'; duration: number }
  | { type: 'SET_PLAYING'; isPlaying: boolean }
  | { type: 'SET_CURRENT_TIME'; time: number }
  | { type: 'SET_VOLUME'; volume: number }
  | { type: 'TOGGLE_FULLSCREEN' }
  | { type: 'ENTER_CREATION_MODE' }
  | { type: 'SET_CREATION_START'; time: number }
  | { type: 'CANCEL_CREATION_MODE' }
  | { type: 'SET_CONTROLS_VISIBLE'; visible: boolean }
  | { type: 'IMPORT_SESSION'; data: ExportedSession }
  ;
```

### Section Color Assignment

Maintain a palette of distinct, visually distinguishable colors:

```typescript
const SECTION_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#85C1E9', '#F0B27A', '#82E0AA',
  '#F1948A', '#AED6F1', '#D5A6BD', '#A3E4D7',
];

function assignColor(usedColors: string[]): string {
  // Return first unused color from palette
  // If all used, generate random HSL with good saturation/lightness
  const available = SECTION_COLORS.filter(c => !usedColors.includes(c));
  if (available.length > 0) return available[0];
  return `hsl(${Math.random() * 360}, 70%, 60%)`;
}
```

When a section is deleted, its color becomes available for reuse.

---

## 4. Component Architecture

### 4.1 InitialScreen

**Responsibility:** First screen users see. Three input options.

**Behavior:**
- Text input for YouTube URL with "Load" button
- "Upload Video" button triggering hidden `<input type="file" accept="video/*">`
- "Import Session" button triggering hidden `<input type="file" accept=".json">`
- On valid YouTube URL: extract video ID, load YouTube player
- On valid file (<= 500MB): create object URL, load local player
- On valid JSON: parse, validate schema, load YouTube video + restore settings

### 4.2 VideoPlayer (Unified Wrapper)

**Responsibility:** Renders either `YouTubePlayer` or `LocalPlayer` based on source type. Provides the `PlayerAdapter` interface to child components.

**YouTube Player specifics:**
- Load the YouTube IFrame API script dynamically (`https://www.youtube.com/iframe_api`)
- Create player instance with `enablejsapi=1`
- Handle `onReady`, `onStateChange`, `onError` events
- Poll `getCurrentTime()` via `requestAnimationFrame` (YouTube API has no `timeupdate` event)

**Local Player specifics:**
- Render `<video>` element with `src` set to the object URL
- Listen to native events: `loadedmetadata`, `timeupdate`, `play`, `pause`, `ended`
- Revoke object URL on unmount to prevent memory leaks

**Mirror implementation:**
- Apply CSS transform: `transform: scaleX(-1)` on the video container
- Works identically for both YouTube iframe and `<video>` element

### 4.3 Timeline

**Responsibility:** Video scrubber with section markers.

**Rendering:**
- Base track: full-width horizontal bar
- Progress indicator: filled portion based on `currentTime / duration`
- Section markers: colored rectangles positioned via `(startTime / duration) * 100%` width/offset
- Overlapping sections: stack vertically (multiple rows of colored bars)
- Active section: brighter opacity or border highlight

**Interactions:**
- Click on timeline: seek video to that time
- In creation mode: click sets start or end point (depending on `creationMode` state)
- Drag section boundaries: update section start/end in real-time

**Section boundary dragging:**
- Each section renders two drag handles (left = start, right = end) at boundary positions
- On drag: update section temporarily, preview video at dragged timestamp
- On drag end: commit the change via `UPDATE_SECTION` action
- Constraint: end time must remain > start time
- Show tooltip with timestamp near cursor during drag

### 4.4 PlayerControls

**Responsibility:** Play/pause, speed, mirror, auto-loop, volume, fullscreen.

**Layout (left to right):**
```
[Play/Pause] [Time Display] [Speed Selector] [Mirror] [Auto-Loop] [Pause Duration] [Volume] [Fullscreen]
```

**Speed selector:** Row of buttons for each preset speed. Active speed highlighted.

**Auto-hide behavior:**
- Start a timeout (e.g. 3 seconds) on every `mousemove` event
- When timeout fires: set `controlsVisible = false`
- On mouse move: set `controlsVisible = true`, restart timeout
- Controls container: `opacity` + `pointer-events` transition

### 4.5 CountdownOverlay

**Responsibility:** Display "3, 2, 1" countdown before each loop restart.

**Behavior:**
1. When auto-loop reaches end of section, video pauses
2. Countdown uses the last 3 seconds of `pauseDuration`
   - If `pauseDuration` = 3: countdown starts immediately (3, 2, 1)
   - If `pauseDuration` = 5: 2 seconds of still pause, then 3, 2, 1
   - If `pauseDuration` = 10: 7 seconds of still pause, then 3, 2, 1
3. Each number displayed large, centered over video
4. Fade in/out animation per number (CSS transitions or keyframes)
5. After "1" fades out, video seeks to section start and plays

### 4.6 SectionsSidebar

**Responsibility:** List all sections, section navigation, add new section.

**Rendering:**
- "Add New Section" button at top
- List of `SectionItem` components, sorted by `startTime`
- Active section has distinct highlight (background color or left border in section color)
- Sidebar width is resizable (CSS `resize: horizontal` or drag handle)

**SectionItem:**
- Color indicator (small circle or bar in section color)
- Section name (editable inline on double-click or edit icon)
- Delete button (X icon, no confirmation prompt)
- Click: sets active section, seeks video to `startTime`, starts playing, disables auto-loop

### 4.7 FullscreenOverlay

**Responsibility:** Minimal overlay in fullscreen mode.

**Rendering:**
- Top-right corner: current section name/timestamp
- Same auto-hide behavior as controls
- Semi-transparent background for readability

---

## 5. Feature Specifications

### 5.1 Video Loading

#### YouTube URL Parsing

```typescript
function extractYouTubeVideoId(url: string): string | null {
  // Handle formats:
  // https://www.youtube.com/watch?v=VIDEO_ID
  // https://youtu.be/VIDEO_ID
  // https://www.youtube.com/watch?v=VIDEO_ID&t=120
  // https://www.youtube.com/embed/VIDEO_ID
  // https://m.youtube.com/watch?v=VIDEO_ID
  const patterns = [
    /(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}
```

#### Local File Validation

```typescript
const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

function validateLocalFile(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File too big' };
  }
  if (!file.type.startsWith('video/')) {
    return { valid: false, error: 'Unsupported file type' };
  }
  return { valid: true };
}
```

### 5.2 Section Creation

#### Method 1: Direct Timeline Click

1. User clicks "Add New Section" or timeline enters creation mode
2. State: `creationMode = { active: true, startTime: null }`
3. UI shows: "Click to set start point"
4. User clicks timeline -> `startTime` set, state updates: `{ active: true, startTime: 30 }`
5. Video continues playing
6. UI shows: "Click to set end point"
7. User clicks timeline -> if clickedTime > startTime, section is created
8. New section added, creation mode exits, video pauses

#### Method 2: Add Section Button (same flow, triggered from sidebar button)

#### Section Validation During Creation

```typescript
function validateEndPoint(startTime: number, endTime: number): boolean {
  return endTime > startTime;
}
// Invalid click is silently ignored (no error message, no visual toast)
```

### 5.3 Auto-Loop Logic

```
useAutoLoop hook pseudocode:

On every timeupdate:
  if autoLoop is OFF → do nothing
  if no active section → do nothing
  if currentTime >= activeSection.endTime:
    1. Pause video
    2. Calculate wait = pauseDuration - 3 (minimum 0)
    3. Wait `wait` seconds (setTimeout)
    4. Start countdown: show "3", wait 1s, show "2", wait 1s, show "1", wait 1s
    5. Hide countdown
    6. Seek to activeSection.startTime
    7. Play video
```

**Edge cases:**
- User disables auto-loop during countdown: cancel all timers, hide countdown, stay paused
- User switches section via arrow keys during countdown: cancel timers, restart on new section
- User clicks a different section in sidebar: auto-loop disables entirely

### 5.4 Section Navigation

```typescript
function navigateSection(sections: Section[], currentId: string | null, direction: 'next' | 'previous'): string | null {
  if (sections.length === 0) return null;
  if (currentId === null) return sections[0].id;

  const currentIndex = sections.findIndex(s => s.id === currentId);
  if (direction === 'next') {
    return sections[(currentIndex + 1) % sections.length].id;
  } else {
    return sections[(currentIndex - 1 + sections.length) % sections.length].id;
  }
}
```

- Arrow key navigation: wraps around (last -> first, first -> last)
- Arrow key navigation: auto-loop stays enabled on the new section
- Sidebar click: auto-loop is disabled, video starts playing from section start

### 5.5 Mirror

- CSS only: `transform: scaleX(-1)` on the video container div
- Toggle via button click or `M` key
- When active: mirror button has a lit/highlighted visual state
- Setting is global (applies to entire session, not per-section)

### 5.6 Fullscreen

- Use the Fullscreen API: `element.requestFullscreen()` / `document.exitFullscreen()`
- Fullscreen the main app container (not just the video) so custom controls render
- Hides sidebar
- Shows `FullscreenOverlay` with current section name
- All keyboard shortcuts remain active
- Controls auto-hide behavior unchanged

---

## 6. Error Handling Strategy

### Error Categories and Responses

| Scenario | Detection | User Message | Behavior |
|----------|-----------|-------------|----------|
| Invalid YouTube URL | `extractYouTubeVideoId()` returns null | "Please enter a valid YouTube URL" | Keep input screen, focus input |
| YouTube embed blocked | YouTube API `onError` event (error code 101 or 150) | "YouTube doesn't allow this, try another video" | Return to input screen |
| YouTube video unavailable | YouTube API `onError` event (error code 100) | "Video not found" | Return to input screen |
| Local file too large | `file.size > MAX_FILE_SIZE` | "File too big" | Keep input screen |
| Local file not video | `!file.type.startsWith('video/')` | "Unsupported file type" | Keep input screen |
| Local file decode error | `<video>` `error` event | "Cannot play this video file" | Return to input screen |
| Invalid JSON import | JSON parse fails or schema mismatch | "Invalid session file" | Keep input screen |
| JSON video can't load | YouTube API error after import | "Could not load the saved video" | Return to input screen |
| Invalid section end point | endTime <= startTime | No message | Silently ignore the click |
| Fullscreen API denied | `requestFullscreen()` promise rejects | No message | Silently fail, button has no effect |

### Error Display

- Use a toast/snackbar component at bottom-center of screen
- Auto-dismiss after 4 seconds
- No stacking; new error replaces current one
- Minimal styling: dark background, white text, no close button

### Defensive Practices

- Always validate JSON imports against expected schema before applying
- Clamp `pauseDuration` to 3-30 range when importing
- Clamp `speed` to valid presets when importing
- Strip invalid sections (negative times, end before start) when importing
- Revoke object URLs on video unload to prevent memory leaks
- Remove YouTube API script on unmount if no longer needed

---

## 7. Keyboard Shortcuts

| Key | Action | Context |
|-----|--------|---------|
| `Space` | Toggle play/pause | Always (when not typing in input) |
| `ArrowLeft` | Previous section | Always |
| `ArrowRight` | Next section | Always |
| `M` | Toggle mirror | Always (when not typing in input) |
| `Escape` | Cancel section creation mode | Only in creation mode |

**Implementation:**

```typescript
function useKeyboardShortcuts(dispatch: Dispatch<SessionAction>, state: SessionState) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Ignore shortcuts when user is typing in an input/textarea
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      switch (e.code) {
        case 'Space':
          e.preventDefault(); // Prevent page scroll
          dispatch({ type: 'SET_PLAYING', isPlaying: !state.isPlaying });
          break;
        case 'ArrowLeft':
          e.preventDefault();
          dispatch({ type: 'NAVIGATE_SECTION', direction: 'previous' });
          break;
        case 'ArrowRight':
          e.preventDefault();
          dispatch({ type: 'NAVIGATE_SECTION', direction: 'next' });
          break;
        case 'KeyM':
          dispatch({ type: 'TOGGLE_MIRROR' });
          break;
        case 'Escape':
          if (state.creationMode.active) {
            dispatch({ type: 'CANCEL_CREATION_MODE' });
          }
          break;
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, state.isPlaying, state.creationMode]);
}
```

- All shortcuts work in fullscreen mode (events bubble through fullscreen element)
- `e.preventDefault()` on Space to prevent page scroll, on arrows to prevent timeline scrub conflicts

---

## 8. JSON Export/Import Schema

### Export Schema (v1)

```json
{
  "version": 1,
  "appName": "LoopFlow",
  "exportedAt": "2026-02-07T12:00:00.000Z",
  "video": {
    "type": "youtube",
    "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "videoId": "dQw4w9WgXcQ",
    "title": "Video Title"
  },
  "sections": [
    {
      "id": "uuid-1",
      "name": "Intro",
      "startTime": 30,
      "endTime": 105,
      "color": "#FF6B6B"
    },
    {
      "id": "uuid-2",
      "name": "1:50 - 2:30",
      "startTime": 110,
      "endTime": 150,
      "color": "#4ECDC4"
    }
  ],
  "settings": {
    "speed": 0.75,
    "isMirrored": true,
    "isAutoLoopEnabled": false,
    "pauseDuration": 5
  }
}
```

### File Naming Convention

```typescript
function getExportFilename(videoTitle: string): string {
  const sanitized = videoTitle
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase()
    .slice(0, 50);
  const date = new Date().toISOString().split('T')[0]; // "2026-02-07"
  return `dance-practice-${sanitized}-${date}.json`;
}
```

### Import Validation

```typescript
interface ExportedSession {
  version: number;
  appName: string;
  exportedAt: string;
  video: { type: 'youtube'; url: string; videoId: string; title: string };
  sections: Array<{ id: string; name: string; startTime: number; endTime: number; color: string }>;
  settings: { speed: number; isMirrored: boolean; isAutoLoopEnabled: boolean; pauseDuration: number };
}

function validateImport(data: unknown): { valid: boolean; session?: ExportedSession; error?: string } {
  if (typeof data !== 'object' || data === null) return { valid: false, error: 'Invalid session file' };
  const obj = data as Record<string, unknown>;

  // Required fields
  if (obj.version !== 1) return { valid: false, error: 'Invalid session file' };
  if (obj.appName !== 'LoopFlow') return { valid: false, error: 'Invalid session file' };
  if (!obj.video || (obj.video as any).type !== 'youtube') return { valid: false, error: 'Invalid session file' };

  // Validate and clamp settings
  const settings = obj.settings as any;
  const validSpeeds: PlaybackSpeed[] = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  if (!validSpeeds.includes(settings?.speed)) settings.speed = 1;
  settings.pauseDuration = Math.max(3, Math.min(30, Math.round(settings?.pauseDuration ?? 3)));

  // Validate sections: filter out invalid ones
  const sections = (obj.sections as any[])?.filter(s =>
    typeof s.startTime === 'number' &&
    typeof s.endTime === 'number' &&
    s.endTime > s.startTime &&
    s.startTime >= 0
  ) ?? [];

  return { valid: true, session: { ...obj, sections, settings } as ExportedSession };
}
```

### Export Restriction

- Export is **only available for YouTube videos** (not local files)
- If current video is local, the "Save Session" button is disabled/hidden with tooltip: "Save is only available for YouTube videos"

---

## 9. UI/UX Specifications

### Layout Dimensions

```
┌─────────────────────────────────────────────────────┐
│ TopToolbar (height: 48px, fixed)                    │
├────────────────────────────────────┬────────────────┤
│                                    │ Sections       │
│         Video Player               │ Sidebar        │
│         (flex: 1)                  │ (width: 300px  │
│                                    │  resizable     │
│                                    │  min: 200px    │
│                                    │  max: 500px)   │
│  ┌──────────────────────────────┐  │                │
│  │ Controls (auto-hide overlay) │  │                │
│  │ Timeline (height: 40px)      │  │                │
│  └──────────────────────────────┘  │                │
├────────────────────────────────────┴────────────────┤
```

### Design Tokens

```css
/* Colors */
--bg-primary: #0f0f0f;          /* Main background (dark) */
--bg-secondary: #1a1a2e;        /* Sidebar background */
--bg-controls: rgba(0,0,0,0.7); /* Controls overlay */
--text-primary: #ffffff;
--text-secondary: #a0a0a0;
--accent: #4ECDC4;               /* Active states, buttons */
--accent-lit: #7EEEE6;           /* "Lit up" state for mirror/auto-loop */
--timeline-bg: #333333;
--timeline-progress: #ffffff;

/* Typography */
--font-family: 'Inter', system-ui, sans-serif;
--font-size-sm: 12px;
--font-size-base: 14px;
--font-size-lg: 16px;
--font-size-countdown: 96px;     /* Countdown overlay numbers */

/* Spacing */
--spacing-xs: 4px;
--spacing-sm: 8px;
--spacing-md: 16px;
--spacing-lg: 24px;

/* Transitions */
--transition-controls: opacity 0.3s ease;
--transition-countdown: opacity 0.5s ease;
```

### Auto-Hide Controls Timing

- Inactivity timeout: **3 seconds**
- Fade transition: **300ms**
- Applies to: PlayerControls, Timeline, FullscreenOverlay
- Does NOT apply to: SectionsSidebar (always visible outside fullscreen)

### Responsive Behavior

- **Desktop (>= 1024px):** Full layout with sidebar
- **Tablet (768px - 1023px):** Sidebar collapsible, defaults to collapsed
- **Mobile (< 768px):** Not a priority; basic layout stacking video above sidebar

---

## 10. Testing Plan

### 10.1 Unit Tests (Vitest)

**`utils/youtube.ts`:**
- `extractYouTubeVideoId`: all URL formats (watch, short, embed, mobile, with params)
- `extractYouTubeVideoId`: invalid URLs return null
- `extractYouTubeVideoId`: edge cases (empty string, non-YouTube URLs)

**`utils/time.ts`:**
- Seconds to display format: `0 -> "0:00"`, `90 -> "1:30"`, `3661 -> "1:01:01"`
- Display format to seconds (reverse)

**`utils/colors.ts`:**
- Returns first unused color from palette
- Handles all colors used (generates random)
- Freed colors become available again

**`utils/session.ts`:**
- Export produces valid JSON matching schema
- Import validates required fields
- Import clamps out-of-range settings
- Import rejects invalid JSON
- Import filters invalid sections
- Filename generation sanitizes special characters

**`utils/validators.ts`:**
- File size validation
- File type validation
- Section boundary validation

**State reducer:**
- Each action type produces correct state transition
- `ADD_SECTION` sorts by startTime
- `DELETE_SECTION` removes correct section
- `NAVIGATE_SECTION` wraps around correctly
- `IMPORT_SESSION` restores all settings
- `TOGGLE_AUTO_LOOP` when enabled: does not change active section
- `SET_ACTIVE_SECTION` from sidebar click: disables auto-loop

**`useAutoLoop` hook:**
- Triggers pause at section end
- Calculates correct wait time before countdown
- Countdown sequence fires in order (3, 2, 1)
- Cancels on auto-loop disable
- Cancels and restarts on section navigation via arrow keys

### 10.2 Component Tests (React Testing Library)

**InitialScreen:**
- Renders three input options
- YouTube URL submission calls handler with extracted video ID
- File upload triggers handler with file
- Shows error for invalid YouTube URL
- Shows error for oversized file
- JSON import triggers handler with parsed data

**PlayerControls:**
- Play/pause button toggles state
- Speed buttons set correct speed, highlight active
- Mirror button toggles, shows lit state when active
- Auto-loop button toggles, shows lit state when active
- Pause duration input clamps to 3-30 range
- Volume slider updates state

**Timeline:**
- Renders section markers at correct positions
- Click in creation mode sets start/end points
- Active section is visually highlighted
- Overlapping sections render as stacked bars

**SectionsSidebar:**
- Renders all sections sorted by startTime
- Click on section dispatches SET_ACTIVE_SECTION
- Delete button dispatches DELETE_SECTION
- Double-click name enables editing
- "Add New Section" enters creation mode

**CountdownOverlay:**
- Displays numbers in sequence: 3, 2, 1
- Each number has fade animation class
- Hidden when countdown is not active

**LoadNewVideoModal:**
- Three buttons: Save, Don't Save, Cancel
- Save triggers export then navigates to input screen
- Don't Save navigates to input screen
- Cancel closes modal

### 10.3 Integration Tests (Vitest + RTL)

**Full section creation flow:**
1. Load mock video -> enter creation mode -> click timeline twice -> section appears in sidebar

**Section navigation flow:**
1. Create 3 sections -> click next -> active moves to next -> wraps from last to first

**Auto-loop flow:**
1. Enable auto-loop -> simulate time reaching section end -> countdown appears -> video restarts at section start

**Export/import round-trip:**
1. Load video -> create sections -> adjust settings -> export -> reload -> import -> verify all data restored

### 10.4 End-to-End Tests (Playwright)

**Test Suite 1: Video Loading**
- Load YouTube video by URL, verify player renders
- Upload local video file, verify player renders
- Enter invalid YouTube URL, verify error message
- Upload oversized file (mock), verify error message

**Test Suite 2: Section Management**
- Create section via timeline clicks
- Create section via "Add New Section" button
- Edit section name inline
- Delete section
- Navigate sections with arrow keys (verify wrap-around)
- Drag section boundaries on timeline

**Test Suite 3: Playback Controls**
- Play/pause via button and spacebar
- Change speed, verify video speed changes
- Toggle mirror, verify CSS transform applied
- Toggle auto-loop, verify loop behavior at section end
- Adjust volume

**Test Suite 4: Keyboard Shortcuts**
- Space toggles play/pause
- Arrow keys navigate sections
- M toggles mirror
- Escape cancels creation mode
- Shortcuts work in fullscreen

**Test Suite 5: Session Management**
- Export session, verify JSON file downloaded
- Import session, verify video loads with correct settings
- "Load New Video" shows confirmation modal
- Save -> load new -> verify clean state
- Don't Save -> load new -> verify clean state
- Cancel -> verify session unchanged

**Test Suite 6: Fullscreen**
- Enter fullscreen, verify sidebar hidden
- Verify section overlay appears in top-right
- Verify controls auto-hide after inactivity
- Verify keyboard shortcuts work
- Exit fullscreen, verify sidebar returns

**Test Suite 7: Edge Cases**
- Create section with startTime = 0
- Create section at very end of video
- Create many sections (20+), verify no lag
- Rapid section switching via arrow keys
- Toggle auto-loop on/off rapidly
- Import JSON with missing optional fields

### 10.5 Performance Testing

- Load video with 50+ sections: UI should remain responsive
- Rapid timeline scrubbing: no dropped frames or lag
- Section boundary drag: real-time preview should be smooth
- Memory: no leaks after loading/unloading multiple videos in sequence

---

## 11. Implementation Priority

Implement in this order. Each phase should be independently testable.

### Phase 1: Core Video Playback
- [ ] Project scaffolding (Vite + React + TypeScript + Tailwind)
- [ ] `InitialScreen` with YouTube URL input
- [ ] YouTube IFrame API integration (`YouTubePlayer`)
- [ ] `PlayerAdapter` interface
- [ ] Basic play/pause, seek, time display
- [ ] Local video file upload (`LocalPlayer`)

### Phase 2: Section System
- [ ] `SessionContext` with reducer
- [ ] Section data model and creation via timeline clicks
- [ ] `SectionsSidebar` with list rendering
- [ ] Section navigation (click + arrow keys)
- [ ] Active section highlighting on timeline and sidebar

### Phase 3: Playback Features
- [ ] Speed control (preset buttons)
- [ ] Mirror toggle (CSS transform + button)
- [ ] Volume control
- [ ] Auto-loop logic (`useAutoLoop`)
- [ ] Countdown overlay

### Phase 4: Section Editing
- [ ] Inline section name editing
- [ ] Section deletion
- [ ] "Add New Section" button + creation mode UI
- [ ] Section boundary dragging on timeline

### Phase 5: Session Management
- [ ] JSON export (YouTube only)
- [ ] JSON import with validation
- [ ] "Load New Video" with save prompt modal
- [ ] Export filename generation

### Phase 6: Fullscreen & Polish
- [ ] Fullscreen mode
- [ ] Controls auto-hide (`useAutoHide`)
- [ ] Fullscreen section overlay
- [ ] Keyboard shortcuts (`useKeyboardShortcuts`)
- [ ] Responsive layout adjustments
- [ ] Visual polish: animations, transitions, hover states

---

## 12. Out of Scope

The following are explicitly **not included** in this version:

- Lyrics syncing/display
- Audio countdown
- Vertical video mirroring
- Multi-video support in single session
- Persistent storage / user accounts
- Mobile app (web only)
- Section-specific settings (speed, mirror per section)
- Social features / sharing
- Video editing / trimming / exporting
- Automatic section detection / beat detection
- Export session for local video files
- Keyboard shortcuts for speed or pause duration
- Advanced accessibility beyond basic keyboard shortcuts
- Maximum section limit (unlimited allowed)
- Prevention of overlapping sections (overlapping is allowed)

---

*Document Version: 1.0 | Created: February 7, 2026 | Source: loopflow-spec.md*
