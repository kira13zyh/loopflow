# LoopFlow - Dance Practice Video Looper
## Product Specification Document

---

## 1. Overview

**Product Name:** LoopFlow

**Description:** A single-page web application that allows dancers to practice choreography by looping specific sections of videos with mirroring, speed control, and section bookmarking capabilities.

**Target User:** Dancers practicing choreography from YouTube videos or local video files

**Key Features:**
- Loop specific sections of videos with customizable pause between loops
- Mirror video horizontally for easier following
- Adjustable playback speed
- Bookmark and name multiple sections per video
- Export/import practice sessions
- Keyboard shortcuts for hands-free control
- Fullscreen practice mode

---

## 2. Core User Workflow

### Typical Practice Session:
1. User opens LoopFlow
2. Pastes YouTube URL or uploads local video file (or imports saved JSON session)
3. Watches video to identify sections to practice
4. Creates bookmarked sections by setting start/end points
5. Practices each section with looping, adjusting speed/mirror as needed
6. Navigates between sections during practice
7. Optionally saves session as JSON for later use

---

## 3. Functional Requirements

### 3.1 Video Input

**Supported Sources:**
- YouTube videos (any URL format: regular watch links, shortened youtu.be links, URLs with timestamps)
- Local video files (any standard browser-supported format: MP4, MOV, WebM, etc.)
- Maximum local file size: 500MB

**Initial Screen:**
- Simple input interface with three options:
  - Text input for YouTube URL
  - File upload button for local videos
  - Import button for saved JSON files
- Minimal instructions indicating what each input accepts
- No default video loaded

**YouTube Embed Restrictions:**
- If a YouTube video cannot be embedded, display error message: "YouTube doesn't allow this, try another video"

**File Size Limit:**
- If local video exceeds 500MB, display error message: "File too big"

### 3.2 Section Management

**Creating Sections:**

Method 1 - Direct Timeline Interaction:
- User scrubs through timeline and clicks to set start point
- Video continues playing after start point is set
- User clicks again to set end point
- Section is added to sections list in paused state
- Section timestamp precision: 1 second

Method 2 - Add Section Button:
- User clicks "Add New Section" button in sidebar
- Enters "section creation mode"
- Timeline becomes highlighted
- Message displays: "Click to set start point"
- After start point set, message updates to: "Click to set end point"
- Section added to list after end point set
- User can press Escape key to cancel and clear any partially set points

**Section Validation:**
- End point cannot be before start point
- If user attempts to set invalid end point, prevent the action with brief visual indication
- No error message, just prevent the invalid click

**Section Properties:**
- Default name: timestamp display (e.g., "0:30 - 1:45")
- User can provide custom name
- Each section gets automatically assigned a random distinct color
- Sections ordered by timestamp (earliest to latest)
- Unlimited number of sections allowed per video

**Editing Sections:**
- Click on section in list to select it
- Drag start/end boundary markers on timeline to adjust
- Both boundaries can be dragged independently
- Video preview updates in real-time while dragging
- Adjusted timestamps displayed in tooltip/near cursor during drag

**Deleting Sections:**
- Individual sections can be deleted
- No confirmation required
- Deleted section's color is freed up for reuse

**Section Navigation:**
- Click section in sidebar to jump to it (video starts playing immediately)
- Arrow keys: Next/Previous section
- When reaching last section and pressing next: loop back to first section
- When on first section and pressing previous: loop back to last section

### 3.3 Video Playback Controls

**Standard Controls:**
- Play/Pause button
- Timeline scrubber with section markers
- Current time / total duration display
- Volume control
- Fullscreen toggle

**Playback Speed:**
- Preset buttons matching YouTube's options:
  - 0.25x, 0.5x, 0.75x, 1x (Normal), 1.25x, 1.5x, 1.75x, 2x
- Speed applies globally to entire session
- Changed via mouse interaction only

