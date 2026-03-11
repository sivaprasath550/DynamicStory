import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import LibraryView from './views/LibraryView';
import PlayerView from './views/PlayerView';
import EditorView from './views/EditorView';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<LibraryView />} />
          <Route path="play/:storyId" element={<PlayerView />} />
          <Route path="edit/:storyId" element={<EditorView />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
