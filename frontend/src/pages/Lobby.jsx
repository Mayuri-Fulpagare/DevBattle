import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const mockCompetitions = [
  { id: 1, type: 'Quiz', title: 'Blockchain Basics', fee: '0.1', currentPool: '0.5', players: 5, maxPlayers: 10, timeStr: 'Ends in 2h' },
  { id: 2, type: 'Debug', title: 'Smart Contract Audit', fee: '1.0', currentPool: '15.0', players: 15, maxPlayers: 20, timeStr: 'Ends in 5h' },
  { id: 3, type: 'Quiz', title: 'Solidity Expert', fee: '0.5', currentPool: '4.5', players: 9, maxPlayers: 10, timeStr: 'Starting soon' },
];

function Lobby() {
  const [filter, setFilter] = useState('All');
  
  const filteredComps = mockCompetitions.filter(c => filter === 'All' || c.type === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <h2 className="text-3xl font-bold">Competition Lobby</h2>
        <div className="flex space-x-2">
          {['All', 'Quiz', 'Debug'].map(f => (
            <button 
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === f ? 'bg-primary text-white' : 'bg-white/5 hover:bg-white/10'}`}
            >
              {f}
            </button>
          ))}
          <button className="btn-primary ml-4 shadow-none">Create Competition</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredComps.map((comp, idx) => (
          <motion.div 
            key={comp.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-card p-6 flex flex-col space-y-4 relative overflow-hidden group"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary"></div>
            
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-secondary bg-secondary/10 px-2 py-1 rounded-full">
                  {comp.type}
                </span>
                <h3 className="text-xl font-bold mt-2">{comp.title}</h3>
              </div>
              <span className="text-sm text-gray-400">{comp.timeStr}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 my-2">
              <div className="bg-white/5 rounded-lg p-3">
                <span className="block text-xs text-gray-400">Entry Fee</span>
                <span className="font-semibold text-white">{comp.fee} AVAX</span>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <span className="block text-xs text-gray-400">Prize Pool</span>
                <span className="font-semibold text-accent">{comp.currentPool} AVAX</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-gray-400">
                <span>Players Joined</span>
                <span>{comp.players} / {comp.maxPlayers}</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-primary to-accent h-2 rounded-full" 
                  style={{ width: `${(comp.players / comp.maxPlayers) * 100}%` }}
                ></div>
              </div>
            </div>

            <Link to={`/join/${comp.id}`} className="btn-primary w-full text-center mt-2 group-hover:shadow-[0_0_20px_rgba(108,43,217,0.4)]">
              Join Now
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default Lobby;
