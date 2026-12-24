export const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address owner) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 value) returns (bool)",
  "function transfer(address to, uint256 value) returns (bool)",
  "function transferFrom(address from, address to, uint256 value) returns (bool)",
  "function mint(address to, uint256 amount)"
];

// TURBOVAULT GLOBAL Protocol (v4.4 — The Royal VIP Edition) Core ABI
export const TURBOVAULT_CORE_ABI = [
  // Events
  "event Registered(address indexed user, address indexed referrer, uint256 globalIndex, uint256 packageUSD)",
  "event PackageActivated(address indexed user, uint256 packageUSD, bool isRebirth)",
  "event QuantumRoiBoosted(address indexed user, uint256 newBoostEnd)",
  "event GlobalineYieldPaid(address indexed source, address indexed recipient, uint256 amountUSD, uint256 slot, bool isUpline)",
  "event VelocityCommissionPaid(address indexed source, address indexed recipient, uint256 amountUSD, uint256 level)",
  "event MatrixPoolQueued(uint256 indexed queueId, address indexed user, uint256 amount, uint256 releaseTime, uint256 upLevels, uint256 downLevels)",
  "event MatrixPoolReleased(uint256 indexed queueId, address indexed user, uint256 amount)",
  "event AdminPoolSwept(string poolName, uint256 amount, address indexed to)",
  "event AdminBreakageCredited(uint256 amountUSD, address indexed to)",
  "event DynamicOverridePaid(address indexed sponsor, address indexed admin, uint256 overrideUSD, uint256 directCount)",
  "event CashbackClaimed(address indexed user, uint256 refundUSD)",
  "event WheelSpun(address indexed user, uint256 prizeIndex, uint256 prizeAmountUSD)",
  "event ApocalypseRoundSettled(uint256 roundId, uint256 totalDistributed, uint256 buyersShare, uint256 sponsorsShare)",
  "event HardCapReached(address indexed user, uint256 packageUSD, uint256 totalEarnedUSD)",
  "event RebirthTriggered(address indexed user, uint256 newIndex, bool isVipFastTrack)",
  "event Withdrawn(address indexed user, uint256 grossAmountUSD, uint256 sentToWalletUSD, uint256 reinvestedUSD, bool isRoiWithdrawal)",

  // Write functions
  "function registerAndActivate(address _referrer, uint256 _packageUSD) external",
  "function registerAndActivate(address _referrer, uint256 _packageUSD, uint8 _side) external",
  "function upgradePackage(uint256 _packageUSD) external",
  "function claimQuantumRoi() external",
  "function claim72HCashback() external",
  "function withdrawRoi(uint256 _amountUSD) external",
  "function withdrawWorking(uint256 _amountUSD) external",
  "function settleFomoJackpot() external",
  "function spinFreeWheel() external returns (uint256 prizeIndex, uint256 prizeAmountUSD)",
  "function getFreeSpinsAvailable(address _user) view returns (uint256)",
  "function freeSpinsUsed(address) view returns (uint256)",
  "function releasePendingMatrix(uint256 _queueId) external",
  "function releaseAllReadyMatrix(uint256 _maxBatch) external",
  "function setAdminMasterWallet(address _newWallet) external",
  "function sweepCashbackPoolToAdmin() external",
  "function sweepJackpotPoolToAdmin() external",
  "function getPendingMatrixCount() view returns (uint256)",
  "function pendingMatrixQueue(uint256) view returns (address user, uint256 amount, uint256 globalineAmount, uint256 releaseTime, uint256 upLevels, uint256 downLevels, bool distributed)",

  // View / Read functions
  "function users(address) view returns (bool registered, uint256 globalIndex, address referrer, uint256 activePackageUSD, uint256 totalPackageUSD, uint256 cumulativeDepositUSD, uint256 cumulativeReinvestUSD, uint256 registrationTime, uint256 packageActivationTime, uint256 directCount, uint256 directActiveCount, uint256 lastDirectTimestamp, uint256 directsIn30Days, bool cashbackClaimed, bool cashbackEligible, uint256 cashbackDirectsCount, uint256 roiAccruedUSD, uint256 lastRoiClaimTimestamp, uint256 boostEndTimestamp, uint256 claimableRoiUSD, uint256 claimableWorkingUSD, uint256 totalWithdrawnUSD, uint256 totalEarnedUSD, bool isHardCapped, uint256 rebirthCount, bool isVipFastTrack)",
  "function getPendingQuantumRoi(address _user) view returns (uint256)",
  "function monolineUsers(uint256) view returns (address)",
  "function getMonolineCount() view returns (uint256)",
  "function getDirects(address _user) view returns (address[])",
  "function getMaxLevelDepth(uint256 _pkgUSD) view returns (uint256)",

  "function cashbackPool() view returns (uint256)",
  "function fomoJackpotPool() view returns (uint256)",
  "function stabilityPool() view returns (uint256)",
  "function totalSystemVolumeUSD() view returns (uint256)",
  "function totalSystemWithdrawnUSD() view returns (uint256)",
  "function fomoRound() view returns (uint256)",
  "function fomoRoundEndTime() view returns (uint256)",
  "function adminApex1() view returns (address)",
  "function adminLeft2() view returns (address)",
  "function adminRight3() view returns (address)",
  "function adminMasterWallet() view returns (address)",
  "function usdtToken() view returns (address)",
  "function owner() view returns (address)",

  // Fallback signatures for backwards compatibility
  "function getGlobalUsersCount() view returns (uint256)",
  "function totalCompanyVolumeUSD() view returns (uint256)",
  "function jackpotPool() view returns (uint256)",
  "function globalUsers(uint256) view returns (address)"
];

export const OMNI_NEXUS_CORE_ABI = TURBOVAULT_CORE_ABI;
export const SOVEREIGN_CORE_ABI = TURBOVAULT_CORE_ABI;
export const ALTRUVA_CORE_ABI = TURBOVAULT_CORE_ABI;