**Mirror Toggle:**
- Horizontal flip only (left becomes right)
- Toggle button with visual indicator when active (button lights up)
- Applies globally to entire session
- Keyboard shortcut: M key
- Persistent visual indicator when mirror is active

**Auto-Loop Feature:**
- Toggle button with visual indicator when active (button lights up)
- When enabled: section loops automatically with configurable pause
- When toggled on: immediately jump to start of current section and begin countdown
- When user switches sections via arrow keys: auto-loop continues on new section
- When user clicks different section in sidebar: auto-loop is disabled, requires re-enablement
- Pause duration: 1-30 seconds, adjustable in 1-second increments, minimum 3 seconds
- Pause duration control: number input field
- Changed via mouse interaction only

**Loop Countdown:**
- Visual countdown: "3, 2, 1" displayed large and centered, overlaying video
- Fade in/out animation
- Countdown uses 3 seconds of configured pause time
- Countdown triggers before each loop restart (auto or manual)
- No audio countdown

**Controls Behavior:**
- Auto-hide after a few seconds of mouse inactivity
- Reappear on mouse movement
- Applies to both normal and fullscreen mode

### 3.4 Keyboard Shortcuts

**Available Shortcuts:**
- Space bar: Play/Pause
- Left arrow: Previous section
- Right arrow: Next section
- M: Toggle mirror on/off
- Escape: Cancel section creation mode (if active)

**All shortcuts work in fullscreen mode**

### 3.5 Visual Timeline & Section Indicators

**Timeline Display:**
- Standard video scrubber
- Visual markers showing all bookmarked sections
- Section markers use stacked bars with different colors if sections overlap
- Each section displayed in its assigned color
- Currently active section highlighted in both timeline and sections list

**Sections List Sidebar:**
- Lists all sections ordered by timestamp
- Each entry shows:
  - Section name (custom name or timestamps in format "0:30 - 1:45")
  - Visual color indicator matching timeline marker
  - Active section clearly marked
- Resizable width
- "Add New Section" button at top
- Click section to jump to it and start playing

### 3.6 Fullscreen Mode

**Behavior:**
- Hides sections list sidebar
- All keyboard shortcuts remain functional
- Video controls auto-hide/show on mouse movement
- Small overlay in top right corner shows current section name/timestamp
- Overlay auto-hides after a few seconds like other controls
- No additional notifications when switching sections (overlay is sufficient)

### 3.7 Session Management

**No Persistent Storage:**
- App does not remember videos or bookmarks between sessions
- All data cleared when browser/app is closed
- Single-page web app with no backend

**Export Session:**
- "Save Session" button in top toolbar
- Exports JSON file with naming convention: `dance-practice-[video-title]-[date].json`
- JSON contains:
  - YouTube video URL (if applicable)
  - All bookmarked sections (names, timestamps, colors)
  - Global settings: playback speed, mirror toggle state, pause duration, auto-loop state
- Export NOT available for local video files (only YouTube videos)

**Import Session:**
- Option to upload JSON file on initial screen
- Automatically loads YouTube video and populates all settings
- Restores sections list, playback speed, mirror state, pause duration, auto-loop state

**Load New Video:**
- "Load New Video" button in top toolbar
- Triggers modal prompt: "Save current session?" with options:
  - Save (triggers JSON download, then loads new video)
  - Don't Save (clears current session, loads new video)
  - Cancel (aborts loading new video, keeps current session)
- After saving/not saving, returns to initial input screen

**Single Video Per Session:**
- Only one video can be loaded at a time
- Must use "Load New Video" to switch videos

### 3.8 User Interface Layout

**Top Toolbar:**
- App title: "LoopFlow"
- Current video title (YouTube title or local filename)
- "Save Session" button
- "Load New Video" button

**Main Area:**
- Video player taking up most of screen
- Integrated controls (auto-hide/show)
- Timeline with section markers

**Right Sidebar:**
- Sections list
- "Add New Section" button
- Resizable width

**Fullscreen:**
- Video only
- Controls overlay (auto-hide)
- Current section overlay in top right (auto-hide)
- Sidebar hidden

