export type Operator = 'EQUALS' | 'NOT_EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'GREATER_THAN_OR_EQUALS' | 'LESS_THAN_OR_EQUALS';

export interface Condition {
  id: string;
  variable: string;
  operator: Operator;
  value: string | number | boolean;
}

export type EffectOperation = 'SET' | 'ADD' | 'SUBTRACT' | 'TOGGLE';

export interface Effect {
  id: string;
  variable: string;
  operation: EffectOperation;
  value: string | number | boolean;
}

export interface Choice {
  id: string;
  text: string;
  targetSceneId: string;
  conditions: Condition[]; // Must all be true to display (AND logic)
  effects: Effect[];       // Applied when choice is selected
}

export interface Scene {
  id: string;
  title: string;
  content: string;
  choices: Choice[];
}

export interface EngineState {
  // Key-value store for story flags, counters, etc.
  [key: string]: string | number | boolean; 
}

export interface Story {
  id: string;
  title: string;
  author: string;
  description: string;
  firstSceneId: string;
  scenes: Record<string, Scene>;
  initialState: EngineState;
  createdAt: number;
  updatedAt: number;
}
