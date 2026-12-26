/**
 * 🌐 TURBOVAULT GLOBAL PROTOCOL (v4.4 — The Royal VIP Edition)
 * 100% P2P Instant Split on BNB Smart Chain (BSC) in USDT (BEP-20)
 * Featuring 10% Hidden Admin Cut, 13% Fixed Direct Reward, 77% Balance Pools,
 * 40-Level Depth, 15 Up/10 Down Globaline, Smart Compounding, and Royal Throne.
 */

export const PROTOCOL_NAME = "TurboVault Global";
export const PROTOCOL_FULL_NAME = "TurboVault Global Protocol (v4.4 — The Royal VIP Edition)";
export const PROTOCOL_DOMAIN = "turbovaultglobal.live";
export const PROTOCOL_EDITION = "The Royal VIP Edition";
export const BLOCKCHAIN_NETWORK = "BNB Smart Chain (BSC)";
export const TOKEN_STANDARD = "USDT (BEP-20)";
export const GAS_FEE_ASSET = "BNB";

export const ADMIN_CUT_PCT = 10;
export const COMMUNITY_DIST_PCT = 90;
export const DIRECT_REWARD_PCT = 13;
export const BALANCE_POOL_PCT = 77;

// Genesis Setup: Admin Triangle Chain (Top 3 Hardcoded IDs)
export const GENESIS_ADMIN_TRIANGLE = [
  { id: 1, label: "Admin Apex Master #1", address: "0x89A3B56f2B11c6d328F50EcB75FaCeB0F9C11111" },
  { id: 2, label: "Admin Left Core #2", address: "0x44D211F9C01b7a54B4B929a0F1C5F07122222222" },
  { id: 3, label: "Admin Right Core #3", address: "0x98EE44B1D0f5e14d31B91738CaC88d4033333333" }
];

// Sequential Packages ($25 to $1,000) — 50% Up + 50% Down of Level Depth
export const PROTOCOL_PACKAGES = [
  { val: 25, label: "STARTER PACK 🎖️", tier: "STARTER PACK 🎖️", color: "#38bdf8", roiCap: 50, hardCap3X: 75, monolineReach: "5 Up + 5 Down", maxDepth: 10 },
  { val: 50, label: "BRONZE PRO", tier: "BRONZE PRO", color: "#fb923c", roiCap: 100, hardCap3X: 150, monolineReach: "7 Up + 8 Down", maxDepth: 15 },
  { val: 100, label: "SILVER MATRIX", tier: "SILVER MATRIX", color: "#cbd5e1", roiCap: 200, hardCap3X: 300, monolineReach: "10 Up + 10 Down", maxDepth: 20 },
  { val: 200, label: "GOLD ELITE", tier: "GOLD ELITE", color: "#ffd700", roiCap: 400, hardCap3X: 600, monolineReach: "12 Up + 13 Down", maxDepth: 25 },
  { val: 500, label: "PLATINUM TITAN", tier: "PLATINUM TITAN", color: "#e2e8f0", roiCap: 1000, hardCap3X: 1500, monolineReach: "15 Up + 15 Down", maxDepth: 30 },
  { val: 1000, label: "DIAMOND EMPEROR 👑", tier: "DIAMOND EMPEROR 👑", color: "#60a5fa", roiCap: 2000, hardCap3X: 3000, monolineReach: "20 Up + 20 Down", maxDepth: 40 }
];

// Package-Wise Globaline Reach Tiers (50% Uplines + 50% Direct Earns According to Package)
export const GLOBALINE_PACKAGE_TIERS = [
  { pkg: 25, label: "$25 Package", up: 5, down: 5, total: 10, reach: "5 Up + 5 Directs" },
  { pkg: 50, label: "$50 Package", up: 7, down: 8, total: 15, reach: "7 Up + 8 Directs" },
  { pkg: 100, label: "$100 Package", up: 10, down: 10, total: 20, reach: "10 Up + 10 Directs" },
  { pkg: 200, label: "$200 Package", up: 12, down: 13, total: 25, reach: "12 Up + 13 Directs" },
  { pkg: 500, label: "$500 Package", up: 15, down: 15, total: 30, reach: "15 Up + 15 Directs" },
  { pkg: 1000, label: "$1,000 Package", up: 20, down: 20, total: 40, reach: "20 Up + 20 Directs (Max)" }
];

export const getGlobalineReach = (pkgUSD) => {
  const pkg = Number(pkgUSD || 0);
  if (pkg < 25) return { up: 0, down: 0, total: 0, reach: "0 Up + 0 Directs (Inactive)" };
  if (pkg < 50) return { up: 5, down: 5, total: 10, reach: "5 Up + 5 Directs" };
  if (pkg < 100) return { up: 7, down: 8, total: 15, reach: "7 Up + 8 Directs" };
  if (pkg < 200) return { up: 10, down: 10, total: 20, reach: "10 Up + 10 Directs" };
  if (pkg < 500) return { up: 12, down: 13, total: 25, reach: "12 Up + 13 Directs" };
  if (pkg < 1000) return { up: 15, down: 15, total: 30, reach: "15 Up + 15 Directs" };
  return { up: 20, down: 20, total: 40, reach: "20 Up + 20 Directs" };
};

