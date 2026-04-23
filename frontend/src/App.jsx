import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import BackgroundElements from './components/BackgroundElements';
import Home from './pages/Home';
import Lobby from './pages/Lobby';
import JoinCompetition from './pages/JoinCompetition';
import GamePlay from './pages/GamePlay';
import Results from './pages/Results';

function App() {
  return (
    <div className="min-h-screen flex flex-col relative text-gray-100 font-sans">
      <BackgroundElements />
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8 relative z-10 flex flex-col">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lobby" element={<Lobby />} />
          <Route path="/join/:compId" element={<JoinCompetition />} />
          <Route path="/play/:compId" element={<GamePlay />} />
          <Route path="/results/:compId" element={<Results />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
