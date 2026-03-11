import type { Choice, Condition, Effect, EngineState, Scene } from './types';

export class StoryEngine {
  /**
   * Evaluates if a single condition is met given the current state.
   */
  static evaluateCondition(state: EngineState, condition: Condition): boolean {
    const stateValue = state[condition.variable];

    // If the variable doesn't exist, treat it as undefined/null logic depending on type
    const left = stateValue !== undefined ? stateValue : 0; 
    const right = condition.value;

    switch (condition.operator) {
      case 'EQUALS':
        return left === right;
      case 'NOT_EQUALS':
        return left !== right;
      case 'GREATER_THAN':
        return (left as number) > (right as number);
      case 'LESS_THAN':
        return (left as number) < (right as number);
      case 'GREATER_THAN_OR_EQUALS':
        return (left as number) >= (right as number);
      case 'LESS_THAN_OR_EQUALS':
        return (left as number) <= (right as number);
      default:
        return false;
    }
  }

  /**
   * Evaluates if a choice should be available (i.e. all conditions are met).
   */
  static isChoiceAvailable(state: EngineState, choice: Choice): boolean {
    if (!choice.conditions || choice.conditions.length === 0) {
      return true; // No conditions = always available
    }

    // All conditions must be met (AND logic)
    return choice.conditions.every(condition => this.evaluateCondition(state, condition));
  }

  /**
   * Applies an effect to the given state, returning a NEW state object (immutability).
   */
  static applyEffect(currentState: EngineState, effect: Effect): EngineState {
    const newState = { ...currentState };
    const currentValue = newState[effect.variable];

    switch (effect.operation) {
      case 'SET':
        newState[effect.variable] = effect.value;
        break;
      case 'ADD':
        newState[effect.variable] = (typeof currentValue === 'number' ? currentValue : 0) + (effect.value as number);
        break;
      case 'SUBTRACT':
        newState[effect.variable] = (typeof currentValue === 'number' ? currentValue : 0) - (effect.value as number);
        break;
      case 'TOGGLE':
        newState[effect.variable] = typeof currentValue === 'boolean' ? !currentValue : true;
        break;
    }

    return newState;
  }

  /**
   * Applies all effects of a selected choice to the state.
   */
  static applyEffects(currentState: EngineState, effects: Effect[]): EngineState {
    if (!effects || effects.length === 0) {
      return currentState;
    }

    let nextState = { ...currentState };
    for (const effect of effects) {
      nextState = this.applyEffect(nextState, effect);
    }
    return nextState;
  }

  /**
   * Filters a scene's choices to only those whose conditions are currently met.
   */
  static getAvailableChoices(state: EngineState, scene: Scene): Choice[] {
    return scene.choices.filter(choice => this.isChoiceAvailable(state, choice));
  }
}
