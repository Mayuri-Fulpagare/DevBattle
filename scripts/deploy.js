const { ethers } = require("hardhat");

async function main() {
  const SkillBet = await ethers.getContractFactory("SkillBet");
  console.log("Deploying SkillBet...");
  
  const skillBet = await SkillBet.deploy();
  await skillBet.waitForDeployment();
  
  console.log("SkillBet deployed to:", await skillBet.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
