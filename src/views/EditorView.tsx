import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StorageService } from '../services/StorageService';
import type { Story, Scene } from '../engine/types';
import { v4 as uuidv4 } from 'uuid';
import { ArrowLeft, Save, Plus, Trash2, Settings } from 'lucide-react';
import SceneEditor from '../components/editor/SceneEditor';

export default function EditorView() {
  const { storyId } = useParams();
  const navigate = useNavigate();

  const [story, setStory] = useState<Story | null>(null);
  const [activeSceneId, setActiveSceneId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (storyId) {
      const loaded = StorageService.loadStory(storyId);
      if (loaded) {
        setStory(loaded);
        setActiveSceneId(loaded.firstSceneId);
      } else {
        navigate('/');
      }
    }
  }, [storyId, navigate]);

  const handleSave = () => {
    if (story) {
      setIsSaving(true);
      const updatedStory = { ...story, updatedAt: Date.now() };
      StorageService.saveStory(updatedStory);
      setStory(updatedStory);
      setTimeout(() => setIsSaving(false), 500); // Visual feedback
    }
  };

  const handleAddScene = () => {
    if (!story) return;
    const newSceneId = uuidv4();
    const newScene: Scene = {
      id: newSceneId,
      title: 'New Scene',
      content: '',
      choices: []
    };

    const newStory = {
      ...story,
      scenes: {
        ...story.scenes,
        [newSceneId]: newScene
      }
    };
    
    setStory(newStory);
    StorageService.saveStory(newStory);
    setActiveSceneId(newSceneId);
  };

  const handleDeleteScene = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!story || Object.keys(story.scenes).length <= 1) {
       alert("A story must have at least one scene.");
       return;
    }

    if (id === story.firstSceneId) {
       alert("Cannot delete the starting scene. Change the starting scene in settings first.");
       return;
    }

    if (confirmDeleteId === id) {
      const newScenes = { ...story.scenes };
      delete newScenes[id];
      
      const newStory = {
        ...story,
        scenes: newScenes
      };
      
      setStory(newStory);
      StorageService.saveStory(newStory);

      if (activeSceneId === id) {
        setActiveSceneId(story.firstSceneId);
      }
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
      setTimeout(() => setConfirmDeleteId(null), 3000);
    }
  };

  const handleUpdateScene = (updatedScene: Scene) => {
    if (!story) return;
    setStory({
      ...story,
      scenes: {
        ...story.scenes,
        [updatedScene.id]: updatedScene
      }
    });
  };

  if (!story) return <div className="view-container">Loading...</div>;

  return (
    <div className="editor-container">
      {/* Sidebar */}
      <div className="editor-sidebar">
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/')} style={{ flex: 1, padding: '0.5rem' }}>
            <ArrowLeft size={16} /> Library
          </button>
          <button className="btn btn-primary" onClick={handleSave} style={{ flex: 2, padding: '0.5rem' }}>
            <Save size={16} /> {isSaving ? 'Saved!' : 'Save'}
          </button>
        </div>

        <h3 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Scenes
          <button onClick={handleAddScene} style={{ color: 'var(--accent-color)' }}>
            <Plus size={20} />
          </button>
        </h3>
        
        <ul className="scene-list">
          {Object.values(story.scenes).map(scene => (
            <li 
              key={scene.id} 
              className={`scene-item ${activeSceneId === scene.id ? 'active' : ''}`}
              onClick={() => { setActiveSceneId(scene.id); setShowSettings(false); }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {scene.title || 'Untitled'}
                  {scene.id === story.firstSceneId && <span style={{ marginLeft: '4px', color: 'var(--text-secondary)', fontSize: '0.7em' }}>(Start)</span>}
                </span>
                {scene.id !== story.firstSceneId && (
                  <button 
                    type="button" 
                    onClick={(e) => handleDeleteScene(e, scene.id)} 
                    className="btn-danger" 
                    style={{ padding: '0.2rem', border: 'none', marginLeft: '0.5rem', fontWeight: confirmDeleteId === scene.id ? 'bold' : 'normal' }}
                  >
                    {confirmDeleteId === scene.id ? '?' : <Trash2 size={14} pointerEvents="none" />}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          <button 
            className={`btn btn-secondary ${showSettings ? 'active' : ''}`} 
            style={{ width: '100%', justifyContent: 'flex-start' }}
            onClick={() => setShowSettings(true)}
          >
            <Settings size={16} /> Story Settings
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="editor-main">
        {showSettings ? (
          <div>
            <header className="editor-header">
              <h2>Story Settings</h2>
            </header>
            <div className="form-group">
              <label className="form-label">Story Title</label>
              <input 
                type="text" 
                className="form-control" 
                value={story.title} 
                onChange={(e) => setStory({ ...story, title: e.target.value })} 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Author Name</label>
              <input 
                type="text" 
                className="form-control" 
                value={story.author} 
                onChange={(e) => setStory({ ...story, author: e.target.value })} 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea 
                className="form-control" 
                value={story.description} 
                onChange={(e) => setStory({ ...story, description: e.target.value })}
                style={{ minHeight: '100px' }}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Starting Scene</label>
              <select 
                className="form-control" 
                value={story.firstSceneId}
                onChange={(e) => setStory({ ...story, firstSceneId: e.target.value })}
              >
                {Object.values(story.scenes).map(scene => (
                  <option key={scene.id} value={scene.id}>{scene.title} ({scene.id.substring(0,8)})</option>
                ))}
              </select>
            </div>
          </div>
        ) : activeSceneId && story.scenes[activeSceneId] ? (
          <SceneEditor 
            scene={story.scenes[activeSceneId]} 
            allScenes={Object.values(story.scenes)}
            onUpdate={handleUpdateScene}
          />
        ) : (
          <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            Select a scene or open settings.
          </div>
        )}
      </div>
    </div>
  );
}
