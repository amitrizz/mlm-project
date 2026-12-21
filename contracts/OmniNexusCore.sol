// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title TURBOVAULT GLOBAL PROTOCOL (v4.4 — The Royal VIP Edition)
 * @notice The Ultimate Compounding Matrix & Royal VIP Live Ranking Protocol
 * @dev 100% P2P Instant Split on BNB Smart Chain (BSC) in USDT (BEP-20)
 * 
 * 1. 10% Hidden Admin Cut (Direct to Master Admin Wallet before community split)
 * 2. 90% Community Distribution:
 *    - 13% Direct Reward (One-Time Fixed to direct sponsor)
 *    - 77% Balance Pools (Considered 100% of Pool Base):
 *      - Pool 1: Daily Growth ROI Pool: 30% (Unlimited, 1% first 10 days, 0.5% after if < 3 directs, 1% if >= 3 directs)
 *      - Pool 2: Matrix Level Pool: 30% (Package-wise Depth: 10 to 40 Levels Deep)
 *      - Pool 3: Globaline Daily Pool: 25% (15 Active Uplines + 10 Active Downlines @ 1% each = 25 wallets)
 *      - Pool 4: Cashback (72-Hr Bonus): 10% (3 directs in 72h = 7.70% instant cashback, or Airdrop Pool)
 *      - Pool 5: Jackpot & Coupon Vault: 5% (24H countdown: 70% last 50 users, 30% top 3 sponsors)
 * 
 * 3. Smart Compounding Engine: Auto-reinvested funds directly add to activePackageUSD,
 *    naturally compounding tier and unlocking deeper matrix levels up to 40 levels.
 * 4. Unlimited Earning Engine across all pools (Daily ROI + Working + Network).
 * 5. 30-Day Speed-Decay & Maintenance Engine.
 * 6. Genesis Admin Triangle (3 Fixed Apex IDs) + Secret Admin Master Wallet.
 */