// Package Depth Matrix Table
export const PACKAGE_DEPTH_MATRIX = [
  { pkg: 25, depth: 10, label: "$25 Package", unlocked: "10 Levels Deep" },
  { pkg: 50, depth: 15, label: "$50 Package", unlocked: "15 Levels Deep" },
  { pkg: 100, depth: 20, label: "$100 Package", unlocked: "20 Levels Deep" },
  { pkg: 200, depth: 25, label: "$200 Package", unlocked: "25 Levels Deep" },
  { pkg: 500, depth: 30, label: "$500 Package", unlocked: "30 Levels Deep" },
  { pkg: 1000, depth: 40, label: "$1,000 Package", unlocked: "40 Levels Deep" }
];

// 5 Elite Balance Pools (100% split of 77% Pool Base, after 10% Admin & 13% Direct)
export const COMMUNITY_POOLS = [
  {
    id: "roi",
    name: "Daily Growth ROI Pool",
    splitPct: 30,
    netPct: 23.10,
    capMultiplier: null, // Unlimited
    description: "Unlimited passive income. First 10 days 1% daily, then 0.5% daily if < 3 directs (or 1% daily with 3+ directs).",
    rules: {
      initialDailyRate: 1.0,
      initialDays: 10,
      postDaysDailyRate: 0.5,
      directsRequiredForFullRate: 3,
      withdrawalSplit: { cash: 50, reinvest: 50 },
      directsRequiredForWithdrawal: 0
    }
  },
  {
    id: "velocity",
    name: "Velocity Matrix Level Pool",
    splitPct: 30,
    netPct: 23.10,
    releaseDelayDays: 10,
    description: "Held for 10 days after buy, then distributed 50% UP (fixed upline chain) + 50% DOWN (1/n per level where n = down levels; split equally among users at each level).",
    levels: [
      { level: "1 (Direct)", pct: 13, reqDirects: 0, note: "13% Fixed Direct Reward (Instant)" },
      { level: "$25 (10L)", pct: "5 Up + 5 Down", reqDirects: 0, note: "10-Day Release: 50% Up (5L) + 50% Down (1/5 per level)" },
      { level: "$50 (15L)", pct: "7 Up + 8 Down", reqDirects: 1, note: "10-Day Release: 50% Up (7L) + 50% Down (1/8 per level)" },
      { level: "$100 (20L)", pct: "10 Up + 10 Down", reqDirects: 2, note: "10-Day Release: 50% Up (10L) + 50% Down (1/10 per level)" },
      { level: "$200 (25L)", pct: "12 Up + 13 Down", reqDirects: 2, note: "10-Day Release: 50% Up (12L) + 50% Down (1/13 per level)" },
      { level: "$500 (30L)", pct: "15 Up + 15 Down", reqDirects: 3, note: "10-Day Release: 50% Up (15L) + 50% Down (1/15 per level)" },
      { level: "$1,000 (40L)", pct: "20 Up + 20 Down", reqDirects: 3, note: "10-Day Release: 50% Up (20L) + 50% Down (1/20 per level)" }
    ]
  },
  {
    id: "monoline",
    name: "Globaline Single Line Pool",
    splitPct: 25,
    netPct: 19.25,
    description: "Global queue (Globaline). 50% Up + 50% Down of package depth: up to 20 active Uplines + 20 active Downlines (40 wallets max).",
    reachUpline: 20,
    reachDownline: 20,
    ratePerWalletPct: 1.0
  },
  {
    id: "cashback",
    name: "3-Direct Fast Cashback",
    splitPct: 10,
    netPct: 7.70,
    description: "Sponsor 3 active directs within 72 hours of ID activation to receive 7.70% instant cashback.",
    windowHours: 72,
    directsRequired: 3,
    refundPct: 7.70
  },
  {
    id: "fomo",
    name: "Jackpot & 1-in-5 Coupon Vault",
    splitPct: 5,
    netPct: 3.85,
    description: "Added to fomoJackpotPool. Users earn 1 Free Wheel Spin for every 3 active direct referrals (win up to $5 USDT) + 24-hour Jackpot.",
    countdownHours: 24,
    lastPaidSharePct: 70,
    lastPaidSpots: 50,
    topSponsorsSharePct: 30,
    topSponsorsSpots: 3,
    directsPerFreeSpin: 3
  }
];