**Design Style:**
- Clean, minimal video player styling
- Standard video player controls aesthetic
- No excessive decoration or branding

### 3.9 Section Creation Mode

**Visual Indicators:**
- Timeline highlighted when in section creation mode
- Message displayed: "Click to set start point"
- After start point set: "Click to set end point"
- Escape key cancels mode and clears any partially set points

---

## 4. Technical Requirements

### 4.1 Platform
- Single-page web application
- Browser-based (Chrome, Firefox, Safari, Edge)
- Responsive design (primarily desktop/tablet focused)
- No backend server required
- No user authentication

### 4.2 Video Handling
- YouTube: Use YouTube iframe API or embed
- Local files: HTML5 video element
- Support standard browser video formats
- 500MB max file size for local uploads

### 4.3 Data Storage
- No persistent database
- All data in browser memory during session
- Export/import via JSON files only
- Local storage not used

### 4.4 Performance
- Smooth video playback at all speeds
- Real-time section boundary adjustment
- Responsive UI with auto-hide controls
- Handle multiple sections without lag

---

## 5. User Experience Details

### 5.1 Error Handling
- YouTube embed restrictions: "YouTube doesn't allow this, try another video"
- File too large: "File too big"
- Invalid section boundaries: Visual prevention of invalid click, no error message

### 5.2 Visual Feedback
- Active section highlighted in list and timeline
- Mirror button lights up when active
- Auto-loop button lights up when active
- Section colors on timeline markers
- Countdown animation (fade in/out)
- Timestamp tooltip when dragging section boundaries
- Section creation mode messaging

### 5.3 Accessibility
- Basic keyboard shortcuts (space, arrows, M, escape)
- No additional accessibility features required
- Focus on keyboard control for active practice

---

## 6. Out of Scope (Not Included)

- Lyrics syncing/display
- Audio countdown
- Vertical video mirroring
- Multi-video support in single session
- Persistent storage/user accounts
- Mobile app (web only)
- Section-specific settings (speed, mirror per section)
- Social features/sharing
- Video editing/trimming/exporting
- Automatic section detection
- Beat detection/music analysis
- Export session for local video files
- Keyboard shortcuts for speed/pause duration adjustment
- Additional accessibility features beyond basic keyboard shortcuts
- Maximum section limit (unlimited allowed)
- Prevention of overlapping sections

---

## 7. Success Metrics

**Primary Goals:**
- Enable efficient dance practice workflow
- Reduce time spent manually rewinding videos
- Support learning choreography at own pace
- Provide hands-free control during practice

**User Experience Goals:**
- Intuitive section creation and management
- Seamless switching between sections
- Clear visual feedback for all actions
- Minimal friction in practice workflow

---

## 8. Future Considerations (Post-MVP)

- Lyrics syncing feature
- Audio countdown option
- Multi-video playlist support
- Cloud storage for sessions
- Mobile responsive optimization
- Social sharing of practice sessions
- Video editing capabilities
- Automatic section detection using music analysis
- Export session support for local videos
- Slow-motion with frame-by-frame stepping
- Picture-in-picture mode
- Session history/statistics tracking

---

## 9. Development Notes

**Priority Order:**
1. Core video playback (YouTube + local)
2. Basic section creation via timeline clicks
3. Play/pause, speed control, mirror toggle
4. Sections list and navigation
5. Auto-loop with countdown
6. Keyboard shortcuts
7. Fullscreen mode
8. Export/import JSON
9. Section creation mode with Add button
10. Section editing via drag
11. Polish: animations, auto-hide controls, visual indicators

**Testing Focus:**
- YouTube embed compatibility
- Local file format support
- Section boundary precision (1-second accuracy)
- Real-time video preview during section editing
- Keyboard shortcut reliability in all modes
- Auto-loop timing accuracy
- JSON export/import data integrity
- Performance with many sections (10+)

---

## Document Version
Version 1.0 - Initial Specification
Created: February 7, 2026
