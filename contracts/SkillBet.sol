// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract SkillBet is ReentrancyGuard {
    address public owner;
    
    struct Competition {
        uint256 id;
        string gameType;
        uint256 entryFee;
        uint256 maxPlayers;
        address creator;
        address[] players;
        uint256 currentPool;
        bool isActive;
        address winner;
    }
    
    mapping(uint256 => Competition) public competitions;
    uint256 public competitionCount;
    
    event CompetitionCreated(uint256 indexed compId, string gameType, uint256 entryFee, uint256 maxPlayers, address creator);
    event PlayerJoined(uint256 indexed compId, address indexed player, uint256 currentPool);
    event WinnerDeclared(uint256 indexed compId, address indexed winner, uint256 prizeAmount);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    constructor() {
        owner = msg.sender;
    }
    
    function createCompetition(string memory _gameType, uint256 _entryFee, uint256 _maxPlayers) external {
        require(_maxPlayers > 1, "Must have at least 2 players");
        
        competitionCount++;
        Competition storage comp = competitions[competitionCount];
        comp.id = competitionCount;
        comp.gameType = _gameType;
        comp.entryFee = _entryFee;
        comp.maxPlayers = _maxPlayers;
        comp.creator = msg.sender;
        comp.currentPool = 0;
        comp.isActive = true;
        
        emit CompetitionCreated(competitionCount, _gameType, _entryFee, _maxPlayers, msg.sender);
    }
    
    function joinCompetition(uint256 _compId) external payable nonReentrant {
        Competition storage comp = competitions[_compId];
        require(comp.isActive, "Competition is not active");
        require(comp.players.length < comp.maxPlayers, "Competition is full");
        require(msg.value == comp.entryFee, "Incorrect entry fee");
        
        // Prevent duplicate joining in a simple way
        for(uint i=0; i<comp.players.length; i++) {
            require(comp.players[i] != msg.sender, "Already joined");
        }
        
        comp.players.push(msg.sender);
        comp.currentPool += msg.value;
        
        emit PlayerJoined(_compId, msg.sender, comp.currentPool);
    }
    
    function declareWinner(uint256 _compId, address _winner) external nonReentrant {
        Competition storage comp = competitions[_compId];
        require(comp.isActive, "Competition already finished");
        require(msg.sender == comp.creator || msg.sender == owner, "Only creator or owner can declare winner");
        
        // Verify winner is a player
        bool isPlayer = false;
        for(uint i=0; i<comp.players.length; i++) {
            if(comp.players[i] == _winner) {
                isPlayer = true;
                break;
            }
        }
        require(isPlayer, "Winner must be a player in the competition");
        
        comp.isActive = false;
        comp.winner = _winner;
        
        uint256 totalPool = comp.currentPool;
        require(totalPool > 0, "No funds to distribute");
        
        uint256 platformFee = (totalPool * 5) / 100;
        uint256 prizePool = totalPool - platformFee;
        
        // Transfer prize to winner
        (bool successWinner, ) = payable(_winner).call{value: prizePool}("");
        require(successWinner, "Transfer to winner failed");
        
        // Transfer fee to owner
        (bool successOwner, ) = payable(owner).call{value: platformFee}("");
        require(successOwner, "Transfer to owner failed");
        
        emit WinnerDeclared(_compId, _winner, prizePool);
    }
    
    function getCompetition(uint256 _compId) external view returns (Competition memory) {
        return competitions[_compId];
    }
}