// Leader Retention & Growth Hooks (30-Day Window)
export const LEADER_MECHANISMS = {
  speedDecay: {
    inactivityDays: 30, // 30-day window
    normalSpeedPct: 100,
    decayedSpeedPct: 10,
    description: "If 0 directs in 30 days, withdrawal speed drops from 50% to 10%. 1 new direct resets to 100%."
  },
  activeDirectMaintenance: {
    periodDays: 30,
    standardRatio: "70% Cash / 30% Reinvest",
    inactivityRatio: "50% Cash / 50% Reinvest",
    requirement: "1 active direct or team volume maintenance every 30 days"
  },
  dynamicOverride: {
    tier1: { directs: "4 – 10 Directs", overridePct: 5, label: "5% Infinity Override" },
    tier2: { directs: "11 – 25 Directs", overridePct: 7, label: "7% Infinity Override" },
    tier3: { directs: "26+ Directs", overridePct: 10, label: "10% Master Leader Royalty" }
  },
  smartCompounding: {
    enabled: true,
    description: "Auto-reinvested portion directly expands activePackageUSD, auto-upgrading package tier and unlocking deeper matrix levels up to 40 levels."
  },
  vipQueueJump: {
    reqDirectsIn30Days: 3,
    rebirthSlot: "VIP Fast-Track Slot at top of global processing"
  }
};

// Royal Throne Leaderboard Ranks
export const ROYAL_RANKS = [
  {
    rank: 1,
    title: "Emperor Sovereign Throne",
    tag: "SAMRAT · CROWN #1",
    crown: "👑",
    crownColor: "#ffd700",
    glowClass: "emperor-glow",
    perk: "Royal Crown Honors + Permanent Royal Hall of Fame"
  },
  {
    rank: 2,
    title: "Grand Crown Prince",
    tag: "ROYAL PRINCE · #2",
    crown: "🥈",
    crownColor: "#e0e7ff",
    glowClass: "prince-glow",
    perk: "VIP Fast-Track Priority + Sovereign Badge"
  },
  {
    rank: 3,
    title: "Royal Grand Duke",
    tag: "GRAND DUKE · #3",
    crown: "🥉",
    crownColor: "#f59e0b",
    glowClass: "duke-glow",
    perk: "Daily Jackpot Share + Grand Duke Crest"
  },
  {
    rank: 4,
    title: "Sovereign Marquis",
    tag: "MARQUIS · #4",
    crown: "🎖️",
    crownColor: "#00e5ff",
    glowClass: "marquis-glow",
    perk: "VIP Fast-Track Rebirth Slot"
  },
  {
    rank: 5,
    title: "Royal Commander",
    tag: "COMMANDER · #5",
    crown: "⚔️",
    crownColor: "#10b981",
    glowClass: "commander-glow",
    perk: "Priority Queue Dividend"
  }
];

// Unlimited Earning Rules (No 200% / 300% Cap)
export const HARD_CAP_RULES = {
  multiplier: null, // Unlimited Working Earnings
  overflowAction: "Unlimited Working & Network Earning",
  rebirthAction: "Smart Compounding auto-reinvests withdrawal portions into the 5 community pools"
};

// Withdrawal & Reinvestment Rules
export const WITHDRAWAL_RULES = {
  minWithdrawalUSD: 5,
  quantumRoi: {
    teamRequirement: 0,
    cashPct: 50,
    reinvestPct: 50
  },
  workingNetwork: {
    requiredDirectsToUnlock: 3,
    standardSplit: { cash: 70, reinvest: 30 },
    decayedSplit: { cash: 50, reinvest: 50 }
  }
};

// Simulated Real-Time Global Queue Stream Feed
export const LIVE_STREAM_BLOCK = {
  blockNumber: 4892011,
  totalActiveWallets: 14892,
  monolineDepth: 84210,
  dailyTurnoverUSD: 342800,
  initialTicker: [
    { id: 1, wallet: "0x7F8C...31A2", action: "Joined Package: $1,000", detail: "Triggered 5-Pool Split (15% Hidden Admin Reserve Cut + 85% P2P Split)" },
    { id: 2, wallet: "0x3B91...99E4", action: "Re-Birth Loop Triggered", detail: "3X Limit Reached ($3,000) ➔ Spawned New ID at Globaline Bottom Index (VIP Fast-Track)" },
    { id: 3, wallet: "0x112A...55C8", action: "Globaline Nexus Yield Claimed", detail: "Claimed 2% each from Upper 10 / Lower 5 Active Wallets" },
    { id: 4, wallet: "0x98EE...44B1", action: "VIP Ghost Slot Expired", detail: "Unpaid VIP Position deleted after 10-minute timer" },
    { id: 5, wallet: "0x44D2...11F9", action: "Velocity Matrix Payout", detail: "Level 1 (13%) credited instantly to sponsor" },
    { id: 6, wallet: "0x66C3...77B5", action: "3-Direct Fast Cashback Achieved", detail: "3 Directs verified ➔ 7.70% Cashback ($38.50) Issued" }
  ]
};
