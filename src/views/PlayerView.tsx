import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStoryStore } from '../stores/useStoryStore';
import { StorageService } from '../services/StorageService';
import { StoryEngine } from '../engine/StoryEngine';
import { LogOut, RotateCcw } from 'lucide-react';

export default function PlayerView() {
  const { storyId } = useParams();
  const navigate = useNavigate();
  
  const { 
    currentStory, 
    currentScene, 
    engineState, 
    isFinished,
    loadStory, 
    makeChoice, 
    resetPlaythrough, 
    exitStory 
  } = useStoryStore();

  useEffect(() => {
    // Attempt to load story
    if (storyId) {
      const story = StorageService.loadStory(storyId);
      if (story) {
        // Try to load save game if it exists
        loadStory(story, true);
      } else {
        alert("Story not found.");
        navigate("/");
      }
    }
  }, [storyId, loadStory, navigate]);

  // Handle clean up on dismount
  useEffect(() => {
    return () => {
      // Don't run exit logic here to allow re-rendering
    };
  }, []);

  if (!currentStory || !currentScene) {
    return <div className="player-container">Loading...</div>;
  }

  // Get only choices whose conditions are currently met
  const availableChoices = StoryEngine.getAvailableChoices(engineState, currentScene);
  
  const handleExit = () => {
    exitStory();
    navigate("/");
  };

  const handleRestart = () => {
    if (window.confirm("Are you sure you want to restart? All progress will be lost.")) {
      resetPlaythrough();
    }
  };

  return (
    <>
      {/* Player Header - Top Overlay */}
      <div style={{ position: 'fixed', top: 0, width: '100%', padding: '1rem', display: 'flex', justifyContent: 'space-between', pointerEvents: 'none', zIndex: 50 }}>
        <button 
          className="btn btn-secondary" 
          onClick={handleExit}
          style={{ pointerEvents: 'auto', backgroundColor: 'rgba(22, 27, 34, 0.8)', backdropFilter: 'blur(10px)' }}
        >
          <LogOut size={16} /> Exit
        </button>

        <button 
          className="btn btn-secondary" 
          onClick={handleRestart}
          style={{ pointerEvents: 'auto', backgroundColor: 'rgba(22, 27, 34, 0.8)', backdropFilter: 'blur(10px)' }}
        >
          <RotateCcw size={16} /> Restart
        </button>
      </div>

      <div className="player-container">
        
        <div className="scene-content" key={currentScene.id}>
          {currentScene.title && <h1>{currentScene.title}</h1>}
          <div style={{ whiteSpace: 'pre-wrap' }}>
            {currentScene.content}
          </div>
        </div>

        <div className="choices-container" key={"choices-" + currentScene.id}>
          {isFinished ? (
            <div style={{ textAlign: 'center', margin: '2rem 0' }}>
              <h2 style={{ color: 'var(--accent-color)', marginBottom: '1.5rem' }}>The End.</h2>
              <button className="btn btn-primary" onClick={handleRestart} style={{ marginRight: '1rem' }}>
                <RotateCcw size={16} /> Play Again
              </button>
              <button className="btn btn-secondary" onClick={handleExit}>
                <LogOut size={16} /> Return to Library
              </button>
            </div>
          ) : availableChoices.length > 0 ? (
            availableChoices.map((choice) => (
              <button
                key={choice.id}
                className="choice-button"
                onClick={() => makeChoice(choice)}
              >
                {choice.text}
              </button>
            ))
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', textAlign: 'center' }}>
              You have no choices available from this state... (Broken transition)
            </p>
          )}
        </div>
      </div>
    </>
  );
}
