import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { 
  Wallet, TrendingUp, Users, Award, Gift, ArrowUpRight, Copy, Check, 
  ExternalLink, Sparkles, RefreshCw, Layers, ShieldCheck, ChevronRight, 
  Clock, AlertTriangle, Flame, Zap, Lock, Unlock, PlayCircle, History 
} from 'lucide-react';
import AltruvaLogo from './AltruvaLogo';
import addresses from '../addresses';
import { OMNI_NEXUS_CORE_ABI } from '../abis';
import { withReadProviders } from '../utils/readProvider';
import { PROTOCOL_PACKAGES, LEADER_MECHANISMS, WITHDRAWAL_RULES, getGlobalineReach } from '../planConfig';

export default function Dashboard({
  address,
  isConnected,
  usdtBalance,
  userData,
  openLevels,
  totalUsers = 0,
  totalCompanyVolume = 0,
  fomoJackpotUSD = 0,
  onOpenWithdraw,
  onBuyPackage,
  txLoading,
  onNavigateTab,
  showToast,
  onClaimFaucet,
  faucetLoading,
  isTestnet
}) {
  const [selectedPkg, setSelectedPkg] = useState(100);
  const [sponsorInput, setSponsorInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [txHistory, setTxHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const bscScanBase = addresses.chainId === '0x38'
    ? 'https://bscscan.com'
    : 'https://testnet.bscscan.com';

  const loadUserHistory = useCallback(async () => {
    const coreAddr = addresses.turbovaultCore || addresses.altruvaCore;
    if (!address || !coreAddr) {
      setTxHistory([]);
      return;
    }
    setHistoryLoading(true);
    try {
      await withReadProviders(async (provider) => {
        const core = new ethers.Contract(coreAddr, OMNI_NEXUS_CORE_ABI, provider);
        const latestBlock = await provider.getBlockNumber();
        const fromBlock = Math.max(0, latestBlock - 4500);

        const [pkgLogs, withdrawLogs, velLogs, globLogs, cashLogs, spinLogs] = await Promise.all([
          core.queryFilter(core.filters.PackageActivated(address), fromBlock, latestBlock).catch(() => []),
          core.queryFilter(core.filters.Withdrawn(address), fromBlock, latestBlock).catch(() => []),
          core.queryFilter(core.filters.VelocityCommissionPaid(null, address), fromBlock, latestBlock).catch(() => []),
          core.queryFilter(core.filters.GlobalineYieldPaid(null, address), fromBlock, latestBlock).catch(() => []),
          core.queryFilter(core.filters.CashbackClaimed(address), fromBlock, latestBlock).catch(() => []),
          core.queryFilter(core.filters.WheelSpun(address), fromBlock, latestBlock).catch(() => [])
        ]);

        const items = [
          ...pkgLogs.map((l) => ({
            type: l.args?.isRebirth ? 'Rebirth Package' : 'Package Activated',
            amount: Number(ethers.formatUnits(l.args?.packageUSD || 0n, 18)),
            detail: 'Package Deposit',
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...withdrawLogs.map((l) => ({
            type: l.args?.isRoiWithdrawal ? 'ROI Withdrawn' : 'Working Withdrawn',
            amount: Number(ethers.formatUnits(l.args?.sentToWalletUSD || 0n, 18)),
            detail: `Cash: $${Number(ethers.formatUnits(l.args?.sentToWalletUSD || 0n, 18)).toFixed(2)} · Reinvest: $${Number(ethers.formatUnits(l.args?.reinvestedUSD || 0n, 18)).toFixed(2)}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...velLogs.map((l) => ({
            type: Number(l.args?.level || 0) === 0 ? 'Direct 13% Reward' : `Matrix L${Number(l.args?.level || 0)}`,
            amount: Number(ethers.formatUnits(l.args?.amountUSD || 0n, 18)),
            detail: `From ${String(l.args?.source || '').slice(0, 6)}...${String(l.args?.source || '').slice(-4)}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...globLogs.map((l) => ({
            type: 'Globaline Yield',
            amount: Number(ethers.formatUnits(l.args?.amountUSD || 0n, 18)),
            detail: `From ${String(l.args?.source || '').slice(0, 6)}...${String(l.args?.source || '').slice(-4)}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...cashLogs.map((l) => ({
            type: '72H Cashback',
            amount: Number(ethers.formatUnits(l.args?.refundUSD || 0n, 18)),
            detail: '3-Direct Fast Bonus',
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...spinLogs.map((l) => ({
            type: 'Spin Wheel Win',
            amount: Number(ethers.formatUnits(l.args?.prizeAmountUSD || 0n, 18)),
            detail: `Slot #${Number(l.args?.prizeIndex || 0) + 1}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          }))
        ]
          .sort((a, b) => b.blockNumber - a.blockNumber)
          .slice(0, 30);

        setTxHistory(items);
      });
    } catch (err) {
      console.warn('User history fetch error:', err);
    } finally {
      setHistoryLoading(false);
    }
  }, [address]);

  useEffect(() => {
    if (isConnected && address) {
      loadUserHistory();
    } else {
      setTxHistory([]);
    }
  }, [isConnected, address, loadUserHistory]);

  // 2h 15m Ghost Position Timer (02:15:00 Reverse Countdown for unactivated wallets)
  const [ghostSeconds, setGhostSeconds] = useState(8100); // 2h 15m (8100s)

  // Auto-detect sponsor from URL query (?ref=0x...) or saved localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlRef = params.get('ref');
      let savedRef = '';
      try {
        if (urlRef && /^0x[a-fA-F0-9]{40}$/.test(urlRef)) {
          localStorage.setItem('turbovault_ref', urlRef);
          savedRef = urlRef;
        } else {
          const stored = localStorage.getItem('turbovault_ref');
          if (stored && /^0x[a-fA-F0-9]{40}$/.test(stored)) {
            savedRef = stored;
          }
        }
      } catch (e) {}

      if (savedRef && (!address || savedRef.toLowerCase() !== address.toLowerCase())) {
        setSponsorInput(savedRef);
      }
    }
  }, [address]);

  useEffect(() => {
    const timer = setInterval(() => {
      setGhostSeconds(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const referralUrl = typeof window !== 'undefined' && address 
    ? `${window.location.origin}/?ref=${address}` 
    : 'https://turbovaultglobal.live/?ref=0x000...';

  const copyReferral = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    showToast('Direct sponsor link copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const isRegistered = Boolean(userData && userData.registered);
  const activePkg = Number(userData?.activePackageUSD || userData?.totalPackageUSD || 0);
  const totalEarned = Number(userData?.totalEarnedUSD || 0);
  const hardCap3X = activePkg * 3;
  const hardCapPercent = hardCap3X > 0 ? Math.min(100, (totalEarned / hardCap3X) * 100) : 0;

  const directs = Number(userData?.directActiveCount || userData?.directCount || 0);
  const isWorkingUnlocked = directs >= 3;

  // Quantum ROI state
  const claimableRoi = Number(userData?.claimableRoiUSD ?? 0);
  const claimableWorking = Number(userData?.claimableWorkingUSD ?? 0);
  const totalClaimable = claimableRoi + claimableWorking;

  // Calculate 72H Cashback Surge time dynamically from on-chain registration timestamp
  const getCashbackCountdown = () => {
    if (!userData?.registrationTime) return "72:00:00";
    const deadline = userData.registrationTime + (72 * 3600);
    const now = Math.floor(Date.now() / 1000);
    const diff = deadline - now;
    if (diff <= 0) return "00:00:00 (Expired)";
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="dashboard-wrap">
      {/* 10-Minute Ghost Position FOMO Banner (Compact & Sleek Web3 Alert Bar) */}
      {!isRegistered && (
        <div className="ghost-position-banner glass-panel compact-ghost-card">
          <div className="gpb-compact-main">
            <div className="gpb-compact-header">
              <div className="gpb-compact-tag-group">
                <div className="gpb-mini-icon">
                  <Clock size={15} className="gold pulse" />
                </div>
                <span className="gpb-badge">10-MIN GHOST POSITION</span>
                <span className="gpb-warning">ACTION REQUIRED</span>
              </div>
              
              <div className="gpb-compact-timer-box">
                <span className="gpb-timer-lbl">EXPIRES:</span>
                <strong className="gpb-timer-val gold-gradient-text">
                  {formatTimer(ghostSeconds)}
                </strong>
              </div>
            </div>

            <div className="gpb-compact-body">
              <div className="gpb-compact-info">
                <h4>Temporary Monoline Slot Locked!</h4>
                <p>Incoming participants queuing below your wallet.</p>
                <div className="gpb-micro-stats">
                  <span>Vol: <strong className="green-txt">${Number(totalCompanyVolume || 0).toLocaleString()} USDT</strong></span>
                  <span className="dot">•</span>
                  <span>Queue: <strong className="cyan-gradient-text">{totalUsers || 0} Wallets</strong></span>
                </div>
              </div>

              <div className="gpb-compact-action">
                <button 
                  className="gpb-activate-btn compact-btn"
                  onClick={() => {
                    const el = document.getElementById('activation-box');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <Zap size={14} /> <span>Activate Slot</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Identity / Global Header */}
      <div className="user-id-bar glass-panel">
        <div className="id-left">
          <div className="global-badge">
            <span className="lbl">GLOBAL MONOLINE ID</span>
            <strong className="id-val cyan-gradient-text">
              {isRegistered && userData?.globalIndex ? `#${userData.globalIndex}` : (isConnected ? 'Pending Activation' : '---')}
            </strong>
          </div>
          <div className="user-meta">
            <span className="addr-txt">
              {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Wallet Not Connected'}
            </span>
            <span className={`status-pill ${isRegistered ? 'active' : 'inactive'}`}>
              {isRegistered ? '● Active TurboVault Node' : '○ Ghost Position Reserved'}
            </span>
            {userData?.isVipFastTrack && (
              <span className="vip-tag gold-gradient-text">★ VIP FAST-TRACK SLOT</span>
            )}
          </div>
        </div>

        <div className="ref-link-box">
          <span className="ref-lbl">YOUR DIRECT SPONSOR LINK (13% DIRECT REWARD)</span>
          <div className="ref-input-group">
            <input type="text" readOnly value={referralUrl} />
            <button className="copy-btn" onClick={copyReferral}>
              {copied ? <Check size={16} className="green" /> : <Copy size={16} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>

      {/* Unlimited Earning & Smart Compounding Gauge */}
      {isRegistered && (
        <div className="hardcap-gauge-card glass-panel">
          <div className="hc-header">
            <div className="hc-title-box">
              <span className="hc-pill gold-gradient-text">NO WORKING CAP</span>
              <h4>UNLIMITED EARNING &amp; SMART COMPOUNDING</h4>
            </div>
            <div className="hc-stats">
              <span>Earned: <strong>${totalEarned.toFixed(2)} USDT</strong> / <strong className="green-txt">∞ UNLIMITED</strong></span>
            </div>
          </div>
          <div className="hc-progress-track">
            <div className="hc-progress-bar" style={{ width: `${Math.min(100, Math.max(15, hardCapPercent))}%` }}></div>
          </div>
          <div className="hc-footer">
            <small>
              All earnings from Daily Growth ROI, Velocity Matrix, Globaline, Cashback &amp; Spin Wheel are <strong>UNLIMITED</strong>!
            </small>
          </div>
        </div>
      )}

      {/* Financials & Balances Grid */}
      <div className="stats-grid">
        {/* Card 1: Total Available Earnings */}
        <div className="stat-card glass-panel highlight-card">
          <div className="stat-top">
            <span className="stat-label">TOTAL CLAIMABLE USDT</span>
            <span className="stat-icon cyan-glow"><Wallet size={20} /></span>
          </div>
          <div className="stat-value-row">
            <strong className="stat-amount cyan-gradient-text">
              ${totalClaimable.toFixed(2)}
            </strong>
            <span className="stat-cur">USDT</span>
          </div>
          <div className="balance-breakdown-sub">
            <span>ROI Vault (Unlocked): <strong>${claimableRoi.toFixed(2)}</strong></span>
            <span>Working (3 Directs Req): <strong>${claimableWorking.toFixed(2)}</strong></span>
          </div>
          <div className="stat-action-row">
            <button 
              className="quick-withdraw-btn"
              onClick={onOpenWithdraw}
              disabled={totalClaimable < 5}
            >
              <RefreshCw size={14} /> Withdraw ($5 Min)
            </button>
          </div>
        </div>

        {/* Card 2: Active Package Tier */}
        <div className="stat-card glass-panel">
          <div className="stat-top">
            <span className="stat-label">ACTIVE PACKAGE TIER</span>
            <span className="stat-icon gold-glow"><Layers size={20} /></span>
          </div>
          <div className="stat-value-row">
            <strong className="stat-amount gold-gradient-text">
              ${activePkg.toFixed(0)}
            </strong>
            <span className="stat-cur">USDT</span>
          </div>
          <div className="stat-sub-info">
            <span>Globaline Reach: <strong>{getGlobalineReach(activePkg).reach} (30%)</strong></span>
            <small>{activePkg > 0 ? `${getGlobalineReach(activePkg).total} Wallets Active Yielding` : 'Activate Package to Unlock'}</small>
          </div>
        </div>

        {/* Card 3: Quantum ROI Status */}
        <div className="stat-card glass-panel">
          <div className="stat-top">
            <span className="stat-label">DAILY GROWTH ROI POOL</span>
            <span className="stat-icon cyan-glow"><Flame size={20} /></span>
          </div>
          <div className="stat-value-row">
            <strong className="stat-amount green-txt">
              {(directs >= 3 || !isRegistered || (userData?.registrationTime && (Date.now() / 1000 - userData.registrationTime) < 10 * 86400)) ? '1.0% DAILY' : '0.5% DAILY'}
            </strong>
            <span className="stat-cur">{directs >= 3 ? '3+ DIRECTS' : '10-DAY WINDOW'}</span>
          </div>
          <div className="stat-sub-info">
            <small>First 10 days 1% daily; 0.5% after if &lt; 3 directs (1% with 3+ directs).</small>
          </div>
        </div>

        {/* Card 4: Team & Working Status */}
        <div className="stat-card glass-panel">
          <div className="stat-top">
            <span className="stat-label">DIRECT REFERRALS</span>
            <span className="stat-icon gold-glow"><Users size={20} /></span>
          </div>
          <div className="stat-value-row">
            <strong className="stat-amount gold-gradient-text">
              {directs}
            </strong>
            <span className="stat-cur">Active Directs</span>
          </div>
          <div className="stat-sub-info">
            <div className="lock-status-pill">
              {isWorkingUnlocked ? (
                <span className="green-txt"><Unlock size={12} /> Working Ledger Unlocked</span>
              ) : (
                <span className="yellow-txt"><Lock size={12} /> Need {3 - directs} more for Working Withdrawal</span>
              )}
            </div>
            <small>Level 1 Pays 13% Fixed Reward</small>
          </div>
        </div>
      </div>

      {/* 72H Alpha Cashback Surge Mission Box */}
      <div className="cashback-mission-card glass-panel">
        <div className="cm-left">
          <div className="cm-badge-row">
            <span className="cm-badge gold"><Gift size={14} /> 3-DIRECT FAST CASHBACK (72H)</span>
            <span className="cm-pill cyan-gradient-text">7.70% INSTANT CASHBACK MISSION</span>
          </div>
          <h3>Sponsor 3 Direct Active Members within 72 Hours</h3>
          <p>
            Complete this mission within 72 hours of your package activation to receive an immediate{' '}
            <strong>7.70% instant cashback</strong>!
          </p>
          <div className="cm-progress-row">
            <div className="cm-dots">
              <span className={`cm-dot ${directs >= 1 ? 'done' : ''}`}>1</span>
              <span className={`cm-dot ${directs >= 2 ? 'done' : ''}`}>2</span>
              <span className={`cm-dot ${directs >= 3 ? 'done' : ''}`}>3</span>
            </div>
            <span className="cm-status-txt">
              {directs >= 3 ? '🎉 Mission Accomplished! 7.70% Cashback Claimable' : `${directs}/3 Directs Verified`}
            </span>
          </div>
        </div>
        <div className="cm-right">
          <span className="cm-timer-lbl">MISSION WINDOW</span>
          <strong className="cm-timer cyan-gradient-text">{getCashbackCountdown()}</strong>
          <small className="cm-note">Unclaimed funds roll into Community Airdrop Pool</small>
        </div>
      </div>

      {/* Package Activation / Upgrade Section */}
      <div id="activation-box" className="activation-section glass-panel">
        <div className="sec-header">
          <div className="sec-title-box">
            <AltruvaLogo size={28} />
            <div>
              <h3>{isRegistered ? `Active Packages Total: $${activePkg} USDT — Buy Additional Package` : 'Activate TurboVault Community Package'}</h3>
            </div>
          </div>
          <div className="wallet-bal-pill-group">
            <div className="wallet-bal-pill">
              <span>Wallet USDT:</span> <strong>${Number(usdtBalance || 0).toFixed(2)}</strong>
            </div>
            {isTestnet && onClaimFaucet && (
              <button
                type="button"
                className="faucet-pill-btn"
                onClick={onClaimFaucet}
                disabled={faucetLoading}
              >
                <Gift size={14} /> {faucetLoading ? 'Minting...' : '+ 100 Free USDT'}
              </button>
            )}
          </div>
        </div>

        {/* 6 Preset Packages */}
        <div className="preset-pkgs-grid">
          {PROTOCOL_PACKAGES.map(pkg => (
            <div 
              key={pkg.val}
              className={`preset-pkg-card glass-panel ${selectedPkg === pkg.val ? 'selected' : ''}`}
              onClick={() => setSelectedPkg(pkg.val)}
            >
              <div className="pkg-card-top">
                <span className="p-tag">{pkg.tier}</span>
                <span className="p-price gold-gradient-text">${pkg.val} USDT</span>
              </div>
              <strong className="p-levels">{pkg.monolineReach} · {pkg.maxDepth} Levels Depth</strong>
            </div>
          ))}
        </div>

        {/* Sponsor input for fresh registration */}
        {!isRegistered && (
          <div className="reg-inputs-row">
            <div className="input-group full-width">
              <label>Direct Sponsor Address (Receives 13% Instant Reward):</label>
              <input 
                type="text" 
                placeholder="0x... (Defaults to Genesis Apex Master #1 if empty)"
                value={sponsorInput}
                onChange={e => setSponsorInput(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Buy / Activate Button */}
        <div className="activation-submit-row">
          <button 
            className="activate-btn"
            onClick={() => onBuyPackage(selectedPkg, sponsorInput, 0)}
            disabled={txLoading || selectedPkg < 25}
          >
            {txLoading ? (
              <span>Processing Transaction on BNB Chain...</span>
            ) : isRegistered ? (
              <span>
                {`Buy Additional $${selectedPkg} TurboVault Package`} ➔
              </span>
            ) : (
              <span>
                {`Activate $${selectedPkg} TurboVault Package`} ➔
              </span>
            )}
          </button>
        </div>
      </div>

      {/* User On-Chain Transaction History */}
      <div id="user-tx-history" className="user-history-section glass-panel">
        <div className="uh-header">
          <div className="uh-title">
            <History size={18} className="cyan" />
            <h3>My Transaction History</h3>
          </div>
          <div className="uh-actions">
            {address && (
              <a
                href={`${bscScanBase}/address/${address}#tokentxns`}
                target="_blank"
                rel="noreferrer"
                className="uh-scan-link"
              >
                BscScan <ExternalLink size={12} />
              </a>
            )}
            <button
              type="button"
              className="uh-refresh-btn"
              onClick={loadUserHistory}
              disabled={historyLoading}
            >
              <RefreshCw size={13} className={historyLoading ? 'spin' : ''} />
              {historyLoading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </div>

        {historyLoading && txHistory.length === 0 ? (
          <div className="uh-empty">Loading your on-chain transactions...</div>
        ) : txHistory.length === 0 ? (
          <div className="uh-empty">
            No recent transactions found in the last 4,500 blocks. Use the BscScan link above for full history.
          </div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Amount (USDT)</th>
                  <th>Details</th>
                  <th>Tx</th>
                </tr>
              </thead>
              <tbody>
                {txHistory.map((item, idx) => (
                  <tr key={`${item.txHash}-${idx}`}>
                    <td><span className="ev-pill">{item.type}</span></td>
                    <td className="gold-text">${item.amount.toFixed(2)}</td>
                    <td>{item.detail}</td>
                    <td>
                      <a
                        href={`${bscScanBase}/tx/${item.txHash}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        #{item.blockNumber} <ExternalLink size={12} />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
