import { ethers } from "ethers";
import addresses from "../addresses";

const DEFAULT_RPCS = [
  import.meta.env.VITE_BSC_TESTNET_RPC,
  "https://data-seed-prebsc-1-s1.binance.org:8545",
  "https://bsc-testnet.bnbchain.org",
  "https://bsc-testnet-rpc.publicnode.com",
].filter(Boolean);

const chainId = parseInt(String(addresses.chainId), 16);

let cachedReadProvider = null;

/** JSON-RPC provider for read-only calls (logs, history). Avoids wallet RPC log limits. */
export function getReadProvider() {
  if (!cachedReadProvider) {
    cachedReadProvider = new ethers.JsonRpcProvider(DEFAULT_RPCS[0], chainId);
  }
  return cachedReadProvider;
}

/** Try multiple public RPCs when fetching logs (testnet nodes often prune history). */
export async function withReadProviders(fn) {
  const urls = [...new Set(DEFAULT_RPCS)];
  let lastErr;
  for (const url of urls) {
    try {
      const provider = new ethers.JsonRpcProvider(url, chainId);
      return await fn(provider);
    } catch (err) {
      lastErr = err;
    }
  }
  if (lastErr) throw lastErr;
  return null;
}

/** Poll public BSC RPC for transaction receipt so mobile wallets (Trust Wallet / WalletConnect) don't fail on eth_blockNumber. */
export async function waitForTxReceipt(txHash, timeoutMs = 90000) {
  if (!txHash) return null;
  const provider = getReadProvider();
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const receipt = await provider.getTransactionReceipt(txHash);
      if (receipt) {
        if (receipt.status === 0) {
          throw new Error("Transaction reverted on-chain.");
        }
        return receipt;
      }
    } catch (err) {
      if (err?.message === "Transaction reverted on-chain.") throw err;
    }
    await new Promise((r) => setTimeout(r, 2500));
  }
  throw new Error("Transaction confirmation timed out. Please check BscScan.");
}
