import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

function JoinCompetition() {
  const { compId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);

  // Mock checking details
  const comp = { id: compId, type: 'Quiz', fee: '0.1', pool: '0.5', maxPlayers: 10, playersJoined: 5 };

  const handleJoin = () => {
    setLoading(true);
    // Simulate transaction delay
    setTimeout(() => {
      setStep(1); // Confirming Tx
      setTimeout(() => {
        setLoading(false);
        navigate(`/play/${compId}`);
      }, 2000);
    }, 1500);
  };

  return (
    <div className="flex-grow flex items-center justify-center -mt-10">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card max-w-md w-full p-8 space-y-6 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full filter blur-[40px]"></div>

        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold">Join {comp.type} Arena</h2>
          <p className="text-gray-400">Stake your token to enter the battlefield.</p>
        </div>

        <div className="bg-background/50 rounded-xl p-4 border border-white/5 space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-400">Entry Fee</span>
            <span className="font-bold">{comp.fee} AVAX</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Current Prize Pool</span>
            <span className="font-bold text-secondary">{comp.pool} AVAX</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Players</span>
            <span className="font-bold text-accent">{comp.playersJoined} / {comp.maxPlayers}</span>
          </div>
        </div>

        <button 
          onClick={handleJoin}
          disabled={loading}
          className="btn-primary w-full py-4 text-xl tracking-wide flex justify-center items-center"
        >
          {loading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              className="w-6 h-6 border-2 border-white border-t-transparent rounded-full mr-2"
            />
          ) : null}
          {loading ? (step === 0 ? "Approving..." : "Confirming Tx...") : "Stake & Join"}
        </button>

        <p className="text-center text-xs text-gray-500 mt-4">
          By joining, {comp.fee} AVAX will be staked in the smart contract escrow until the winner is determined.
        </p>
      </motion.div>
    </div>
  );
}

export default JoinCompetition;
