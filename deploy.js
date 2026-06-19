import { createWalletClient, createPublicClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { hardhat } from "viem/chains"; // Changed from localhost to hardhat
import fs from "fs";

async function main() {
  console.log("Deploying CertificateSystem directly via Viem client...");

  // 1. Read the compiled artifacts Hardhat generated earlier
  const artifactPath = "./artifacts/contracts/CertificateSystem.sol/CertificateSystem.json";
  if (!fs.existsSync(artifactPath)) {
    throw new Error("Artifacts not found. Please run 'npx hardhat compile' first.");
  }
  const { abi, bytecode } = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  // 2. Connect to your running local Hardhat node (Account #0 default private key)
  const PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
  const account = privateKeyToAccount(PRIVATE_KEY);

  const walletClient = createWalletClient({
    account,
    chain: hardhat, // Changed from localhost to hardhat
    transport: http("http://127.0.0.1:8545")
  });

  const publicClient = createPublicClient({
    chain: hardhat, // Changed from localhost to hardhat
    transport: http("http://127.0.0.1:8545")
  });

  // 3. Deploy the contract bytecode
  const hash = await walletClient.deployContract({
    abi,
    bytecode,
    account
  });

  console.log(`Transaction submitted! Hash: ${hash}`);
  console.log("Waiting for block confirmation...");

  // 4. Get the deployed contract address
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  console.log(`\n🎉 Success! CertificateSystem deployed to: ${receipt.contractAddress}`);
}

main().catch(console.error);