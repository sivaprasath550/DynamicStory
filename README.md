# Dynamic Interactive Story Engine

A generic, data-driven web application for creating and experiencing interactive branching narratives. 

Built with React, Vite, TypeScript, and Zustand.

## Features

- **Story Library**: Manage multiple story projects.
- **Story Editor**: 
  - Author scenes and choices.
  - Add **Conditions** (`EQUALS`, `GREATER_THAN`, etc.) to choices, allowing them to appear only if the player has specific state variables.
  - Add **Effects** (`SET`, `ADD`, `SUBTRACT`, `TOGGLE`) to choices that mutate the player's background state when selected.
- **Story Player**: 
  - Dynamic evaluation of state variables to determine available narrative paths.
  - Playthrough history and current state tracking.
- **Local Persistence**: All stories and playthroughs are saved automatically to `localStorage`.

## Architecture Overview

The system is strictly separated into three concerns:

1. **`src/engine/*` (Core Logic)**:
    - `types.ts`: TypeScript interfaces defining the schema (`Story`, `Scene`, `Choice`, `Condition`, `Effect`, `EngineState`).
    - `StoryEngine.ts`: A purely functional evaluator that handles condition checking (AND logic) and applies effects to a state object immutably.
2. **`src/services/*` (Data Layer)**:
    - `StorageService.ts`: Abstraction layer for `localStorage` interacting with the raw models.
3. **`src/components/*` & `src/views/*` (Presentation & State)**:
    - `useStoryStore.ts`: A Zustand store that orchestrates the active playthrough by combining the `StoryEngine` logic with the `StorageService`.
    - Views: Uses standard React functional components. `LibraryView` lists stories, `EditorView` handles authoring, and `PlayerView` handles playing.

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation & Execution

1. Navigate to the project directory:
   ```bash
   cd DynamicStory
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser to the local address provided by Vite (usually `http://localhost:5173`).

### Usage Guide
1. **Create**: Click "+ Create New Story" in the Library.
2. **Author**: In the Editor, add scenes. Select a scene to define its choices.
3. **Variables**: In a Choice, click "+ Add" under Conditions or Effects. 
   - *Example Effect*: Variable: `gold`, Operation: `ADD`, Value: `10`.
   - *Example Condition*: Variable: `gold`, Operation: `GREATER_THAN_OR_EQUALS`, Value: `50`.
4. **Play**: Save your story, return to the Library, and click "Play". Note how the state changes unlock new paths!
