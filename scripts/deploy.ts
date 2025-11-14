import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  const IdentityRegistry = await ethers.getContractFactory("IdentityRegistry");
  const registry = await IdentityRegistry.deploy();
  await registry.waitForDeployment();

  console.log("IdentityRegistry:", await registry.getAddress());

  // ✅ give deployer admin (if your contract doesn't already in constructor)
  const DEFAULT_ADMIN_ROLE = await registry.DEFAULT_ADMIN_ROLE?.().catch(() => null);
  if (DEFAULT_ADMIN_ROLE) {
    const tx = await registry.grantRole(DEFAULT_ADMIN_ROLE, deployer.address);
    await tx.wait();
  }

  // ✅ give deployer the ISSUER_ROLE so the UI button works
  const ISSUER_ROLE = await registry.ISSUER_ROLE();
  const tx2 = await registry.grantRole(ISSUER_ROLE, deployer.address);
  await tx2.wait();

  console.log("Granted ISSUER_ROLE to:", deployer.address);
}

main().catch((e) => { console.error(e); process.exit(1); });
