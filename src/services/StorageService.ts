import type { Story, EngineState } from '../engine/types';

const STORIES_KEY = 'dynamic_stories_library';
const PLAYTHROUGH_KEY = 'dynamic_story_playthrough';

export interface PlaythroughData {
  storyId: string;
  currentSceneId: string;
  state: EngineState;
  history: string[]; // Array of scene IDs visited
  lastPlayedAt: number;
}

export class StorageService {
  /**
   * Loads all authored stories.
   */
  static loadStories(): Story[] {
    try {
      const data = localStorage.getItem(STORIES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Failed to load stories", e);
      return [];
    }
  }

  /**
   * Saves the entire library of authored stories.
   */
  static saveStories(stories: Story[]): void {
    try {
      localStorage.setItem(STORIES_KEY, JSON.stringify(stories));
    } catch (e) {
      console.error("Failed to save stories", e);
    }
  }

  /**
   * Loads a specific story by ID.
   */
  static loadStory(id: string): Story | null {
    const stories = this.loadStories();
    return stories.find(s => s.id === id) || null;
  }

  /**
   * Saves a specific story (add or update).
   */
  static saveStory(story: Story): void {
    const stories = this.loadStories();
    const index = stories.findIndex(s => s.id === story.id);
    
    if (index >= 0) {
      stories[index] = story;
    } else {
      stories.push(story);
    }
    
    this.saveStories(stories);
  }

  /**
   * Deletes a story.
   */
  static deleteStory(id: string): void {
    const stories = this.loadStories();
    this.saveStories(stories.filter(s => s.id !== id));
  }

  // --- Playthrough Storage ---

  /**
   * Saves the current active playthrough.
   */
  static savePlaythrough(data: PlaythroughData): void {
    try {
      localStorage.setItem(PLAYTHROUGH_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("Failed to save playthrough", e);
    }
  }

  /**
   * Loads the current active playthrough.
   */
  static loadPlaythrough(): PlaythroughData | null {
    try {
      const data = localStorage.getItem(PLAYTHROUGH_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error("Failed to load playthrough", e);
      return null;
    }
  }

  /**
   * Clears the active playthrough (e.g. game over or manual reset).
   */
  static clearPlaythrough(): void {
    localStorage.removeItem(PLAYTHROUGH_KEY);
  }
}
