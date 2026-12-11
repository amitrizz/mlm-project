const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying OmniNexusCore with deployer:", deployer.address);

  const usdtAddress =
    process.env.USDT_ADDRESS || "0x58cAC009A976D2f7C891170F32877c070B3dF117";
  const adminMasterWallet =
    process.env.ADMIN_MASTER_WALLET ||
    "0xb4f76803C43Bf84E249E0EC15c7545701F5FeD63";

  console.log("Using USDT:", usdtAddress);
  console.log("Using Admin Master Wallet:", adminMasterWallet);

  const OmniNexusCore = await hre.ethers.getContractFactory("OmniNexusCore");
  const core = await OmniNexusCore.deploy(usdtAddress, adminMasterWallet);
  await core.waitForDeployment();

  const coreAddress = await core.getAddress();
  console.log("OmniNexusCore deployed to:", coreAddress);

  const network = await hre.ethers.provider.getNetwork();
  const chainIdHex = "0x" + network.chainId.toString(16);

  const addresses = {
    chainId: chainIdHex,
    network:
      network.chainId === 56n
        ? "BSC Mainnet"
        : network.chainId === 97n
        ? "BSC Testnet"
        : "Localhost",
    usdt: usdtAddress,
    altruvaCore: coreAddress,
    turbovaultCore: coreAddress,
    adminWallet: adminMasterWallet,
    tokenSymbol: "USDT",
    currency: "USDT"
  };

  const outPath = path.join(__dirname, "..", "frontend", "src", "addresses.json");
  fs.writeFileSync(outPath, JSON.stringify(addresses, null, 2));
  console.log("Updated frontend/src/addresses.json ->", coreAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
