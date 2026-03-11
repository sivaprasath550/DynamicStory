import { useState } from 'react';
import type { Scene, Choice } from '../../engine/types';
import { v4 as uuidv4 } from 'uuid';
import ChoiceEditor from './ChoiceEditor';
import { Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { AIService } from '../../services/AIService';

interface SceneEditorProps {
  scene: Scene;
  allScenes: Scene[];
  onUpdate: (scene: Scene) => void;
}

export default function SceneEditor({ scene, allScenes, onUpdate }: SceneEditorProps) {
  const [activeChoiceId, setActiveChoiceId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateAI = async () => {
    setIsGenerating(true);
    try {
      const continuation = await AIService.expandScene(scene.content || '');
      if (continuation !== "Please write a starting sentence first so I know what to expand on!") {
         handleUpdateField('content', scene.content + (scene.content ? "\n\n" : "") + continuation);
      } else {
         alert(continuation);
      }
    } catch(e: any) {
      alert("Failed to generate AI content: " + e.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateField = (field: keyof Scene, value: string) => {
    onUpdate({ ...scene, [field]: value });
  };

  const handleAddChoice = () => {
    const newChoice: Choice = {
      id: uuidv4(),
      text: 'New Choice',
      targetSceneId: scene.id, // Default to self
      conditions: [],
      effects: []
    };
    onUpdate({ ...scene, choices: [...scene.choices, newChoice] });
    setActiveChoiceId(newChoice.id);
  };

  const handleDeleteChoice = (e: React.MouseEvent, choiceId: string) => {
    e.stopPropagation();
    onUpdate({
      ...scene,
      choices: scene.choices.filter(c => c.id !== choiceId)
    });
    if (activeChoiceId === choiceId) {
      setActiveChoiceId(null);
    }
  };

  const handleUpdateChoice = (updatedChoice: Choice) => {
    onUpdate({
      ...scene,
      choices: scene.choices.map(c => c.id === updatedChoice.id ? updatedChoice : c)
    });
  };

  return (
    <div className="scene-editor" style={{ display: 'flex', gap: '2rem', height: '100%' }}>
      {/* Scene Details */}
      <div style={{ flex: 1, overflowY: 'auto', paddingRight: '1rem' }}>
        <header className="editor-header">
          <h2>Scene: {scene.title || 'Untitled'}</h2>
        </header>

        <div className="form-group">
          <label className="form-label">Scene Title (Internal)</label>
          <input 
            type="text" 
            className="form-control" 
            value={scene.title}
            onChange={(e) => handleUpdateField('title', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span>Narrative Content</span>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={handleGenerateAI}
              disabled={isGenerating}
              style={{ 
                padding: '0.25rem 0.5rem', 
                fontSize: '0.8rem', 
                display: 'flex', 
                gap: '0.25rem', 
                alignItems: 'center', 
                borderColor: 'var(--accent-color)',
                opacity: isGenerating ? 0.7 : 1
              }}
            >
              {isGenerating ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} color="var(--accent-color)" />}
              {isGenerating ? 'Expanding...' : 'Expand with AI'}
            </button>
          </label>
          <textarea 
            className="form-control" 
            value={scene.content}
            onChange={(e) => handleUpdateField('content', e.target.value)}
            style={{ minHeight: '300px' }}
            placeholder="Write the story text here..."
          />
        </div>

        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
            Choices
            <button type="button" onClick={handleAddChoice} style={{ color: 'var(--accent-color)', fontSize: '0.9rem', display: 'flex', alignItems: 'center' }}>
              <Plus size={16} /> Add Choice
            </button>
          </label>
          
          <div className="choices-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {scene.choices.length === 0 ? (
              <div style={{ padding: '1rem', textAlign: 'center', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--border-radius)', color: 'var(--text-secondary)' }}>
                No choices defined. (End of story branch)
              </div>
            ) : (
              scene.choices.map(choice => (
                <div 
                  key={choice.id}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    padding: '0.75rem', 
                    backgroundColor: activeChoiceId === choice.id ? 'rgba(88, 166, 255, 0.1)' : 'var(--bg-secondary)', 
                    border: `1px solid ${activeChoiceId === choice.id ? 'var(--accent-color)' : 'var(--border-color)'}`,
                    borderRadius: 'var(--border-radius)',
                    cursor: 'pointer'
                  }}
                  onClick={() => setActiveChoiceId(choice.id)}
                >
                  <span style={{ flex: 1, fontWeight: 500 }}>{choice.text}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginRight: '1rem' }}>
                    → {allScenes.find(s => s.id === choice.targetSceneId)?.title || 'Unknown'}
                  </span>
                  <button 
                    type="button"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteChoice(e, choice.id); }}
                    className="btn-danger"
                    style={{ padding: '0.2rem', border: 'none' }}
                  >
                    <Trash2 size={16} pointerEvents="none" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Choice Editor Panel */}
      {activeChoiceId && (
        <div style={{ flex: 1, borderLeft: '1px solid var(--border-color)', paddingLeft: '2rem', overflowY: 'auto' }}>
          <ChoiceEditor 
            choice={scene.choices.find(c => c.id === activeChoiceId)!}
            allScenes={allScenes}
            onUpdate={handleUpdateChoice}
            onClose={() => setActiveChoiceId(null)}
          />
        </div>
      )}
    </div>
  );
}
