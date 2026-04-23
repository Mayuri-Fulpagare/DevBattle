import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Confetti from 'react-confetti';

export default function Results() {
  const [showConfetti, setShowConfetti] = useState(true);
  const navigate = useNavigate();
  // Get score from URL params
  const score = new URLSearchParams(window.location.search).get('score') || '0';

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex-grow flex items-center justify-center -mt-10 relative">
      {showConfetti && <Confetti width={window.innerWidth} height={window.innerHeight} recycle={false} numberOfPieces={500} />}
      
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="glass-card max-w-lg w-full p-10 text-center relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10"></div>
        
        <h2 className="text-5xl font-extrabold pb-2 bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 to-yellow-600">
          Victory!
        </h2>
        <p className="text-xl text-gray-400 mt-2">Smart Contract Executed</p>

        <div className="my-8 space-y-4">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex justify-between items-center">
            <span className="text-gray-400">Score</span>
            <span className="text-2xl font-bold font-mono">{score}</span>
          </div>
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 flex justify-between items-center">
            <span className="text-green-400/80">Prize Transferred</span>
            <span className="text-2xl font-bold text-green-400">0.475 AVAX</span>
          </div>
        </div>

        <div className="text-sm bg-white/5 p-3 rounded-lg mb-8 font-mono text-gray-500 flex flex-col space-y-1 text-left overflow-hidden">
          <span className="text-gray-400">Transaction TX</span>
          <a href="#" className="text-secondary truncate hover:underline">
            0x7f83b1657ff1...9321487cc501
          </a>
        </div>

        <button 
          onClick={() => navigate('/lobby')}
          className="btn-primary w-full shadow-[0_0_20px_rgba(139,92,246,0.3)]"
        >
          Return to Lobby
        </button>
      </motion.div>
    </div>
  );
}
