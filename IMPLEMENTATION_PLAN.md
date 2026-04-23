# SkillBet – Decentralized Skill Competition Platform

Build a full-stack dApp on Avalanche where players stake AVAX, compete in skill challenges (Quiz, Debug), and winners receive automatic payouts via smart contract.

## User Review Required

> [!IMPORTANT]
> **Network Choice**: We'll deploy to **Avalanche Fuji Testnet** for the hackathon demo. This means free test AVAX from the faucet — no real money needed. Judges see the same blockchain flow.

> [!IMPORTANT]
> **Game Modes for MVP**: Building **2 modes** live — **Quiz Mode** and **Debug Mode**. The other modes (DSA, Jailbreaker) will be shown as "Coming Soon" in the UI and pitched as roadmap.

> [!WARNING]
> **API Keys Required**: You'll need:
> - A MetaMask wallet with Fuji testnet AVAX (free from [faucet](https://faucet.avax.network/))
> - (Optional) Judge0 RapidAPI key if we add the DSA mode
> - (Optional) OpenAI API key if we add the Jailbreaker mode
> 
> **For MVP, Quiz + Debug modes work entirely client-side — no external API keys needed.**

---

## Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Smart Contract** | Solidity 0.8.24 + Hardhat | EVM-compatible, proven toolchain for Avalanche C-Chain |
| **Frontend** | Vite + React 18 + TailwindCSS | Fast HMR, modern stack, rapid UI development |
| **Wallet** | Wagmi v2 + Viem | Industry standard React hooks for wallet connect |
| **Chain** | Avalanche Fuji Testnet (Chain ID 43113) | Free test AVAX, same UX as mainnet |
| **Database** | Firebase Firestore | Free tier, real-time updates for leaderboard |
| **Styling** | TailwindCSS + Framer Motion | Rapid premium UI with animations |

---

## Proposed Changes

### 1. Smart Contract — `SkillBet.sol`

The core smart contract handles all financial logic on-chain for full transparency.

#### [NEW] [contracts/SkillBet.sol](file:///c:/Users/dell/Desktop/DevBattle/contracts/SkillBet.sol)

```solidity
// Key functions:
createCompetition(string gameType, uint256 entryFee, uint256 maxPlayers)
joinCompetition(uint256 compId) payable
declareWinner(uint256 compId, address winner) → auto-transfers prize pool
getCompetition(uint256 compId) → view function
```

**Design decisions:**
- `createCompetition` — Organizer sets game type, entry fee, max players. Creates a struct stored on-chain.
- `joinCompetition` — Player sends exact `entryFee` in AVAX. Contract holds funds in escrow. Emits `PlayerJoined` event.
- `declareWinner` — Only the competition creator (organizer) can call this. Transfers **95% of pool to winner**, **5% platform fee** to contract owner. Emits `WinnerDeclared` event.
- Events: `CompetitionCreated`, `PlayerJoined`, `WinnerDeclared` — frontend listens via WebSocket.
- Guard: ReentrancyGuard from OpenZeppelin for security.

#### [NEW] [hardhat.config.js](file:///c:/Users/dell/Desktop/DevBattle/hardhat.config.js)
Configured for Avalanche Fuji testnet with Solidity 0.8.24, evmVersion: "cancun".

#### [NEW] [scripts/deploy.js](file:///c:/Users/dell/Desktop/DevBattle/scripts/deploy.js)
Deployment script that deploys SkillBet contract and logs the address.

#### [NEW] [test/SkillBet.test.js](file:///c:/Users/dell/Desktop/DevBattle/test/SkillBet.test.js)
Unit tests: create competition, join, declare winner, payout verification, edge cases.

---

### 2. Frontend — React + Vite App

#### Project Structure
```
src/
├── main.jsx                 # Entry point
├── App.jsx                  # Router + Wagmi providers
├── config/
│   └── wagmi.js             # Wagmi + Avalanche Fuji config
├── contracts/
│   └── SkillBet.json        # ABI + deployed address
├── pages/
│   ├── Home.jsx             # Landing page with live stats
│   ├── Lobby.jsx            # Competition list (cards)
│   ├── JoinCompetition.jsx  # Wallet connect + stake
│   ├── GamePlay.jsx         # Quiz / Debug game screen
│   ├── Results.jsx          # Winner announcement
│   └── Leaderboard.jsx      # Top winners table
├── components/
│   ├── Navbar.jsx           # Navigation + wallet status
│   ├── CompetitionCard.jsx  # Card for lobby list
│   ├── WalletButton.jsx     # Connect/disconnect wallet
│   ├── QuizGame.jsx         # Quiz mode component
│   ├── DebugGame.jsx        # Debug mode component
│   ├── Timer.jsx            # Countdown timer
│   ├── LivePoolDisplay.jsx  # Real-time pool info
│   └── Footer.jsx           # Footer
├── data/
│   ├── quizQuestions.json   # Quiz question bank
│   └── debugChallenges.json # Debug challenge bank
├── hooks/
│   └── useSkillBet.js       # Custom hook for contract interactions
└── utils/
    └── helpers.js           # Address truncation, formatting
```

---

#### Screen-by-Screen Breakdown

##### [NEW] Home Page (`pages/Home.jsx`)
- **Hero section**: Bold gradient headline "Stake Your Skills, Win Crypto" with animated background particles
- **CTA buttons**: "Create Competition" + "Join Competition" + "View Leaderboard"
- **Live stats bar**: Animated counters — Competitions Today, Total Prize Pools, Active Players
- **How It Works**: 3-step visual (Connect Wallet → Join & Stake → Win Rewards)
- **Design**: Dark theme, vibrant purple/cyan gradients, glassmorphism cards

##### [NEW] Competition Lobby (`pages/Lobby.jsx`)
- **Grid of CompetitionCards**: Each card shows title, game type badge, entry fee, players joined (progress bar), prize pool, "Join Now" button
- **Filter bar**: Filter by game type (Quiz / Debug / All)
- **Real-time updates**: Cards update as players join (via contract events)
- **Create Competition button**: Opens modal to create new competition

##### [NEW] Join Competition (`pages/JoinCompetition.jsx`)
- **Competition details panel**: Entry fee, current pool, slots remaining, game type
- **Wallet status**: Shows connected wallet + balance  
- **"Stake & Join" button**: Calls `joinCompetition()` on smart contract
- **Transaction status**: Loading spinner → success confirmation with tx hash

##### [NEW] Game Play (`pages/GamePlay.jsx`)
- Routes to either `QuizGame` or `DebugGame` component based on competition type
- **Timer bar** at top (30s per question for Quiz, 5min for Debug)
- **Score tracker** in sidebar

##### [NEW] Quiz Mode (`components/QuizGame.jsx`)
- Multiple choice questions (4 options) from `quizQuestions.json`
- 10 questions, 30 seconds each
- Visual feedback: correct (green glow) / incorrect (red shake)
- Auto-advance to next question
- Score = correct answers × speed bonus
- Question bank: DSA, Web Dev, Blockchain, CS fundamentals

##### [NEW] Debug Mode (`components/DebugGame.jsx`)
- Shows buggy code snippet in a syntax-highlighted editor (Monaco/CodeMirror)
- Player identifies and fixes the bug
- 5 challenges, 60 seconds each
- Auto-submit on timer expiry
- Score = bugs fixed correctly × time remaining bonus

##### [NEW] Results Page (`pages/Results.jsx`)
- 🎉 Confetti animation on winner screen
- Winner wallet address (truncated)
- Prize won amount
- Transaction link → Avalanche Explorer (Snowtrace)
- "Back to Lobby" button
- Animated AVAX token visual

##### [NEW] Leaderboard (`pages/Leaderboard.jsx`)
- Table: Rank, Wallet, Competitions Won, Total Earnings
- Data from Firebase Firestore (updated after each competition)
- Top 3 get special crown/medal badges
- Filter: Today / This Week / All Time

---

### 3. Game Engine

#### [NEW] Quiz Question Bank (`src/data/quizQuestions.json`)
- 50+ questions across categories: DSA, Web Dev, Blockchain, Database, OS
- Each question: `{ question, options[4], correctIndex, category, difficulty }`

#### [NEW] Debug Challenges (`src/data/debugChallenges.json`)
- 20+ buggy code snippets in JavaScript/Python
- Each challenge: `{ title, buggyCode, correctCode, hint, language }`

#### Scoring Logic (client-side for MVP)
- **Quiz**: `score = correctAnswers * 100 + timeBonus` (faster = more points)
- **Debug**: `score = bugsFixed * 200 + timeBonus`
- After game ends, frontend calls `declareWinner()` on smart contract with highest scorer's address

> [!NOTE]
> For hackathon MVP, scoring is client-side. In production, this would move to a secure backend to prevent cheating. We'll mention this in the pitch as a "future enhancement."

---

### 4. Firebase Integration

#### [NEW] `src/config/firebase.js`
- Initialize Firebase with Firestore
- Collections:
  - `competitions` — Metadata mirror of on-chain data (for fast queries)
  - `scores` — Player scores per competition
  - `leaderboard` — Aggregated wins/earnings per wallet

---

## Architecture Diagram

```mermaid
graph TB
    subgraph Frontend["Frontend (React + Vite)"]
        UI[UI Screens] --> Wagmi[Wagmi Hooks]
        UI --> GameEngine[Game Engine]
        GameEngine --> Quiz[Quiz Mode]
        GameEngine --> Debug[Debug Mode]
    end
    
    subgraph Blockchain["Avalanche Fuji Testnet"]
        SC[SkillBet.sol]
        SC --> Create[createCompetition]
        SC --> Join[joinCompetition]
        SC --> Winner[declareWinner]
        SC --> Payout[Auto Payout 95%]
    end
    
    subgraph Backend["Firebase"]
        FS[Firestore]
        FS --> LB[Leaderboard]
        FS --> Scores[Score History]
    end
    
    Wagmi <-->|Read/Write| SC
    UI -->|Save Scores| FS
    SC -->|Events| UI
```

---

## 42-Hour Timeline

| Phase | Hours | Tasks |
|-------|-------|-------|
| **Phase 1: Foundation** | 0–6h | Smart contract (write + test + deploy to Fuji), Vite project setup, Wagmi config, TailwindCSS theme |
| **Phase 2: Core UI** | 6–16h | Home page, Lobby, Join screen, Navbar, WalletButton, CompetitionCard |
| **Phase 3: Game Engine** | 16–26h | Quiz mode + Debug mode + Timer + Scoring logic |
| **Phase 4: Integration** | 26–34h | Connect UI → smart contract (create/join/declareWinner), Results page, Firebase leaderboard |
| **Phase 5: Polish** | 34–40h | Animations, confetti, live pool display, responsive design, edge cases |
| **Phase 6: Demo Prep** | 40–42h | Demo script rehearsal, README, deployment |

---

## Open Questions

> [!IMPORTANT]
> **TailwindCSS**: Your spec says React + Tailwind. I'll use **TailwindCSS v3** with the Vite plugin. Confirm this is OK, or would you prefer vanilla CSS?

> [!IMPORTANT]
> **Firebase vs Local Storage**: For the hackathon, do you want Firebase Firestore for the leaderboard (requires a Firebase project setup), or should I use **localStorage** to keep it simple and dependency-free?

> [!IMPORTANT]
> **Team Size**: How many people are on your team? This affects how we parallelize work (e.g., one person on smart contract, another on frontend).

> [!IMPORTANT]
> **Demo Wallets**: For the hackathon demo, we'll need 3 MetaMask wallets with Fuji test AVAX. Have you set these up, or should I include instructions?

---

## Verification Plan

### Automated Tests
1. **Smart Contract**: `npx hardhat test` — unit tests for all contract functions
2. **Frontend build**: `npm run build` — ensure zero build errors
3. **Contract deploy**: `npx hardhat run scripts/deploy.js --network fuji` — verify deployment

### Manual Verification
1. **Full demo flow**: Create competition → 3 wallets join → play quiz → winner auto-paid → leaderboard updates
2. **Snowtrace verification**: Check all transactions on Avalanche Explorer
3. **Responsive design**: Test on desktop + mobile viewport
4. **Edge cases**: Join full competition, insufficient balance, disconnect mid-game

### Browser Testing
- Connect MetaMask → verify wallet shows in UI
- Stake AVAX → verify transaction confirmation
- Complete quiz → verify score calculation
- Winner payout → verify balance change in MetaMask