contract OmniNexusCore is Ownable, ReentrancyGuard {
    IERC20 public immutable usdtToken;

    // Minimum withdrawal in USDT (18 decimals)
    uint256 public constant MIN_WITHDRAWAL_USD = 5 * 10**18;
    uint256 public constant HARD_CAP_MULTIPLIER = 3; // 300%
    uint256 public constant ROI_CAP_MULTIPLIER = 2;  // 200%

    // 10% Hidden Admin Cut (1000 basis points / 10000) & 13% Fixed Direct Reward (1300 bps)
    uint256 public constant ADMIN_RESERVE_BPS = 1000;
    uint256 public constant DIRECT_REWARD_BPS = 1300;
    address public adminMasterWallet;

    // Standard Packages ($25 to $1,000)
    uint256 public constant PKG_25   = 25 * 10**18;
    uint256 public constant PKG_50   = 50 * 10**18;
    uint256 public constant PKG_100  = 100 * 10**18;
    uint256 public constant PKG_200  = 200 * 10**18;
    uint256 public constant PKG_500  = 500 * 10**18;
    uint256 public constant PKG_1000 = 1000 * 10**18;

    // Velocity Matrix Level Pool (30% of 77% Balance Pool)
    // Level 1: 13% Fixed Direct Reward (paid separately from 90% Community Base)
    // Matrix Pool (100%): L2: 10%, L3: 5%, L4-L10: 2% each (14%), L11-L25: 2% each (30%), L26-L40: 2.73% each (41%)
    uint256 public constant MATRIX_POOL_BPS = 3000; // 30% of 77% Pool Base

    // Master Admin Commission Wallet (all 10% cuts & missing/breakage uplines route here)

    struct User {
        bool registered;
        uint256 globalIndex;           // Chronological monoline placement (1-based)
        address referrer;              // Direct sponsor
        uint256 activePackageUSD;      // Current active tier amount (auto-compounds)
        uint256 totalPackageUSD;       // Total package amount
        uint256 cumulativeDepositUSD;  // Fresh deposits
        uint256 cumulativeReinvestUSD; // Auto-reinvested funds
        uint256 registrationTime;      // Initial join timestamp
        uint256 packageActivationTime; // Last package or re-birth time
        
        // Direct referral metrics
        uint256 directCount;
        uint256 directActiveCount;
        uint256 lastDirectTimestamp;   // For 30-Day Speed-Decay
        uint256 directsIn30Days;       // Rolling count
        
        // 72H Cashback Surge Mission
        bool cashbackClaimed;
        bool cashbackEligible;
        uint256 cashbackDirectsCount;

        // Time-Bomb Quantum Genesis ROI
        uint256 roiAccruedUSD;
        uint256 lastRoiClaimTimestamp;
        uint256 boostEndTimestamp;     // Active 1% daily initial window (10 days)

        // Financial balances
        uint256 claimableRoiUSD;       // ROI available to withdraw (40/60)
        uint256 claimableWorkingUSD;   // Working balance (locked until 3 directs, 70/30)
        uint256 totalWithdrawnUSD;     // Sent to user wallet
        uint256 totalEarnedUSD;        // Cumulative gross earnings against 300% Hard-Cap
        
        // Hard-Cap & Rebirth state
        bool isHardCapped;             // Reached 300%
        uint256 rebirthCount;          // Total rebirth cycles
        bool isVipFastTrack;           // Qualified for priority queue jump
    }

    // Monoline storage
    address[] public monolineUsers;
    mapping(address => User) public users;
    mapping(address => address[]) public directs;

    // Pools
    uint256 public cashbackPool;        // 10% 72H Alpha Cashback Surge pool
    uint256 public fomoJackpotPool;      // 5% Apocalypse Jackpot Vault pool
    uint256 public stabilityPool;        // Spillovers, breakage & hard-cap overflows
    uint256 public totalSystemVolumeUSD;
    uint256 public totalSystemWithdrawnUSD;

    // Apocalypse Jackpot state (24-hour countdown)
    uint256 public fomoRound;
    uint256 public fomoRoundEndTime;
    address[] public fomoRecentBuyers;   // Last 50 paid users
    address[3] public topSponsors;       // Top 3 direct sponsors of current 24H round
    uint256[3] public topSponsorDirects;

    // 10-Day Delayed Velocity Matrix & Globaline Queue
    struct PendingMatrix {
        address user;
        uint256 amount;
        uint256 globalineAmount;
        uint256 releaseTime;
        uint256 upLevels;
        uint256 downLevels;
        bool distributed;
    }
    PendingMatrix[] public pendingMatrixQueue;
    mapping(address => uint256[]) public userPendingMatrixIds;
    mapping(address => uint256) public freeSpinsUsed;

    // Events
    event Registered(address indexed user, address indexed referrer, uint256 globalIndex, uint256 packageUSD);
    event PackageActivated(address indexed user, uint256 packageUSD, bool isRebirth);
    event QuantumRoiBoosted(address indexed user, uint256 newBoostEnd);
    event GlobalineYieldPaid(address indexed source, address indexed recipient, uint256 amountUSD, uint256 slot, bool isUpline);
    event VelocityCommissionPaid(address indexed source, address indexed recipient, uint256 amountUSD, uint256 level);
    event MatrixPoolQueued(uint256 indexed queueId, address indexed user, uint256 amount, uint256 releaseTime, uint256 upLevels, uint256 downLevels);
    event MatrixPoolReleased(uint256 indexed queueId, address indexed user, uint256 amount);
    event AdminPoolSwept(string poolName, uint256 amount, address indexed to);
    event DynamicOverridePaid(address indexed sponsor, address indexed admin, uint256 overrideUSD, uint256 directCount);
    event AdminMasterWalletUpdated(address indexed oldWallet, address indexed newWallet);
    event CashbackClaimed(address indexed user, uint256 refundUSD);
    event WheelSpun(address indexed user, uint256 prizeIndex, uint256 prizeAmountUSD);
    event ApocalypseRoundSettled(uint256 roundId, uint256 totalDistributed, uint256 buyersShare, uint256 sponsorsShare);
    event HardCapReached(address indexed user, uint256 packageUSD, uint256 totalEarnedUSD);
    event RebirthTriggered(address indexed user, uint256 newIndex, bool isVipFastTrack);
    event Withdrawn(address indexed user, uint256 grossAmountUSD, uint256 sentToWalletUSD, uint256 reinvestedUSD, bool isRoiWithdrawal);

    constructor(
        address _usdtAddress,
        address _adminMasterWallet
    ) Ownable(msg.sender) {
        require(_usdtAddress != address(0), "Invalid USDT");
        require(_adminMasterWallet != address(0), "Invalid Admin Wallet");

        usdtToken = IERC20(_usdtAddress);
        adminMasterWallet = _adminMasterWallet;

        fomoRoundEndTime = block.timestamp + 24 hours;
    }

    /**
     * @notice Update the Master Admin wallet that receives 10% admin commission & uplevel breakage shares
     */
    function setAdminMasterWallet(address _newWallet) external onlyOwner {
        require(_newWallet != address(0), "Invalid admin wallet");
        emit AdminMasterWalletUpdated(adminMasterWallet, _newWallet);
        adminMasterWallet = _newWallet;
    }

    /**
     * @notice Register and activate package in TurboVault Global Protocol
     */
    function registerAndActivate(address _referrer, uint256 _packageUSD) external nonReentrant {
        require(!users[msg.sender].registered, "Already registered");
        _validatePackage(_packageUSD);

        require(usdtToken.transferFrom(msg.sender, address(this), _packageUSD), "USDT transfer failed");

        address sponsor = _referrer;
        if (sponsor == address(0) || sponsor == msg.sender || !users[sponsor].registered) {
            sponsor = address(0);
        }

        monolineUsers.push(msg.sender);
        uint256 gIdx = monolineUsers.length;

        User storage u = users[msg.sender];
        u.registered = true;
        u.globalIndex = gIdx;
        u.referrer = sponsor;
        u.activePackageUSD = _packageUSD;
        u.totalPackageUSD = _packageUSD;
        u.cumulativeDepositUSD = _packageUSD;
        u.registrationTime = block.timestamp;
        u.packageActivationTime = block.timestamp;
        u.lastDirectTimestamp = block.timestamp;
        u.lastRoiClaimTimestamp = block.timestamp;
        u.boostEndTimestamp = block.timestamp + 10 days;

        if (sponsor != address(0)) {
            directs[sponsor].push(msg.sender);
            users[sponsor].directCount++;
            users[sponsor].directActiveCount++;
            users[sponsor].lastDirectTimestamp = block.timestamp;
            users[sponsor].boostEndTimestamp = block.timestamp + 10 days;

            // Record for 72H Cashback surge mission
            if (block.timestamp <= users[sponsor].registrationTime + 72 hours) {
                users[sponsor].cashbackDirectsCount++;
                if (users[sponsor].cashbackDirectsCount >= 3) {
                    users[sponsor].cashbackEligible = true;
                }
            }
        }

        totalSystemVolumeUSD += _packageUSD;

        emit Registered(msg.sender, sponsor, gIdx, _packageUSD);
        emit PackageActivated(msg.sender, _packageUSD, false);

        // Record for FOMO Apocalypse Vault & Top Sponsors
        _recordFomoEntry(msg.sender, sponsor);

        // Execute 10% Admin Cut, 13% Direct Reward, and 77% Community Pools
        _executeFivePoolSplit(msg.sender, _packageUSD);
    }

    /**
     * @notice Buy additional packages (cumulative totalPackageUSD + max tier depth)
     */
    function upgradePackage(uint256 _packageUSD) external nonReentrant {
        User storage u = users[msg.sender];
        require(u.registered, "Register first");
        _validatePackage(_packageUSD);

        require(usdtToken.transferFrom(msg.sender, address(this), _packageUSD), "USDT transfer failed");

        // Flush pending ROI from previous package balance before increasing totalPackageUSD
        uint256 pending = getPendingQuantumRoi(msg.sender);
        u.lastRoiClaimTimestamp = block.timestamp;
        if (pending > 0) {
            u.roiAccruedUSD += pending;
            _creditEarnings(msg.sender, pending, true);
        }

        if (_packageUSD > u.activePackageUSD) {
            u.activePackageUSD = _packageUSD;
        }
        u.totalPackageUSD += _packageUSD;
        u.cumulativeDepositUSD += _packageUSD;
        u.packageActivationTime = block.timestamp;
        u.boostEndTimestamp = block.timestamp + 10 days;

        totalSystemVolumeUSD += _packageUSD;

        emit PackageActivated(msg.sender, _packageUSD, false);

        _recordFomoEntry(msg.sender, u.referrer);
        _executeFivePoolSplit(msg.sender, _packageUSD);
    }

    function _validatePackage(uint256 _pkg) internal pure {
        require(
            _pkg == PKG_25   || _pkg == PKG_50   || _pkg == PKG_100  ||
            _pkg == PKG_200  || _pkg == PKG_500  || _pkg == PKG_1000,
            "Invalid package tier"
        );
    }

    /**
     * @dev Core 10% Hidden Admin Cut + 13% Direct Reward + 77% Balance Pools (100% Split)
     */
    function _executeFivePoolSplit(address _user, uint256 _amountUSD) internal {
        // 1. 10% Hidden Admin Cut (Master Admin Wallet)
        uint256 adminReserve = (_amountUSD * ADMIN_RESERVE_BPS) / 10000;
        if (adminReserve > 0 && adminMasterWallet != address(0)) {
            usdtToken.transfer(adminMasterWallet, adminReserve);
        }

        // 2. 13% Direct Reward (Credited to Sponsor's Working Wallet only if package <= Sponsor's activePackageUSD; else Admin Wallet)
        uint256 directReward = (_amountUSD * DIRECT_REWARD_BPS) / 10000;
        address sponsor = users[_user].referrer;
        if (
            directReward > 0 &&
            sponsor != address(0) &&
            !users[sponsor].isHardCapped &&
            _amountUSD <= users[sponsor].activePackageUSD
        ) {
            _creditEarnings(sponsor, directReward, false);
            emit VelocityCommissionPaid(_user, sponsor, directReward, 0);
        } else if (directReward > 0 && adminMasterWallet != address(0)) {
            _creditAdminBreakage(directReward);
            emit VelocityCommissionPaid(_user, adminMasterWallet, directReward, 0);
        }

        // 3. 77% Balance Pools (Considered 100% of Pool Base)
        uint256 poolBase = _amountUSD - adminReserve - directReward;

        // Pool 1: 30% ROI Pool (200% Cap) - Reserve stays in contract for daily claim

        // Pool 2 (30% Velocity Matrix) & Pool 3 (25% Globaline Grid) — Both held for 10 days, then distributed
        _queueVelocityMatrix(_user, _amountUSD, poolBase);

        // Pool 4: 10% Cashback (72-Hr Bonus)
        cashbackPool += (poolBase * 10) / 100;

        // Pool 5: 5% Jackpot & Coupon Vault
        fomoJackpotPool += (poolBase * 5) / 100;
    }

    /**
     * @dev Pool 3: Globaline Single Line Pool (25% of 77% Balance)
     * Up to 20 active wallets above and 20 active wallets below (50% Up / 50% Down of package levels)
     */
    function getGlobalineReach(uint256 _pkgUSD) public pure returns (uint256 maxUp, uint256 maxDown) {
        if (_pkgUSD < PKG_50) {
            return (5, 5);   // $25 (10 Levels) = 5 Up + 5 Down
        } else if (_pkgUSD < PKG_100) {
            return (7, 8);   // $50 (15 Levels) = 7 Up + 8 Down
        } else if (_pkgUSD < PKG_200) {
            return (10, 10); // $100 (20 Levels) = 10 Up + 10 Down
        } else if (_pkgUSD < PKG_500) {
            return (12, 13); // $200 (25 Levels) = 12 Up + 13 Down
        } else if (_pkgUSD < PKG_1000) {
            return (15, 15); // $500 (30 Levels) = 15 Up + 15 Down
        } else {
            return (20, 20); // $1,000 (40 Levels) = 20 Up + 20 Down (Max)
        }
    }

    function _distributeGlobalineGrid(address _user, uint256 _globalinePool) internal {
        if (_globalinePool == 0) return;
        uint256 perWallet = _globalinePool / 40;
        uint256 userIdx = users[_user].globalIndex; // 1-based
        uint256 uplineCount = 0;
        uint256 downlineCount = 0;

        // Up to 20 Active Uplines (qualified according to package)
        if (userIdx > 1) {
            for (uint256 i = userIdx - 1; i >= 1 && uplineCount < 20; i--) {
                address up = monolineUsers[i - 1];
                if (users[up].activePackageUSD > 0 && !users[up].isHardCapped) {
                    (uint256 maxUp, ) = getGlobalineReach(users[up].activePackageUSD);
                    uint256 dist = userIdx - i;
                    if (dist <= maxUp) {
                        _creditEarnings(up, perWallet, false);
                        emit GlobalineYieldPaid(_user, up, perWallet, uplineCount + 1, true);
                    } else {
                        _creditAdminBreakage(perWallet);
                    }
                    uplineCount++;
                }
            }
        }
        if (uplineCount < 20) {
            uint256 breakage = (20 - uplineCount) * perWallet;
            _creditAdminBreakage(breakage);
        }

        // Up to 20 Active Downlines (qualified according to package)
        for (uint256 i = userIdx + 1; i <= monolineUsers.length && downlineCount < 20; i++) {
            address down = monolineUsers[i - 1];
            if (users[down].activePackageUSD > 0 && !users[down].isHardCapped) {
                (, uint256 maxDown) = getGlobalineReach(users[down].activePackageUSD);
                uint256 dist = i - userIdx;
                if (dist <= maxDown) {
                    _creditEarnings(down, perWallet, false);
                    emit GlobalineYieldPaid(_user, down, perWallet, downlineCount + 1, false);
                } else {
                    _creditAdminBreakage(perWallet);
                }
                downlineCount++;
            }
        }
        if (downlineCount < 20) {
            uint256 breakage = (20 - downlineCount) * perWallet;
            _creditAdminBreakage(breakage);
        }
    }

    /**
     * @dev Package-wise Depth Matrix Calculator (Up to 40 Levels)
     */
    function getMaxLevelDepth(uint256 _pkgUSD) public pure returns (uint256) {
        if (_pkgUSD < PKG_50)   return 10; // $25 = 10 levels
        if (_pkgUSD < PKG_100)  return 15; // $50 = 15 levels
        if (_pkgUSD < PKG_200)  return 20; // $100 = 20 levels
        if (_pkgUSD < PKG_500)  return 25; // $200 = 25 levels
        if (_pkgUSD < PKG_1000) return 30; // $500 = 30 levels
        return 40;                         // $1000 = 40 levels
    }

    /**
     * @dev Pool 2 (30% Velocity Matrix) & Pool 3 (25% Globaline Grid):
     * Both held for 10 days after purchase, then distributed after 10 days
     */
    function _queueVelocityMatrix(address _user, uint256 _pkgUSD, uint256 _poolBase) internal {
        uint256 matrixPool = (_poolBase * MATRIX_POOL_BPS) / 10000;
        uint256 globalinePool = (_poolBase * 25) / 100;
        (uint256 maxUp, uint256 maxDown) = getGlobalineReach(_pkgUSD);
        uint256 releaseTime = block.timestamp + 10 days;

        uint256 qId = pendingMatrixQueue.length;
        pendingMatrixQueue.push(PendingMatrix({
            user: _user,
            amount: matrixPool,
            globalineAmount: globalinePool,
            releaseTime: releaseTime,
            upLevels: maxUp,
            downLevels: maxDown,
            distributed: false
        }));
        userPendingMatrixIds[_user].push(qId);

        emit MatrixPoolQueued(qId, _user, matrixPool + globalinePool, releaseTime, maxUp, maxDown);

        // Dynamic Infinity Override (4-10: 5%, 11-25: 7%, 26+: 10%)
        address sponsor = users[_user].referrer;
        if (sponsor != address(0) && users[sponsor].directActiveCount >= 4) {
            _processDynamicOverride(sponsor, _poolBase, users[sponsor].directActiveCount);
        }
    }

    function getPendingMatrixCount() external view returns (uint256) {
        return pendingMatrixQueue.length;
    }

    function releasePendingMatrix(uint256 _queueId) public nonReentrant {
        require(_queueId < pendingMatrixQueue.length, "Invalid queue ID");
        PendingMatrix storage pm = pendingMatrixQueue[_queueId];
        require(!pm.distributed, "Already distributed");
        require(block.timestamp >= pm.releaseTime, "10-day lock active");

        pm.distributed = true;
        _distributeMatrixUpDown(pm.user, pm.amount, pm.upLevels, pm.downLevels);
        _distributeGlobalineGrid(pm.user, pm.globalineAmount);
        emit MatrixPoolReleased(_queueId, pm.user, pm.amount + pm.globalineAmount);
    }

    function releaseAllReadyMatrix(uint256 _maxBatch) external nonReentrant {
        uint256 processed = 0;
        for (uint256 i = 0; i < pendingMatrixQueue.length && processed < _maxBatch; i++) {
            PendingMatrix storage pm = pendingMatrixQueue[i];
            if (!pm.distributed && block.timestamp >= pm.releaseTime) {
                pm.distributed = true;
                _distributeMatrixUpDown(pm.user, pm.amount, pm.upLevels, pm.downLevels);
                _distributeGlobalineGrid(pm.user, pm.globalineAmount);
                emit MatrixPoolReleased(i, pm.user, pm.amount + pm.globalineAmount);
                processed++;
            }
        }
    }

    /**
     * @dev Distribute Velocity Matrix 30% Pool after 10 days:
     * - 50% to UP: Fixed upline chain (upLevels, e.g. 5 for $25)
     * - 50% to DOWN: 1/n per level (n = downLevels, e.g. 1/5 per level for $25; split equally among users in each level)
     */
    function _distributeMatrixUpDown(
        address _user,
        uint256 _matrixAmount,
        uint256 _upLevels,
        uint256 _downLevels
    ) internal {
        uint256 upShare = _matrixAmount / 2;
        uint256 downShare = _matrixAmount - upShare;

        // 1. UP Side: Fixed upline chain (_upLevels)
        if (_upLevels > 0) {
            uint256 perUpLevel = upShare / _upLevels;
            address current = users[_user].referrer;
            for (uint256 lvl = 0; lvl < _upLevels; lvl++) {
                if (current != address(0) && !users[current].isHardCapped) {
                    _creditEarnings(current, perUpLevel, false);
                    emit VelocityCommissionPaid(_user, current, perUpLevel, lvl + 1);
                } else {
                    _creditAdminBreakage(perUpLevel);
                }
                if (current != address(0)) {
                    current = users[current].referrer;
                }
            }
        }

        // 2. DOWN Side: 1/n per level where n = _downLevels, split equally among users in each level
        if (_downLevels > 0) {
            uint256 perDownLevel = downShare / _downLevels;
            address[] memory currentLevel = new address[](1);
            currentLevel[0] = _user;

            for (uint256 d = 0; d < _downLevels; d++) {
                // Count total children in next level (capped at 100 for gas safety)
                uint256 nextCount = 0;
                for (uint256 i = 0; i < currentLevel.length; i++) {
                    nextCount += directs[currentLevel[i]].length;
                    if (nextCount >= 100) {
                        nextCount = 100;
                        break;
                    }
                }

                if (nextCount == 0) {
                    uint256 remainingBreakage = (_downLevels - d) * perDownLevel;
                    _creditAdminBreakage(remainingBreakage);
                    break;
                }

                address[] memory nextLevel = new address[](nextCount);
                uint256 idx = 0;
                for (uint256 i = 0; i < currentLevel.length && idx < nextCount; i++) {
                    address[] storage children = directs[currentLevel[i]];
                    for (uint256 j = 0; j < children.length && idx < nextCount; j++) {
                        nextLevel[idx] = children[j];
                        idx++;
                    }
                }

                uint256 perUser = perDownLevel / nextLevel.length;
                for (uint256 k = 0; k < nextLevel.length; k++) {
                    address downUser = nextLevel[k];
                    if (downUser != address(0) && !users[downUser].isHardCapped) {
                        _creditEarnings(downUser, perUser, false);
                        emit VelocityCommissionPaid(_user, downUser, perUser, d + 1);
                    } else {
                        _creditAdminBreakage(perUser);
                    }
                }

                currentLevel = nextLevel;
            }
        }
    }

    function _processDynamicOverride(address _sponsor, uint256 _distBase, uint256 _directs) internal {
        uint256 overrideBps = 0;
        if (_directs >= 26) {
            overrideBps = 1000; // 10%
        } else if (_directs >= 11) {
            overrideBps = 700;  // 7%
        } else if (_directs >= 4) {
            overrideBps = 500;  // 5%
        }

        if (overrideBps > 0) {
            uint256 overrideUSD = (_distBase * overrideBps) / 10000;
            // Channeled to Master Admin Wallet as per protocol architecture
            _creditAdminBreakage(overrideUSD);
            emit DynamicOverridePaid(_sponsor, adminMasterWallet, overrideUSD, _directs);
        }
    }

    /**
     * @notice Daily Growth ROI pending view (Unlimited)
     */
    function getPendingQuantumRoi(address _user) public view returns (uint256) {
        User storage u = users[_user];
        uint256 roiBase = u.totalPackageUSD > 0 ? u.totalPackageUSD : u.activePackageUSD;
        if (roiBase == 0) return 0;

        uint256 timeElapsed = block.timestamp - u.lastRoiClaimTimestamp;
        if (timeElapsed == 0) return 0;

        uint256 dailyYield = 0;
        if (block.timestamp < u.boostEndTimestamp || u.directActiveCount >= 3) {
            // 1.0% daily rate (100 bps / 10000) for first 10 days or when 3+ active directs achieved
            dailyYield = (roiBase * 100) / 10000;
        } else {
            // 0.5% daily rate (50 bps / 10000) if user has < 3 active directs after 10 days
            dailyYield = (roiBase * 50) / 10000;
        }

        uint256 accrued = (dailyYield * timeElapsed) / 1 days;
        return accrued;
    }

    function claimQuantumRoi() external nonReentrant {
        uint256 pending = getPendingQuantumRoi(msg.sender);
        require(pending > 0, "No pending ROI");

        User storage u = users[msg.sender];
        u.roiAccruedUSD += pending;
        u.lastRoiClaimTimestamp = block.timestamp;

        _creditEarnings(msg.sender, pending, true);
    }

    function claim72HCashback() external nonReentrant {
        User storage u = users[msg.sender];
        require(u.registered, "Not registered");
        require(!u.cashbackClaimed, "Already claimed");
        require(u.cashbackEligible, "Not eligible");
        require(block.timestamp <= u.registrationTime + 72 hours, "Window expired");

        u.cashbackClaimed = true;
        uint256 refund = (u.activePackageUSD * 770) / 10000; // 7.70% instant cashback

        if (refund > cashbackPool) {
            refund = cashbackPool;
        }
        require(refund > 0, "Empty cashback pool");
        cashbackPool -= refund;

        _creditEarnings(msg.sender, refund, false);
        emit CashbackClaimed(msg.sender, refund);
    }

    /**
     * @notice Admin 1-click transfer of unused 72H Cashback Pool to adminMasterWallet
     */
    function sweepCashbackPoolToAdmin() external nonReentrant {
        require(msg.sender == owner() || msg.sender == adminMasterWallet, "Unauthorized");
        require(adminMasterWallet != address(0), "Invalid admin wallet");
        uint256 amt = cashbackPool;
        require(amt > 0, "Cashback pool is empty");
        cashbackPool = 0;
        require(usdtToken.transfer(adminMasterWallet, amt), "USDT transfer failed");
        emit AdminPoolSwept("cashback", amt, adminMasterWallet);
    }

    /**
     * @notice Admin 1-click transfer of Jackpot & Spin Pool to adminMasterWallet
     */
    function sweepJackpotPoolToAdmin() external nonReentrant {
        require(msg.sender == owner() || msg.sender == adminMasterWallet, "Unauthorized");
        require(adminMasterWallet != address(0), "Invalid admin wallet");
        uint256 amt = fomoJackpotPool;
        require(amt > 0, "Jackpot pool is empty");
        fomoJackpotPool = 0;
        require(usdtToken.transfer(adminMasterWallet, amt), "USDT transfer failed");
        emit AdminPoolSwept("jackpot", amt, adminMasterWallet);
    }

    /**
     * @notice Free Wheel Spin: 1 Free Spin earned for every 3 active direct referrals
     * Prizes paid directly from fomoJackpotPool (5% Pool)
     */
    function getFreeSpinsAvailable(address _user) public view returns (uint256) {
        uint256 totalEarnedSpins = users[_user].directActiveCount / 3;
        if (totalEarnedSpins <= freeSpinsUsed[_user]) return 0;
        return totalEarnedSpins - freeSpinsUsed[_user];
    }

    function spinFreeWheel() external nonReentrant returns (uint256 prizeIndex, uint256 prizeAmountUSD) {
        User storage u = users[msg.sender];
        require(u.registered, "Not registered");
        require(getFreeSpinsAvailable(msg.sender) > 0, "Need 3 directs per free spin");

        freeSpinsUsed[msg.sender]++;

        uint256 rand = uint256(
            keccak256(abi.encodePacked(block.timestamp, block.prevrandao, msg.sender, freeSpinsUsed[msg.sender]))
        ) % 100;

        if (rand < 50) {
            prizeIndex = 0;
            prizeAmountUSD = 1 * 10**18; // $1 USDT (50%)
        } else if (rand < 80) {
            prizeIndex = 1;
            prizeAmountUSD = 2 * 10**18; // $2 USDT (30%)
        } else if (rand < 93) {
            prizeIndex = 2;
            prizeAmountUSD = 3 * 10**18; // $3 USDT (13%)
        } else if (rand < 98) {
            prizeIndex = 3;
            prizeAmountUSD = 4 * 10**18; // $4 USDT (5%)
        } else {
            prizeIndex = 4;
            prizeAmountUSD = 5 * 10**18; // $5 USDT (2%)
        }

        if (prizeAmountUSD > fomoJackpotPool) {
            prizeAmountUSD = fomoJackpotPool;
        }
        if (prizeAmountUSD > 0) {
            fomoJackpotPool -= prizeAmountUSD;
            _creditEarnings(msg.sender, prizeAmountUSD, false);
        }

        emit WheelSpun(msg.sender, prizeIndex, prizeAmountUSD);
    }

    function _creditAdminBreakage(uint256 _amount) internal {
        if (_amount > 0 && adminMasterWallet != address(0)) {
            usdtToken.transfer(adminMasterWallet, _amount);
        }
    }

    function _creditEarnings(address _user, uint256 _amount, bool _isRoi) internal {
        if (_amount == 0 || _user == address(0)) return;

        // Unlimited Earning: credit full earned amount without 300% hard-cap
        User storage u = users[_user];
        u.totalEarnedUSD += _amount;
        if (_isRoi) {
            u.claimableRoiUSD += _amount;
        } else {
            u.claimableWorkingUSD += _amount;
        }
    }

    /**
     * @notice Withdraw Quantum Genesis ROI (Always unlocked, 50% Cash / 50% Auto-reinvest)
     */
    function withdrawRoi(uint256 _amountUSD) external nonReentrant {
        User storage u = users[msg.sender];
        require(u.claimableRoiUSD >= _amountUSD, "Insufficient ROI");
        require(_amountUSD >= MIN_WITHDRAWAL_USD, "Min withdrawal $5 USDT");

        u.claimableRoiUSD -= _amountUSD;

        // 50% Cash / 50% Auto-reinvest
        uint256 cashUSD = (_amountUSD * 50) / 100;
        uint256 reinvestUSD = _amountUSD - cashUSD;

        _processWithdrawalTransfers(msg.sender, cashUSD, reinvestUSD, true);
    }

    /**
     * @notice Withdraw Working balance (Locked until 3 directs, 70% Cash / 30% Auto-reinvest)
     * Speed-Decay: 30-Day inactivity changes split to 50/50
     */
    function withdrawWorking(uint256 _amountUSD) external nonReentrant {
        User storage u = users[msg.sender];
        require(u.directActiveCount >= 3, "Requires 3 active directs");
        require(u.claimableWorkingUSD >= _amountUSD, "Insufficient balance");
        require(_amountUSD >= MIN_WITHDRAWAL_USD, "Min withdrawal $5 USDT");

        u.claimableWorkingUSD -= _amountUSD;

        uint256 cashRatio = 70;
        uint256 reinvestRatio = 30;

        // 30-Day Speed Decay Inactivity check
        if (block.timestamp - u.lastDirectTimestamp > 30 days) {
            cashRatio = 50;
            reinvestRatio = 50;
        }

        uint256 cashUSD = (_amountUSD * cashRatio) / 100;
        uint256 reinvestUSD = _amountUSD - cashUSD;

        _processWithdrawalTransfers(msg.sender, cashUSD, reinvestUSD, false);
    }

    function _processWithdrawalTransfers(
        address _user,
        uint256 _cashUSD,
        uint256 _reinvestUSD,
        bool _isRoi
    ) internal {
        User storage u = users[_user];
        u.totalWithdrawnUSD += _cashUSD;

        // Flush any pending ROI before increasing the user's Daily Growth ROI Pool base
        uint256 pending = getPendingQuantumRoi(_user);
        u.lastRoiClaimTimestamp = block.timestamp;
        if (pending > 0) {
            u.roiAccruedUSD += pending;
            _creditEarnings(_user, pending, true);
        }

        // Smart Compounding: Reinvested amount goes into Daily Growth ROI Pool (totalPackageUSD)
        if (_reinvestUSD > 0) {
            u.cumulativeReinvestUSD += _reinvestUSD;
            u.totalPackageUSD += _reinvestUSD;
        }

        totalSystemWithdrawnUSD += _cashUSD;

        require(usdtToken.transfer(_user, _cashUSD), "Cash transfer failed");

        emit Withdrawn(_user, _cashUSD + _reinvestUSD, _cashUSD, _reinvestUSD, _isRoi);

        // Check if hardcapped for automatic rebirth
        if (u.isHardCapped) {
            _executeRebirth(_user);
        }
    }

    function _executeRebirth(address _user) internal {
        User storage u = users[_user];
        u.rebirthCount++;
        u.isHardCapped = false;
        u.roiAccruedUSD = 0;
        u.totalEarnedUSD = 0;

        bool isVip = (u.directsIn30Days >= 3);
        u.isVipFastTrack = isVip;

        monolineUsers.push(_user);
        uint256 newIdx = monolineUsers.length;
        u.globalIndex = newIdx;
        u.packageActivationTime = block.timestamp;
        u.lastRoiClaimTimestamp = block.timestamp;
        u.boostEndTimestamp = block.timestamp + 10 days;

        emit RebirthTriggered(_user, newIdx, isVip);
    }

    function _recordFomoEntry(address _buyer, address _sponsor) internal {
        fomoRecentBuyers.push(_buyer);
        if (fomoRecentBuyers.length > 50) {
            // Keep last 50
            for (uint256 i = 0; i < 49; i++) {
                fomoRecentBuyers[i] = fomoRecentBuyers[i + 1];
            }
            fomoRecentBuyers.pop();
        }

        _updateTopSponsors(_sponsor);
    }

    function _updateTopSponsors(address _sponsor) internal {
        if (_sponsor == address(0)) return;

        for (uint256 i = 0; i < 3; i++) {
            if (topSponsors[i] == _sponsor) {
                topSponsorDirects[i]++;
                return;
            }
        }
        for (uint256 i = 0; i < 3; i++) {
            if (topSponsors[i] == address(0)) {
                topSponsors[i] = _sponsor;
                topSponsorDirects[i] = 1;
                return;
            }
        }
    }

    function settleFomoJackpot() external nonReentrant {
        require(block.timestamp >= fomoRoundEndTime, "Round active");
        require(fomoJackpotPool > 0, "Empty pool");

        uint256 totalPot = fomoJackpotPool;
        fomoJackpotPool = 0;
        fomoRound++;
        fomoRoundEndTime = block.timestamp + 24 hours;

        uint256 buyersShare = (totalPot * 70) / 100;
        uint256 sponsorsShare = totalPot - buyersShare;

        // 70% to last 50 paid buyers
        uint256 buyerCount = fomoRecentBuyers.length;
        if (buyerCount > 0) {
            uint256 perBuyer = buyersShare / buyerCount;
            for (uint256 i = 0; i < buyerCount; i++) {
                _creditEarnings(fomoRecentBuyers[i], perBuyer, false);
            }
        }

        // 30% to top 3 sponsors
        uint256 sponsorSlots = 0;
        for (uint256 i = 0; i < 3; i++) {
            if (topSponsors[i] != address(0)) sponsorSlots++;
        }
        if (sponsorSlots > 0) {
            uint256 perSponsor = sponsorsShare / sponsorSlots;
            for (uint256 i = 0; i < 3; i++) {
                if (topSponsors[i] != address(0)) {
                    _creditEarnings(topSponsors[i], perSponsor, false);
                }
            }
        }

        // Reset
        delete fomoRecentBuyers;
        delete topSponsors;
        delete topSponsorDirects;

        emit ApocalypseRoundSettled(fomoRound - 1, totalPot, buyersShare, sponsorsShare);
    }

    function getMonolineCount() external view returns (uint256) {
        return monolineUsers.length;
    }

    function getDirects(address _user) external view returns (address[] memory) {
        return directs[_user];
    }
}

