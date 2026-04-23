import { Link } from 'react-router-dom';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { injected } from 'wagmi/connectors';

function Navbar() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();

  return (
    <nav className="glass-card sticky top-0 z-50 rounded-none border-t-0 border-x-0 border-b border-white/10 px-6 py-4">
      <div className="container mx-auto flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold gradient-text tracking-wider">
          SkillBet
        </Link>
        <div className="flex items-center space-x-6">
          <Link to="/lobby" className="hover:text-secondary transition-colors">Lobby</Link>
          {isConnected ? (
            <div className="flex items-center space-x-4">
              <span className="text-sm bg-white/10 px-3 py-1 rounded-full">
                {address?.slice(0, 6)}...{address?.slice(-4)}
              </span>
              <button 
                onClick={() => disconnect()}
                className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button 
              onClick={() => connect({ connector: injected() })}
              className="btn-primary"
            >
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
