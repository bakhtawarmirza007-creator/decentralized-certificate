import { createWalletClient, createPublicClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { hardhat } from "viem/chains";
import fs from "fs";

async function main() {
  const CONTRACT_ADDRESS = "0x5fbdb2315678afecb367f032d93f642f64180aa3";

  const artifactPath = "./artifacts/contracts/CertificateSystem.sol/CertificateSystem.json";
  const { abi } = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  const PRIVATE_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
  const account = privateKeyToAccount(PRIVATE_KEY);

  const walletClient = createWalletClient({
    account,
    chain: hardhat,
    transport: http("http://127.0.0.1:8545")
  });

  const publicClient = createPublicClient({
    chain: hardhat,
    transport: http("http://127.0.0.1:8545")
  });

  console.log("--- Communicating with Deployed Contract ---");

  const studentAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"; 
  const studentName = "Bakhtawar Azhar";
  const role = "Frontend Web Developer Intern";
  const achievements = "Completed Backend Blockchain Module Integration";
  const ipfsUri = "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7m26di89fujz7tth838db"; 

  console.log("Attempting to issue a new certificate...");

  // Send the exact 5 parameters your contract expects
  const issueHash = await walletClient.writeContract({
    address: CONTRACT_ADDRESS,
    abi,
    functionName: "issueCertificate",
    args: [studentAddress, studentName, role, achievements, ipfsUri],
    account
  });

  console.log(`Transaction Sent! Hash: ${issueHash}`);
  await publicClient.waitForTransactionReceipt({ hash: issueHash });
  console.log("🎉 Certificate issued successfully!");

  // Since your contract assigns IDs automatically, let's try reading the first few tokens
  // It's highly likely to be token 1 or token 0 if you restarted your hardhat node.
  const targetTokenId = 1n; 

  console.log(`\nVerifying details for assumed auto-incremented Token ID: ${targetTokenId.toString()}...`);
  
  try {
    const certificateData = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: "verifyCertificate",
      args: [targetTokenId]
    });

    console.log("\n📋 Blockchain Record Found:");
    console.log(certificateData);
  } catch (error) {
    console.log(`\n⚠️ Token ID ${targetTokenId.toString()} failed. Trying Token ID 0 just in case...`);
    
    const certificateData = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi,
      functionName: "verifyCertificate",
      args: [0n]
    });

    console.log("\n📋 Blockchain Record Found at Index 0:");
    console.log(certificateData);
  }
}

main().catch(console.error);