import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, Code, Users } from 'lucide-react';

function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl space-y-6"
      >
        <h1 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 pb-2">
          Stake Your Skills,<br/>Win Crypto Immediately.
        </h1>
        <p className="text-xl text-gray-400">
          Join decentralized competitive challenges in Coding, Debugging, and Quizzes. Winner takes the pool transparently on the Avalanche blockchain.
        </p>
        <div className="flex items-center justify-center space-x-4 pt-6">
          <Link to="/lobby" className="btn-primary text-lg">
            Join Competition
          </Link>
          <Link to="/lobby" className="px-6 py-3 rounded-lg font-semibold bg-white/5 hover:bg-white/10 transition-colors border border-white/10">
            View Leaderboard
          </Link>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl mt-12">
        <StatCard icon={<Trophy className="text-yellow-400 w-8 h-8" />} title="Competitions Today" value="24" />
        <StatCard icon={<Code className="text-secondary w-8 h-8" />} title="Total Prize Pool" value="120 AVAX" />
        <StatCard icon={<Users className="text-accent w-8 h-8" />} title="Active Players" value="540" />
      </div>
    </div>
  );
}

function StatCard({ icon, title, value }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="glass-card p-6 flex flex-col items-center justify-center space-y-4"
    >
      {icon}
      <h3 className="text-gray-400 font-medium">{title}</h3>
      <p className="text-3xl font-bold text-white">{value}</p>
    </motion.div>
  );
}

export default Home;
