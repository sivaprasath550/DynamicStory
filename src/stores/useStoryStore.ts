import { create } from 'zustand';
import type { Story, Scene, EngineState, Choice } from '../engine/types';
import { StoryEngine } from '../engine/StoryEngine';
import { StorageService } from '../services/StorageService';

interface StoryStoreState {
  // Current game state
  currentStory: Story | null;
  currentScene: Scene | null;
  engineState: EngineState;
  playthroughHistory: string[]; // History of visited Scene IDs
  isFinished: boolean; // Reached a scene with no choices

  // Actions
  loadStory: (story: Story, resumeFromSave?: boolean) => void;
  makeChoice: (choice: Choice) => void;
  resetPlaythrough: () => void;
  exitStory: () => void;
}

export const useStoryStore = create<StoryStoreState>((set, get) => ({
  currentStory: null,
  currentScene: null,
  engineState: {},
  playthroughHistory: [],
  isFinished: false,

  loadStory: (story: Story, resumeFromSave = false) => {
    let stateToUse = story.initialState;
    let sceneIdToLoad = story.firstSceneId;
    let historyToUse: string[] = [];

    if (resumeFromSave) {
      const savedData = StorageService.loadPlaythrough();
      if (savedData && savedData.storyId === story.id) {
        stateToUse = savedData.state;
        sceneIdToLoad = savedData.currentSceneId;
        historyToUse = savedData.history;
      }
    }

    const firstScene = story.scenes[sceneIdToLoad];

    set({
      currentStory: story,
      currentScene: firstScene || null,
      engineState: stateToUse,
      playthroughHistory: historyToUse.length ? historyToUse : [sceneIdToLoad],
      isFinished: !firstScene || firstScene.choices.length === 0,
    });
  },

  makeChoice: (choice: Choice) => {
    const { currentStory, currentScene, engineState, playthroughHistory } = get();

    if (!currentStory || !currentScene) return;

    // 1. Apply effects from the choice
    const newState = StoryEngine.applyEffects(engineState, choice.effects);

    // 2. Resolve the new scene
    const targetSceneId = choice.targetSceneId;
    const nextScene = currentStory.scenes[targetSceneId];

    if (!nextScene) {
      console.error(`Scene ${targetSceneId} not found!`);
      return;
    }

    // 3. Update component state state
    const newHistory = [...playthroughHistory, targetSceneId];
    
    set({
      currentScene: nextScene,
      engineState: newState,
      playthroughHistory: newHistory,
      isFinished: nextScene.choices.length === 0,
    });

    // 4. Persist
    StorageService.savePlaythrough({
      storyId: currentStory.id,
      currentSceneId: targetSceneId,
      state: newState,
      history: newHistory,
      lastPlayedAt: Date.now()
    });
  },

  resetPlaythrough: () => {
    const { currentStory } = get();
    if (!currentStory) return;

    StorageService.clearPlaythrough();
    
    // Reload using initial state
    get().loadStory(currentStory, false);
  },

  exitStory: () => {
    set({
      currentStory: null,
      currentScene: null,
      engineState: {},
      playthroughHistory: [],
      isFinished: false,
    });
  }
}));
