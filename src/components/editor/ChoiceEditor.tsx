import type { Choice, Condition, Effect, Scene } from '../../engine/types';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Trash2, X } from 'lucide-react';

interface ChoiceEditorProps {
  choice: Choice;
  allScenes: Scene[];
  onUpdate: (choice: Choice) => void;
  onClose: () => void;
}

export default function ChoiceEditor({ choice, allScenes, onUpdate, onClose }: ChoiceEditorProps) {

  // ---- Field Updates ----
  const handleUpdateText = (text: string) => onUpdate({ ...choice, text });
  const handleUpdateTarget = (targetSceneId: string) => onUpdate({ ...choice, targetSceneId });

  // ---- Conditions ----
  const handleAddCondition = () => {
    const newCondition: Condition = {
      id: uuidv4(),
      variable: 'flag_name',
      operator: 'EQUALS',
      value: 'true'
    };
    onUpdate({ ...choice, conditions: [...choice.conditions, newCondition] });
  };

  const handleUpdateCondition = (index: number, field: keyof Condition, value: string) => {
    const updated = [...choice.conditions];
    // Simple type coercion based on generic string inputs
    let parsedValue: string | number | boolean = value;
    if (field === 'value') {
       if (value === 'true') parsedValue = true;
       else if (value === 'false') parsedValue = false;
       else if (!isNaN(Number(value)) && value.trim() !== '') parsedValue = Number(value);
    }
    
    updated[index] = { ...updated[index], [field]: field === 'value' ? parsedValue : value };
    onUpdate({ ...choice, conditions: updated });
  };

  const handleDeleteCondition = (index: number) => {
    const updated = [...choice.conditions];
    updated.splice(index, 1);
    onUpdate({ ...choice, conditions: updated });
  };

  // ---- Effects ----
  const handleAddEffect = () => {
    const newEffect: Effect = {
      id: uuidv4(),
      variable: 'flag_name',
      operation: 'SET',
      value: 'true'
    };
    onUpdate({ ...choice, effects: [...choice.effects, newEffect] });
  };

  const handleUpdateEffect = (index: number, field: keyof Effect, value: string) => {
    const updated = [...choice.effects];
    
    let parsedValue: string | number | boolean = value;
    if (field === 'value') {
       if (value === 'true') parsedValue = true;
       else if (value === 'false') parsedValue = false;
       else if (!isNaN(Number(value)) && value.trim() !== '') parsedValue = Number(value);
    }
    
    updated[index] = { ...updated[index], [field]: field === 'value' ? parsedValue : value };
    onUpdate({ ...choice, effects: updated });
  };

  const handleDeleteEffect = (index: number) => {
    const updated = [...choice.effects];
    updated.splice(index, 1);
    onUpdate({ ...choice, effects: updated });
  };

  return (
    <div className="choice-editor">
      <header className="editor-header" style={{ marginBottom: '1.5rem' }}>
        <h3>Edit Choice</h3>
        <button onClick={onClose} style={{ color: 'var(--text-secondary)' }}>
          <X size={20} />
        </button>
      </header>

      <div className="form-group">
        <label className="form-label">Choice Text</label>
        <input 
          type="text" 
          className="form-control" 
          value={choice.text}
          onChange={(e) => handleUpdateText(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Target Scene</label>
        <select 
          className="form-control" 
          value={choice.targetSceneId}
          onChange={(e) => handleUpdateTarget(e.target.value)}
        >
          {allScenes.map(s => (
            <option key={s.id} value={s.id}>{s.title} ({s.id.substring(0,8)})</option>
          ))}
        </select>
      </div>

      <hr style={{ borderColor: 'var(--border-color)', margin: '2rem 0' }} />

      {/* Conditions Section */}
      <div className="form-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <label className="form-label" style={{ marginBottom: 0 }}>Conditions (Required to Show)</label>
          <button onClick={handleAddCondition} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>
            <Plus size={14} /> Add
          </button>
        </div>
        
        {choice.conditions.length === 0 ? (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Always visible.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {choice.conditions.map((cond, i) => (
              <div key={cond.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', backgroundColor: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '4px' }}>
                <input 
                  type="text" 
                  className="form-control" 
                  style={{ flex: 1, padding: '0.5rem' }} 
                  placeholder="Variable Name" 
                  value={cond.variable} 
                  onChange={(e) => handleUpdateCondition(i, 'variable', e.target.value)} 
                />
                
                <select 
                  className="form-control" 
                  style={{ width: 'auto', padding: '0.5rem' }}
                  value={cond.operator}
                  onChange={(e) => handleUpdateCondition(i, 'operator', e.target.value)}
                >
                  <option value="EQUALS">==</option>
                  <option value="NOT_EQUALS">!=</option>
                  <option value="GREATER_THAN">&gt;</option>
                  <option value="LESS_THAN">&lt;</option>
                  <option value="GREATER_THAN_OR_EQUALS">&gt;=</option>
                  <option value="LESS_THAN_OR_EQUALS">&lt;=</option>
                </select>

                <input 
                  type="text" 
                  className="form-control" 
                  style={{ flex: 1, padding: '0.5rem' }} 
                  placeholder="Value" 
                  value={String(cond.value)} 
                  onChange={(e) => handleUpdateCondition(i, 'value', e.target.value)} 
                />
                
                <button type="button" onClick={(e) => { e.preventDefault(); handleDeleteCondition(i); }} style={{ color: 'var(--danger-color)', background: 'none', border: 'none' }}>
                  <Trash2 size={16} pointerEvents="none" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <hr style={{ borderColor: 'var(--border-color)', margin: '2rem 0' }} />

      {/* Effects Section */}
      <div className="form-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <label className="form-label" style={{ marginBottom: 0 }}>Effects (On Selection)</label>
          <button onClick={handleAddEffect} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>
            <Plus size={14} /> Add
          </button>
        </div>
        
        {choice.effects.length === 0 ? (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No state changes.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {choice.effects.map((effect, i) => (
              <div key={effect.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', backgroundColor: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '4px' }}>
                <input 
                  type="text" 
                  className="form-control" 
                  style={{ flex: 1, padding: '0.5rem' }} 
                  placeholder="Variable Name" 
                  value={effect.variable} 
                  onChange={(e) => handleUpdateEffect(i, 'variable', e.target.value)} 
                />
                
                <select 
                  className="form-control" 
                  style={{ width: 'auto', padding: '0.5rem' }}
                  value={effect.operation}
                  onChange={(e) => handleUpdateEffect(i, 'operation', e.target.value)}
                >
                  <option value="SET">SET</option>
                  <option value="ADD">ADD</option>
                  <option value="SUBTRACT">SUB</option>
                  <option value="TOGGLE">TOGGLE</option>
                </select>

                <input 
                  type="text" 
                  className="form-control" 
                  style={{ flex: 1, padding: '0.5rem' }} 
                  placeholder="Value" 
                  value={String(effect.value)} 
                  onChange={(e) => handleUpdateEffect(i, 'value', e.target.value)} 
                  disabled={effect.operation === 'TOGGLE'}
                />
                
                <button type="button" onClick={(e) => { e.preventDefault(); handleDeleteEffect(i); }} style={{ color: 'var(--danger-color)', background: 'none', border: 'none' }}>
                  <Trash2 size={16} pointerEvents="none" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
