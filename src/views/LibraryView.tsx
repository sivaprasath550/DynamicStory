import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Plus, Play, Edit, Trash2 } from 'lucide-react';
import { StorageService } from '../services/StorageService';
import type { Story } from '../engine/types';
import { v4 as uuidv4 } from 'uuid';

export default function LibraryView() {
  const [stories, setStories] = useState<Story[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Load stories on mount
    setStories(StorageService.loadStories());
  }, []);

  const handleCreateStory = () => {
    const newStoryId = uuidv4();
    const startSceneId = uuidv4();

    const newStory: Story = {
      id: newStoryId,
      title: 'Untitled Story',
      author: 'Anonymous',
      description: 'A new adventure begins...',
      firstSceneId: startSceneId,
      scenes: {
        [startSceneId]: {
          id: startSceneId,
          title: 'Start',
          content: 'You find yourself at the beginning of a new journey.',
          choices: []
        }
      },
      initialState: {},
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    StorageService.saveStory(newStory);
    navigate(`/edit/${newStoryId}`);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (confirmDeleteId === id) {
      StorageService.deleteStory(id);
      setStories(StorageService.loadStories());
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
      // Auto-cancel confirm after 3 seconds
      setTimeout(() => setConfirmDeleteId(null), 3000);
    }
  };

  return (
    <div className="view-container">
      <header className="view-header">
        <h1>Story Library</h1>
        <p>Choose a story to read or create your own adventure.</p>
      </header>

      <div className="grid-container">
        {/* Create New Story Card */}
        <div className="card new-story-card" onClick={handleCreateStory}>
          <div className="card-content centered">
            <Plus size={48} style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }} />
            <h2 className="card-title">Create New Story</h2>
            <p className="card-desc">Draft scenes, define choices, and test logic.</p>
          </div>
        </div>

        {/* Existing Stories */}
        {stories.map(story => (
          <div key={story.id} className="card">
            <div className="card-content">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <BookOpen size={20} color="var(--accent-color)" />
                <h2 className="card-title" style={{ marginBottom: 0 }}>{story.title}</h2>
              </div>
              
              <p className="card-desc">
                {story.description || 'No description provided.'}
                <br />
                <small style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', display: 'block' }}>
                  By {story.author} • {Object.keys(story.scenes).length} scenes
                </small>
              </p>
            </div>
            
            <div className="card-actions" style={{ padding: '0 1.5rem 1.5rem 1.5rem' }}>
              <button 
                className="btn btn-primary" 
                style={{ flex: 1 }}
                onClick={() => navigate(`/play/${story.id}`)}
              >
                <Play size={16} /> Play
              </button>
              
              <button 
                className="btn btn-secondary" 
                onClick={() => navigate(`/edit/${story.id}`)}
                title="Edit Story"
              >
                <Edit size={16} />
              </button>
              
              <button 
                type="button"
                className="btn btn-danger" 
                style={{ padding: '0.75rem', borderRadius: 'var(--border-radius)', width: confirmDeleteId === story.id ? 'auto' : undefined, fontWeight: 'bold' }}
                onClick={(e) => handleDelete(e, story.id)}
                title="Delete Story"
              >
                {confirmDeleteId === story.id ? 'Confirm?' : <Trash2 size={16} pointerEvents="none" />}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
