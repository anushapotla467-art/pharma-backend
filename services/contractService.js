import { ethers } from "ethers";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

// Load ABI
const abi = JSON.parse(fs.readFileSync("./PharmaTraceSecureABI.json", "utf8"));

// Setup provider and signer
const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// Create contract instance
const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);

// ✅ Export both contract and wallet
export { contract, wallet };
