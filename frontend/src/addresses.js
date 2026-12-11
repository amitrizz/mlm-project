import rawAddresses from './addresses.json';

const envCore = (import.meta.env.VITE_CORE_CONTRACT_ADDRESS || '').trim();
const envUsdt = (import.meta.env.VITE_USDT_CONTRACT_ADDRESS || '').trim();
const envChainId = String(import.meta.env.VITE_DEFAULT_CHAIN_ID || '').trim();

const resolvedCore = envCore || rawAddresses.turbovaultCore || rawAddresses.altruvaCore || rawAddresses.sovereignCore;
const resolvedUsdt = envUsdt || rawAddresses.usdt;
const resolvedChainHex = envChainId === '56' ? '0x38' : envChainId === '97' ? '0x61' : rawAddresses.chainId;
const resolvedNetwork = envChainId === '56' ? 'BSC Mainnet' : envChainId === '97' ? 'BSC Testnet' : rawAddresses.network;

const addresses = {
  ...rawAddresses,
  chainId: resolvedChainHex,
  network: resolvedNetwork,
  usdt: resolvedUsdt,
  altruvaCore: resolvedCore,
  turbovaultCore: resolvedCore,
  sovereignCore: resolvedCore
};

const rawAdminList = (import.meta.env.VITE_ADMIN_WALLETS || rawAddresses.adminWallet || '').trim();

export const ADMIN_WALLETS = rawAdminList
  .split(',')
  .map((a) => a.trim().toLowerCase())
  .filter(Boolean);

export default addresses;
