import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { useAccount, useWalletClient } from 'wagmi';
import {
  ShieldCheck, Wallet, Users, TrendingUp, RefreshCw, ExternalLink,
  Copy, Check, Activity, Layers, DollarSign, Clock, Search, ArrowUpRight, Send
} from 'lucide-react';
import addresses from '../addresses';
import { OMNI_NEXUS_CORE_ABI, ERC20_ABI } from '../abis';
import { waitForTxReceipt } from '../utils/readProvider';

const PUBLIC_RPC = 'https://bsc-testnet-rpc.publicnode.com';
const BSCSCAN_BASE = addresses.chainId === '0x38'
  ? 'https://bscscan.com'
  : 'https://testnet.bscscan.com';

const PACKAGES = [25, 50, 100, 200, 500, 1000];

const fmtUSD = (val) =>
  `$${Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const shortAddr = (addr) =>
  addr && addr !== ethers.ZeroAddress
    ? `${addr.slice(0, 6)}...${addr.slice(-4)}`
    : '—';

export default function AdminDashboard({ showToast }) {
  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState('overview');
  const [newAdminWallet, setNewAdminWallet] = useState('');
  const [txPending, setTxPending] = useState(false);

  const [metrics, setMetrics] = useState({
    adminMasterWallet: '',
    adminApex1: '',
    adminLeft2: '',
    adminRight3: '',
    adminMasterUsdt: 0,
    apex1Usdt: 0,
    left2Usdt: 0,
    right3Usdt: 0,
    contractUsdt: 0,
    totalVolumeUSD: 0,
    totalWithdrawnUSD: 0,
    cashbackPoolUSD: 0,
    jackpotPoolUSD: 0,
    stabilityPoolUSD: 0,
    fomoRound: 0,
    fomoRoundEndTime: 0,
    totalUsers: 0,
    pendingMatrixTotal: 0,
    pendingMatrixUnreleased: 0,
    pendingMatrixUSD: 0,
    adminGlobalineReturnUSD: 0,
    adminDirectRewardUSD: 0,
    adminBreakageUSD: 0
  });

  const [usersList, setUsersList] = useState([]);
  const [tierStats, setTierStats] = useState({});
  const [recentEvents, setRecentEvents] = useState([]);
  const [eventsNote, setEventsNote] = useState('');

  const handleCopy = (text, key) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    if (showToast) showToast('Address copied to clipboard');
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleUpdateAdminWallet = async (e) => {
    e.preventDefault();
    if (!isConnected || !walletClient) {
      showToast?.('Please connect your Owner wallet first.');
      return;
    }
    if (!ethers.isAddress(newAdminWallet.trim())) {
      showToast?.('Please enter a valid 0x wallet address.');
      return;
    }
    try {
      setTxPending(true);
      const provider = new ethers.BrowserProvider(walletClient);
      const signer = await provider.getSigner();
      const coreAddr = addresses.turbovaultCore || addresses.altruvaCore;
      const core = new ethers.Contract(coreAddr, OMNI_NEXUS_CORE_ABI, signer);
      const tx = await core.setAdminMasterWallet(newAdminWallet.trim(), { gasLimit: 120000n });
      showToast?.('Updating Admin Commission Wallet...');
      await waitForTxReceipt(tx.hash);
      showToast?.('Admin Commission Wallet updated on-chain!');
      setNewAdminWallet('');
      await fetchAdminData(true);
    } catch (err) {
      showToast?.(err?.shortMessage || err?.message || 'Failed to update admin wallet');
    } finally {
      setTxPending(false);
    }
  };

  const handleRunDistribution = async (fnName) => {
    if (!isConnected || !walletClient) {
      showToast?.('Please connect your wallet first.');
      return;
    }
    try {
      setTxPending(true);
      const provider = new ethers.BrowserProvider(walletClient);
      const signer = await provider.getSigner();
      const coreAddr = addresses.turbovaultCore || addresses.altruvaCore;
      const core = new ethers.Contract(coreAddr, OMNI_NEXUS_CORE_ABI, signer);
      const tx = fnName === 'matrix'
        ? await core.releaseAllReadyMatrix(20, { gasLimit: 1200000n })
        : fnName === 'sweepCashback'
        ? await core.sweepCashbackPoolToAdmin({ gasLimit: 250000n })
        : fnName === 'sweepJackpot'
        ? await core.sweepJackpotPoolToAdmin({ gasLimit: 250000n })
        : await core.settleFomoJackpot({ gasLimit: 800000n });
      showToast?.('Executing on-chain distribution...');
      await waitForTxReceipt(tx.hash);
      showToast?.('Distribution completed successfully!');
      await fetchAdminData(true);
    } catch (err) {
      showToast?.(err?.shortMessage || err?.message || 'Distribution condition not met yet');
    } finally {
      setTxPending(false);
    }
  };

  const fetchAdminData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const provider = new ethers.JsonRpcProvider(PUBLIC_RPC);
      const coreAddr = addresses.turbovaultCore || addresses.altruvaCore;
      const usdtAddr = addresses.usdt;
      if (!coreAddr || !usdtAddr) return;

      const core = new ethers.Contract(coreAddr, OMNI_NEXUS_CORE_ABI, provider);
      const legacyCore = new ethers.Contract(
        coreAddr,
        [
          'function users(address) view returns (bool registered, uint256 globalIndex, address referrer, uint256 activePackageUSD, uint256 totalPackageUSD, uint256 cumulativeReinvestUSD, uint256 registrationTime, uint256 directCount, uint256 directActiveCount, uint256 claimableEarnings, uint256 totalWithdrawnUSD, uint256 totalEarnedUSD, uint256, uint256, uint256, uint256, uint256, uint256, uint256, uint256)'
        ],
        provider
      );

      const safeCall = async (fn, fallback = 0n) => {
        try {
          return await fn();
        } catch {
          return fallback;
        }
      };

      const onChainUsdt = await safeCall(() => core.usdtToken(), ethers.ZeroAddress);
      const resolvedUsdtAddr = onChainUsdt && onChainUsdt !== ethers.ZeroAddress ? onChainUsdt : usdtAddr;
      const usdt = new ethers.Contract(resolvedUsdtAddr, ERC20_ABI, provider);

      const firstValidAddr = async (fns) => {
        for (const fn of fns) {
          const res = await safeCall(fn, ethers.ZeroAddress);
          if (res && res !== ethers.ZeroAddress) return res;
        }
        return ethers.ZeroAddress;
      };

      const firstValidUint = async (fns) => {
        for (const fn of fns) {
          try {
            const res = await fn();
            if (res !== undefined && res !== null) return res;
          } catch {}
        }
        return 0n;
      };

      const [
        masterWallet,
        apex1,
        left2,
        right3,
        totalVolRaw,
        totalWithdrawnRaw,
        cashbackRaw,
        jackpotRaw,
        stabilityRaw,
        fomoRoundRaw,
        fomoEndRaw,
        userCountRaw,
        matrixCountRaw,
        contractUsdtRaw
      ] = await Promise.all([
        firstValidAddr([() => core.adminMasterWallet(), () => core.owner()]),
        safeCall(() => core.adminApex1(), ethers.ZeroAddress),
        safeCall(() => core.adminLeft2(), ethers.ZeroAddress),
        safeCall(() => core.adminRight3(), ethers.ZeroAddress),
        firstValidUint([() => core.totalSystemVolumeUSD(), () => core.totalCompanyVolumeUSD()]),
        safeCall(() => core.totalSystemWithdrawnUSD(), 0n),
        safeCall(() => core.cashbackPool(), 0n),
        firstValidUint([() => core.fomoJackpotPool(), () => core.jackpotPool()]),
        safeCall(() => core.stabilityPool(), 0n),
        safeCall(() => core.fomoRound(), 0n),
        safeCall(() => core.fomoRoundEndTime(), 0n),
        firstValidUint([() => core.getMonolineCount(), () => core.getGlobalUsersCount()]),
        safeCall(() => core.getPendingMatrixCount(), 0n),
        safeCall(() => usdt.balanceOf(coreAddr), 0n)
      ]);

      const balOf = async (addr) => {
        if (!addr || addr === ethers.ZeroAddress) return 0;
        const raw = await safeCall(() => usdt.balanceOf(addr), 0n);
        return Number(ethers.formatUnits(raw, 18));
      };

      const [adminMasterUsdt, apex1Usdt, left2Usdt, right3Usdt] = await Promise.all([
        balOf(masterWallet),
        balOf(apex1),
        balOf(left2),
        balOf(right3)
      ]);

      // Pending Matrix queue summary (last 50 entries)
      const matrixCount = Number(matrixCountRaw);
      let unreleasedCount = 0;
      let unreleasedUSD = 0;
      const matrixStart = Math.max(0, matrixCount - 50);
      const matrixPromises = [];
      for (let i = matrixStart; i < matrixCount; i++) {
        matrixPromises.push(safeCall(() => core.pendingMatrixQueue(i), null));
      }
      const matrixItems = await Promise.all(matrixPromises);
      matrixItems.forEach((m) => {
        if (m && !m.distributed) {
          unreleasedCount++;
          unreleasedUSD += Number(ethers.formatUnits(m.amount || 0n, 18)) + Number(ethers.formatUnits(m.globalineAmount || 0n, 18));
        }
      });

      const totalUsers = Number(userCountRaw);

      setMetrics({
        adminMasterWallet: masterWallet,
        adminApex1: apex1,
        adminLeft2: left2,
        adminRight3: right3,
        adminMasterUsdt,
        apex1Usdt,
        left2Usdt,
        right3Usdt,
        contractUsdt: Number(ethers.formatUnits(contractUsdtRaw, 18)),
        totalVolumeUSD: Number(ethers.formatUnits(totalVolRaw, 18)),
        totalWithdrawnUSD: Number(ethers.formatUnits(totalWithdrawnRaw, 18)),
        cashbackPoolUSD: Number(ethers.formatUnits(cashbackRaw, 18)),
        jackpotPoolUSD: Number(ethers.formatUnits(jackpotRaw, 18)),
        stabilityPoolUSD: Number(ethers.formatUnits(stabilityRaw, 18)),
        fomoRound: Number(fomoRoundRaw),
        fomoRoundEndTime: Number(fomoEndRaw),
        totalUsers,
        pendingMatrixTotal: matrixCount,
        pendingMatrixUnreleased: unreleasedCount,
        pendingMatrixUSD: unreleasedUSD
      });

      // Fetch registered users (latest up to 100), supporting both monolineUsers & globalUsers
      const maxUsersToFetch = Math.min(totalUsers, 100);
      let useGlobalUsers = false;
      if (maxUsersToFetch > 0) {
        const probe = await safeCall(() => core.monolineUsers(0), ethers.ZeroAddress);
        if (!probe || probe === ethers.ZeroAddress) {
          useGlobalUsers = true;
        }
      }

      const userAddrs = await Promise.all(
        Array.from({ length: maxUsersToFetch }, (_, i) =>
          useGlobalUsers
            ? safeCall(() => core.globalUsers(i), ethers.ZeroAddress)
            : safeCall(() => core.monolineUsers(i), ethers.ZeroAddress)
        )
      );

      // Deduplicate addresses (rebirths push again) while keeping latest index
      const uniqueAddrs = [...new Set(userAddrs.filter((a) => a && a !== ethers.ZeroAddress))];
      const userStructs = await Promise.all(
        uniqueAddrs.map(async (addr) => {
          let u = null;
          try {
            u = await core.users(addr);
          } catch {
            u = await safeCall(() => legacyCore.users(addr), null);
          }
          if (!u) return null;
          const activePkg = Number(ethers.formatUnits(u.activePackageUSD || 0n, 18));
          const totalPkg = Number(ethers.formatUnits(u.totalPackageUSD || u.activePackageUSD || 0n, 18));
          const cumDeposit = u.cumulativeDepositUSD
            ? Number(ethers.formatUnits(u.cumulativeDepositUSD, 18))
            : activePkg;
          const claimableRoi = u.claimableRoiUSD
            ? Number(ethers.formatUnits(u.claimableRoiUSD, 18))
            : Number(ethers.formatUnits(u.claimableEarnings || 0n, 18)) * 0.4;
          const claimableWorking = u.claimableWorkingUSD
            ? Number(ethers.formatUnits(u.claimableWorkingUSD, 18))
            : Number(ethers.formatUnits(u.claimableEarnings || 0n, 18)) * 0.6;

          return {
            address: addr,
            globalIndex: Number(u.globalIndex),
            referrer: u.referrer,
            activePackageUSD: activePkg,
            totalPackageUSD: totalPkg,
            cumulativeDepositUSD: cumDeposit,
            directCount: Number(u.directCount || 0),
            directActiveCount: Number(u.directActiveCount || u.directCount || 0),
            claimableRoiUSD: claimableRoi,
            claimableWorkingUSD: claimableWorking,
            totalWithdrawnUSD: Number(ethers.formatUnits(u.totalWithdrawnUSD || 0n, 18)),
            totalEarnedUSD: Number(ethers.formatUnits(u.totalEarnedUSD || 0n, 18)),
            registrationTime: Number(u.registrationTime || 0),
            rebirthCount: Number(u.rebirthCount || 0)
          };
        })
      );

      const cleanUsers = userStructs.filter(Boolean).sort((a, b) => b.globalIndex - a.globalIndex);
      setUsersList(cleanUsers);

      // If totalSystemWithdrawnUSD isn't exposed on legacy contract, sum from users
      if (totalWithdrawnRaw === 0n && cleanUsers.length > 0) {
        const sumWithdrawn = cleanUsers.reduce((acc, u) => acc + u.totalWithdrawnUSD, 0);
        if (sumWithdrawn > 0) {
          setMetrics((prev) => ({ ...prev, totalWithdrawnUSD: sumWithdrawn }));
        }
      }

      // Compute package tier breakdown
      const tiers = {};
      PACKAGES.forEach((p) => {
        tiers[p] = { count: 0, volume: 0 };
      });
      cleanUsers.forEach((u) => {
        const pkg = Math.round(u.activePackageUSD);
        if (tiers[pkg]) {
          tiers[pkg].count += 1;
          tiers[pkg].volume += u.cumulativeDepositUSD;
        }
      });
      setTierStats(tiers);

      // Fetch recent on-chain events (last 4500 blocks)
      try {
        const latestBlock = await provider.getBlockNumber();
        const fromBlock = Math.max(0, latestBlock - 4500);

        const [regLogs, pkgLogs, withdrawLogs, wheelLogs, cashbackLogs, globalineAdminLogs, directAdminLogs, breakageAdminLogs] = await Promise.all([
          core.queryFilter(core.filters.Registered(), fromBlock, latestBlock).catch(() => []),
          core.queryFilter(core.filters.PackageActivated(), fromBlock, latestBlock).catch(() => []),
          core.queryFilter(core.filters.Withdrawn(), fromBlock, latestBlock).catch(() => []),
          core.queryFilter(core.filters.WheelSpun(), fromBlock, latestBlock).catch(() => []),
          core.queryFilter(core.filters.CashbackClaimed(), fromBlock, latestBlock).catch(() => []),
          masterWallet && masterWallet !== ethers.ZeroAddress
            ? core.queryFilter(core.filters.GlobalineYieldPaid(null, masterWallet), fromBlock, latestBlock).catch(() => [])
            : Promise.resolve([]),
          masterWallet && masterWallet !== ethers.ZeroAddress
            ? core.queryFilter(core.filters.VelocityCommissionPaid(null, masterWallet), fromBlock, latestBlock).catch(() => [])
            : Promise.resolve([]),
          masterWallet && masterWallet !== ethers.ZeroAddress
            ? core.queryFilter(core.filters.AdminBreakageCredited(null, masterWallet), fromBlock, latestBlock).catch(() => [])
            : Promise.resolve([])
        ]);

        const adminGlobalineSum = globalineAdminLogs.reduce(
          (sum, l) => sum + Number(ethers.formatUnits(l.args?.amountUSD || 0n, 18)),
          0
        );
        const adminDirectSum = directAdminLogs
          .filter((l) => Number(l.args?.level || 0) === 0)
          .reduce((sum, l) => sum + Number(ethers.formatUnits(l.args?.amountUSD || 0n, 18)), 0);
        const totalBreakageSum = breakageAdminLogs.reduce(
          (sum, l) => sum + Number(ethers.formatUnits(l.args?.amountUSD || 0n, 18)),
          0
        );

        setMetrics((prev) => ({
          ...prev,
          adminGlobalineReturnUSD: adminGlobalineSum,
          adminDirectRewardUSD: adminDirectSum,
          adminBreakageUSD: Math.max(0, totalBreakageSum - adminDirectSum)
        }));

        const combined = [
          ...regLogs.map((l) => ({
            type: 'Registered',
            user: l.args?.user,
            amount: Number(ethers.formatUnits(l.args?.packageUSD || 0n, 18)),
            detail: `Index #${Number(l.args?.globalIndex || 0)} · Ref ${shortAddr(l.args?.referrer)}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...pkgLogs.map((l) => ({
            type: l.args?.isRebirth ? 'Rebirth Package' : 'Package Activated',
            user: l.args?.user,
            amount: Number(ethers.formatUnits(l.args?.packageUSD || 0n, 18)),
            detail: `10% Admin Cut: ${fmtUSD(Number(ethers.formatUnits(l.args?.packageUSD || 0n, 18)) * 0.1)}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...withdrawLogs.map((l) => ({
            type: l.args?.isRoiWithdrawal ? 'ROI Withdrawn' : 'Working Withdrawn',
            user: l.args?.user,
            amount: Number(ethers.formatUnits(l.args?.sentToWalletUSD || 0n, 18)),
            detail: `Reinvested: ${fmtUSD(Number(ethers.formatUnits(l.args?.reinvestedUSD || 0n, 18)))}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...wheelLogs.map((l) => ({
            type: 'Spin Wheel Win',
            user: l.args?.user,
            amount: Number(ethers.formatUnits(l.args?.prizeAmountUSD || 0n, 18)),
            detail: `Prize Slot #${Number(l.args?.prizeIndex || 0) + 1}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...cashbackLogs.map((l) => ({
            type: '72H Cashback Claimed',
            user: l.args?.user,
            amount: Number(ethers.formatUnits(l.args?.refundUSD || 0n, 18)),
            detail: '3-Direct Alpha Surge',
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          }))
        ]
          .sort((a, b) => b.blockNumber - a.blockNumber)
          .slice(0, 40);

        setRecentEvents(combined);
        setEventsNote(`Showing activity from last 4,500 blocks (#${fromBlock} → #${latestBlock})`);
      } catch {
        setEventsNote('Recent RPC event logs unavailable right now.');
      }

      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('AdminDashboard fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminData(false);
    const id = setInterval(() => fetchAdminData(false), 30000);
    return () => clearInterval(id);
  }, [fetchAdminData]);

  const filteredUsers = usersList.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.address.toLowerCase().includes(q) ||
      (u.referrer && u.referrer.toLowerCase().includes(q)) ||
      String(u.globalIndex).includes(q)
    );
  });

  const expectedAdminCutUSD = metrics.totalVolumeUSD * 0.1;

  return (
    <div className="admin-dash-wrap">
      {/* Header Banner */}
      <div className="admin-hero glass-panel">
        <div className="admin-hero-left">
          <div className="admin-badge">
            <ShieldCheck size={14} /> PROTOCOL COMMAND &amp; ANALYTICS CENTER
          </div>
          <h1>Admin Activity Dashboard</h1>
          <p className="admin-sub">
            Live on-chain telemetry for Master Admin 10% Wallet, Contract TVL, Community Pools, and User Activity.
          </p>
        </div>

        <div className="admin-hero-right">
          <div className="admin-contract-pill">
            <span>Core: {shortAddr(addresses.turbovaultCore || addresses.altruvaCore)}</span>
            <button
              type="button"
              onClick={() => handleCopy(addresses.turbovaultCore || addresses.altruvaCore, 'core')}
              title="Copy Contract Address"
            >
              {copiedKey === 'core' ? <Check size={13} /> : <Copy size={13} />}
            </button>
            <a
              href={`${BSCSCAN_BASE}/address/${addresses.turbovaultCore || addresses.altruvaCore}`}
              target="_blank"
              rel="noreferrer"
              title="View on BscScan"
            >
              <ExternalLink size={13} />
            </a>
          </div>

          <button
            type="button"
            className="admin-refresh-btn"
            onClick={() => fetchAdminData(true)}
            disabled={refreshing}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            {refreshing ? 'Syncing...' : 'Refresh Live Data'}
          </button>
          {lastUpdated && <span className="admin-updated">Last synced: {lastUpdated}</span>}
        </div>
      </div>

      {/* Section Switcher */}
      <div className="admin-subtabs">
        <button
          className={activeSection === 'overview' ? 'active' : ''}
          onClick={() => setActiveSection('overview')}
        >
          <TrendingUp size={15} /> Wallets &amp; Pools
        </button>
        <button
          className={activeSection === 'activity' ? 'active' : ''}
          onClick={() => setActiveSection('activity')}
        >
          <Activity size={15} /> Live Activity ({recentEvents.length})
        </button>
        <button
          className={activeSection === 'users' ? 'active' : ''}
          onClick={() => setActiveSection('users')}
        >
          <Users size={15} /> Registered Users ({usersList.length})
        </button>
      </div>

      {loading ? (
        <div className="admin-loading glass-panel">
          <RefreshCw size={26} className="spin gold" />
          <p>Reading live blockchain state from BSC Testnet...</p>
        </div>
      ) : (
        <>
          {activeSection === 'overview' && (
            <>
              {/* Master Admin Wallet & TVL Highlight Cards */}
              <div className="admin-wallet-grid">
                <div className="admin-wallet-card highlight glass-panel">
                  <div className="awc-top">
                    <span className="awc-label">10% MASTER ADMIN WALLET</span>
                    <Wallet size={18} className="gold" />
                  </div>
                  <div className="awc-balance">{fmtUSD(metrics.adminMasterUsdt)}</div>
                  <div className="awc-sub">
                    Estimated 10% Total Volume Cut: <strong>{fmtUSD(expectedAdminCutUSD)}</strong>
                  </div>
                  <div className="awc-addr-row">
                    <code>{metrics.adminMasterWallet || '—'}</code>
                    <div className="awc-actions">
                      <button
                        type="button"
                        onClick={() => handleCopy(metrics.adminMasterWallet, 'master')}
                        title="Copy Master Wallet"
                      >
                        {copiedKey === 'master' ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                      {metrics.adminMasterWallet && (
                        <a
                          href={`${BSCSCAN_BASE}/address/${metrics.adminMasterWallet}#tokentxns`}
                          target="_blank"
                          rel="noreferrer"
                          title="View USDT Transfers on BscScan"
                        >
                          <ArrowUpRight size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="admin-wallet-card glass-panel">
                  <div className="awc-top">
                    <span className="awc-label">CONTRACT USDT LIQUIDITY (TVL)</span>
                    <DollarSign size={18} className="cyan" />
                  </div>
                  <div className="awc-balance cyan-text">{fmtUSD(metrics.contractUsdt)}</div>
                  <div className="awc-sub">
                    Backing ROI, Pending Matrix, Cashback &amp; Jackpot pools
                  </div>
                  <div className="awc-addr-row">
                    <code>{shortAddr(addresses.turbovaultCore || addresses.altruvaCore)}</code>
                    <a
                      href={`${BSCSCAN_BASE}/address/${addresses.turbovaultCore || addresses.altruvaCore}#tokentxns`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      BscScan <ArrowUpRight size={13} />
                    </a>
                  </div>
                </div>
              </div>

              {/* Admin Commission Wallet & Distribution Controls */}
              <div className="admin-section-card glass-panel">
                <h3><Send size={16} className="gold" /> Admin Commission Wallet &amp; Distribution Controls</h3>
                <p className="admin-sub">
                  All 10% admin commission + direct/uplevel dummy shares route automatically to <code>adminMasterWallet</code>.
                  User pool payouts are paid from the smart contract TVL above.
                </p>

                <form className="admin-wallet-form" onSubmit={handleUpdateAdminWallet}>
                  <input
                    type="text"
                    placeholder="Enter new 0x wallet address for Admin Commissions..."
                    value={newAdminWallet}
                    onChange={(e) => setNewAdminWallet(e.target.value)}
                    disabled={txPending}
                  />
                  <button
                    type="submit"
                    className="admin-refresh-btn"
                    disabled={txPending || !isConnected}
                  >
                    {txPending ? 'Processing...' : 'Set Commission Wallet'}
                  </button>
                </form>

                <div className="admin-dist-actions">
                  <button
                    type="button"
                    className="admin-dist-btn"
                    onClick={() => handleRunDistribution('matrix')}
                    disabled={txPending || !isConnected}
                  >
                    Release Ready 10-Day Matrix
                  </button>
                  <button
                    type="button"
                    className="admin-dist-btn"
                    onClick={() => handleRunDistribution('jackpot')}
                    disabled={txPending || !isConnected}
                  >
                    Settle 24H Jackpot Round
                  </button>
                  <button
                    type="button"
                    className="admin-dist-btn"
                    onClick={() => handleRunDistribution('sweepCashback')}
                    disabled={txPending || !isConnected || metrics.cashbackPoolUSD <= 0}
                  >
                    Transfer 72H Cashback (${metrics.cashbackPoolUSD.toFixed(2)}) to Admin
                  </button>
                  <button
                    type="button"
                    className="admin-dist-btn"
                    onClick={() => handleRunDistribution('sweepJackpot')}
                    disabled={txPending || !isConnected || metrics.jackpotPoolUSD <= 0}
                  >
                    Transfer Jackpot (${metrics.jackpotPoolUSD.toFixed(2)}) to Admin
                  </button>
                  {address && (
                    <span className="admin-note">
                      Connected: <code>{shortAddr(address)}</code>
                    </span>
                  )}
                </div>
              </div>

              {/* System KPIs */}
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card glass-panel">
                  <span className="kpi-title">Total System Volume</span>
                  <strong className="kpi-val gold-text">{fmtUSD(metrics.totalVolumeUSD)}</strong>
                  <span className="kpi-note">100% cumulative package deposits</span>
                </div>

                <div className="admin-kpi-card glass-panel">
                  <span className="kpi-title">Total System Withdrawn</span>
                  <strong className="kpi-val green-text">{fmtUSD(metrics.totalWithdrawnUSD)}</strong>
                  <span className="kpi-note">Paid to user wallets</span>
                </div>

                <div className="admin-kpi-card glass-panel">
                  <span className="kpi-title">Total Registered Wallets</span>
                  <strong className="kpi-val">{metrics.totalUsers}</strong>
                  <span className="kpi-note">Global Monoline entries</span>
                </div>

                <div className="admin-kpi-card glass-panel">
                  <span className="kpi-title">10-Day Matrix Queue</span>
                  <strong className="kpi-val">{metrics.pendingMatrixUnreleased} Pending</strong>
                  <span className="kpi-note">
                    {fmtUSD(metrics.pendingMatrixUSD)} awaiting release ({metrics.pendingMatrixTotal} total)
                  </span>
                </div>

                <div className="admin-kpi-card glass-panel">
                  <span className="kpi-title">72H Cashback Pool (10%)</span>
                  <strong className="kpi-val cyan-text">{fmtUSD(metrics.cashbackPoolUSD)}</strong>
                  <span className="kpi-note">Available for 3-direct cashback</span>
                </div>

                <div className="admin-kpi-card glass-panel">
                  <span className="kpi-title">Jackpot &amp; Spin Pool (5%)</span>
                  <strong className="kpi-val gold-text">{fmtUSD(metrics.jackpotPoolUSD)}</strong>
                  <span className="kpi-note">Round #{metrics.fomoRound}</span>
                </div>

                <div className="admin-kpi-card glass-panel">
                  <span className="kpi-title">Stability / Spillover Pool</span>
                  <strong className="kpi-val">{fmtUSD(metrics.stabilityPoolUSD)}</strong>
                  <span className="kpi-note">Breakage &amp; overflow reserve</span>
                </div>

                <div className="admin-kpi-card glass-panel">
                  <span className="kpi-title">Admin Globaline Return</span>
                  <strong className="kpi-val cyan-text">{fmtUSD(metrics.adminGlobalineReturnUSD)}</strong>
                  <span className="kpi-note">Globaline yield received by Admin</span>
                </div>

                <div className="admin-kpi-card glass-panel">
                  <span className="kpi-title">Admin Direct 13% Return</span>
                  <strong className="kpi-val gold-text">{fmtUSD(metrics.adminDirectRewardUSD)}</strong>
                  <span className="kpi-note">Direct 13% &amp; excess pkg to Admin</span>
                </div>

                <div className="admin-kpi-card glass-panel">
                  <span className="kpi-title">Admin Downstream Breakage</span>
                  <strong className="kpi-val green-text">{fmtUSD(metrics.adminBreakageUSD)}</strong>
                  <span className="kpi-note">Matrix/Globaline unfilled, 21st+ &amp; 17% to Admin</span>
                </div>
              </div>

              {/* Package Tier Breakdown */}
              <div className="admin-section-card glass-panel">
                <h3><Layers size={16} /> Package Tier Distribution (Active Users)</h3>
                <div className="admin-tier-grid">
                  {PACKAGES.map((pkg) => (
                    <div className="admin-tier-box" key={pkg}>
                      <span className="tier-price">${pkg}</span>
                      <strong>{tierStats[pkg]?.count || 0} Users</strong>
                      <small>{fmtUSD(tierStats[pkg]?.volume || 0)}</small>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeSection === 'activity' && (
            <div className="admin-section-card glass-panel">
              <div className="admin-table-head">
                <h3><Activity size={16} /> On-Chain Activity Feed</h3>
                <span className="admin-note"><Clock size={13} /> {eventsNote}</span>
              </div>

              {recentEvents.length === 0 ? (
                <div className="admin-empty">
                  No recent events found in the last 4,500 blocks. Use BscScan for full historical logs.
                </div>
              ) : (
                <div className="admin-table-scroll">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Event</th>
                        <th>User Wallet</th>
                        <th>Amount (USDT)</th>
                        <th>Details</th>
                        <th>Block / Tx</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentEvents.map((ev, idx) => (
                        <tr key={`${ev.txHash}-${idx}`}>
                          <td>
                            <span className={`ev-pill ${ev.type.toLowerCase().replace(/\s+/g, '-')}`}>
                              {ev.type}
                            </span>
                          </td>
                          <td>
                            <a href={`${BSCSCAN_BASE}/address/${ev.user}`} target="_blank" rel="noreferrer">
                              {shortAddr(ev.user)}
                            </a>
                          </td>
                          <td className="gold-text">{fmtUSD(ev.amount)}</td>
                          <td>{ev.detail}</td>
                          <td>
                            <a href={`${BSCSCAN_BASE}/tx/${ev.txHash}`} target="_blank" rel="noreferrer">
                              #{ev.blockNumber} <ExternalLink size={12} />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeSection === 'users' && (
            <div className="admin-section-card glass-panel">
              <div className="admin-table-head">
                <h3><Users size={16} /> Registered Wallets ({filteredUsers.length})</h3>
                <div className="admin-search-box">
                  <Search size={14} />
                  <input
                    type="text"
                    placeholder="Search wallet, referrer or index..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="admin-table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Wallet</th>
                      <th>Package</th>
                      <th>Earned</th>
                      <th>Withdrawn</th>
                      <th>Claimable</th>
                      <th>Directs</th>
                      <th>Referrer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.address}>
                        <td>#{u.globalIndex}</td>
                        <td>
                          <a href={`${BSCSCAN_BASE}/address/${u.address}`} target="_blank" rel="noreferrer">
                            {shortAddr(u.address)}
                          </a>
                        </td>
                        <td className="cyan-text">${u.activePackageUSD.toFixed(0)}</td>
                        <td className="gold-text">{fmtUSD(u.totalEarnedUSD)}</td>
                        <td className="green-text">{fmtUSD(u.totalWithdrawnUSD)}</td>
                        <td>{fmtUSD(u.claimableRoiUSD + u.claimableWorkingUSD)}</td>
                        <td>{u.directActiveCount}</td>
                        <td>{shortAddr(u.referrer)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
