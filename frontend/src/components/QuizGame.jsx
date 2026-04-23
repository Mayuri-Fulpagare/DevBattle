import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import quizData from '../data/quizQuestions.json';
import { useNavigate } from 'react-router-dom';

export default function QuizGame({ compId }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const navigate = useNavigate();

  const question = quizData[currentQuestion];

  useEffect(() => {
    if (timeLeft > 0 && !showResult && !isAnswering) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showResult) {
      handleNext();
    }
  }, [timeLeft, showResult, isAnswering]);

  const handleSelect = (index) => {
    if (isAnswering) return;
    setIsAnswering(true);
    setSelectedOption(index);
    
    if (index === question.correctIndex) {
      setScore(prev => prev + 100 + timeLeft * 2);
    }

    setTimeout(() => {
      handleNext();
    }, 1500); // 1.5s delay to show correct/wrong glow
  };

  const handleNext = () => {
    setIsAnswering(false);
    setSelectedOption(null);
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setTimeLeft(30);
    } else {
      setShowResult(true);
    }
  };

  const submitScore = () => {
    // Navigate to Results page immediately for hackathon demo
    // In production, this interacts with smart contract `declareWinner`
    navigate(`/results/${compId}?score=${score}`);
  };

  if (showResult) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card max-w-xl mx-auto p-10 text-center space-y-6"
      >
        <h2 className="text-4xl font-bold gradient-text">Challenge Complete!</h2>
        <div className="bg-white/5 rounded-2xl p-8 my-8">
          <p className="text-gray-400 mb-2">Final Score</p>
          <p className="text-6xl font-bold text-white">{score}</p>
        </div>
        <button onClick={submitScore} className="btn-primary w-full text-xl shadow-[0_0_30px_rgba(139,92,246,0.5)]">
          Submit & Claim Reward
        </button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto w-full pt-4">
      <div className="flex justify-between items-center mb-8">
        <div className="text-sm font-mono text-gray-400 bg-white/5 px-4 py-2 rounded-full border border-white/5">
          Q: {currentQuestion + 1} / {quizData.length}
        </div>
        <div className="glass-card px-6 py-2 flex items-center space-x-3">
          <span className="w-3 h-3 rounded-full bg-accent animate-pulse"></span>
          <span className={`text-2xl font-mono font-bold ${timeLeft < 10 ? 'text-accent' : 'text-white'}`}>
            00:{timeLeft.toString().padStart(2, '0')}
          </span>
        </div>
        <div className="text-sm font-mono text-secondary bg-white/5 px-4 py-2 rounded-full border border-white/5">
          Score: {score}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={currentQuestion}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="glass-card p-8 md:p-12 min-h-[400px] flex flex-col"
        >
          <div className="mb-4">
            <span className="text-xs tracking-widest text-primary uppercase font-bold">{question.category} • {question.difficulty}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-medium mb-10 leading-snug">{question.question}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-auto">
            {question.options.map((opt, idx) => {
              let optClass = "border border-white/10 hover:border-primary/50 hover:bg-primary/10";
              
              if (isAnswering) {
                if (idx === question.correctIndex) {
                  optClass = "bg-green-500/20 border-green-500 text-green-200 shadow-[0_0_20px_rgba(34,197,94,0.3)]";
                } else if (idx === selectedOption) {
                  optClass = "bg-red-500/20 border-red-500 text-red-200";
                } else {
                  optClass = "opacity-40 border-white/5";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  disabled={isAnswering}
                  className={`text-left px-6 py-5 rounded-xl transition-all duration-300 ${optClass}`}
                >
                  <span className="font-mono text-gray-500 mr-4">{String.fromCharCode(65 + idx)}.</span>
                  {opt}
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
