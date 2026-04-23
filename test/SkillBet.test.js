const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SkillBet", function () {
  let SkillBet, skillBet, owner, addr1, addr2, addr3;

  beforeEach(async function () {
    [owner, addr1, addr2, addr3] = await ethers.getSigners();
    SkillBet = await ethers.getContractFactory("SkillBet");
    skillBet = await SkillBet.deploy();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await skillBet.owner()).to.equal(owner.address);
    });
  });

  describe("Competitions", function () {
    it("Should create a competition", async function () {
      await skillBet.connect(addr1).createCompetition("Quiz", ethers.parseEther("1"), 3);
      const comp = await skillBet.competitions(1);
      
      expect(comp.id).to.equal(1);
      expect(comp.gameType).to.equal("Quiz");
      expect(comp.entryFee).to.equal(ethers.parseEther("1"));
      expect(comp.maxPlayers).to.equal(3);
      expect(comp.creator).to.equal(addr1.address);
      expect(comp.isActive).to.equal(true);
    });

    it("Should allow players to join and then declare winner", async function () {
      // Create Competition
      await skillBet.connect(addr1).createCompetition("Debug", ethers.parseEther("1"), 2);
      
      // Join Competition
      await skillBet.connect(addr2).joinCompetition(1, { value: ethers.parseEther("1") });
      await skillBet.connect(addr3).joinCompetition(1, { value: ethers.parseEther("1") });
      
      const comp = await skillBet.competitions(1);
      expect(comp.currentPool).to.equal(ethers.parseEther("2"));
      
      // Check balances before
      const addr2BalanceBefore = await ethers.provider.getBalance(addr2.address);
      
      // Declare Winner (addr2 won). Creator is addr1
      await skillBet.connect(addr1).declareWinner(1, addr2.address);
      
      // Check pool payout (95% to winner, 5% to owner)
      const expectedPrize = ethers.parseEther("2") * 95n / 100n;
      const addr2BalanceAfter = await ethers.provider.getBalance(addr2.address);
      
      expect(addr2BalanceAfter - addr2BalanceBefore).to.equal(expectedPrize);
    });
  });
});
