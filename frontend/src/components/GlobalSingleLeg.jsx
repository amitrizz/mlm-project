import React, { useState } from 'react';
import { 
  Users, Shield, ArrowUp, ArrowDown, Lock, CheckCircle2, RefreshCw, 
  ExternalLink, Copy, Check, Sparkles, Layers, ArrowRight, Clock, Award, Zap 
} from 'lucide-react';
import AltruvaLogo from './AltruvaLogo';
import { getGlobalineReach, GLOBALINE_PACKAGE_TIERS } from '../planConfig';

export default function GlobalSingleLeg({ 
  address,
  userData, 
  openLevels,
  globalTimeline = [],
  totalUsers = 0,
  totalCompanyVolume = 0,
  onChainUsers = [],
  userDirects = [],
  onNavigateTab,
  showToast 
}) {
  const [activeSubView, setActiveSubView] = useState('monoline'); // 'monoline', 'uplines', 'downlines'
  const [copiedAddr, setCopiedAddr] = useState(null);

  const isRegistered = Boolean(userData && userData.registered);
  const userIndex = isRegistered ? Number(userData.globalIndex) : 1;
  const activePkg = Number(userData?.activePackageUSD || userData?.totalPackageUSD || 0);

  // Dynamic Reach based on active package (According to Package)
  const userReach = getGlobalineReach(isRegistered ? activePkg : 0);

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedAddr(key);
    if (showToast) showToast('Address copied to clipboard!');
    setTimeout(() => setCopiedAddr(null), 2500);
  };

  const safeUsers = Array.isArray(onChainUsers) ? onChainUsers : [];
  const safeDirects = Array.isArray(userDirects)
    ? userDirects.map((d) => (typeof d === 'string' ? d : String(d?.address || ''))).filter(Boolean)
    : [];

  // Build up to 20 Active Uplines dynamically from on-chain state
  const uplineList = [];
  for (let lvl = 1; lvl <= 20; lvl++) {
    const targetIdx = userIndex - lvl;
    const isUnlocked = isRegistered && (lvl <= userReach.up);
    if (targetIdx >= 1) {
      const onChain = safeUsers.find(u => Number(u?.index) === targetIdx);
      const pkg = onChain?.activePackageUSD || activePkg || 0;
      const earned = (pkg * 0.01).toFixed(2);
      const addr = onChain?.address ? String(onChain.address) : 'Awaiting Sync...';
      uplineList.push({
        level: lvl,
        globalIndex: targetIdx,
        address: addr,
        packageUSD: pkg,
        earnedUSD: isUnlocked ? earned : '0.00',
        isActive: true,
        isUnlocked
      });
    } else {
      uplineList.push({
        level: lvl,
        globalIndex: null,
        address: '— No Upline (Genesis Top)',
        packageUSD: 0,
        earnedUSD: '0.00',
        isActive: false,
        isUnlocked
      });
    }
  }

  const getDirectWeightPct = (slot) => {
    if (slot === 1) return 20;
    if (slot === 2) return 15;
    if (slot === 3) return 10;
    if (slot <= 6) return 5;
    if (slot <= 15) return 2;
    if (slot <= 20) return 1;
    return 0;
  };

  // Build up to 20 Direct Referral Slots dynamically from on-chain userDirects (matching contract)
  const downlineList = [];
  for (let lvl = 1; lvl <= 20; lvl++) {
    const dirAddr = safeDirects[lvl - 1] || null;
    const isOccupied = Boolean(dirAddr);
    const isUnlocked = isRegistered && (lvl <= userReach.down);
    const onChain = dirAddr
      ? safeUsers.find(u => typeof u?.address === 'string' && u.address.toLowerCase() === dirAddr.toLowerCase())
      : null;
    const pkg = isOccupied ? (Number(onChain?.activePackageUSD) || 0) : 0;
    const weightPct = getDirectWeightPct(lvl);

    downlineList.push({
      level: lvl,
      globalIndex: onChain?.index || null,
      address: dirAddr || 'Awaiting Direct...',
      packageUSD: pkg,
      weightPct,
      isActive: isOccupied,
      isUnlocked
    });
  }

  return (
    <div className="singleleg-wrap">
      {/* Header Banner */}
      <div className="stream-header-card glass-panel">
        <div className="sh-top">
          <div className="sh-title-box">
            <span className="sh-pill gold-gradient-text">POOL 03 (30% LIVE P2P SPLIT)</span>
            <h2>GLOBAL LINE SINGLE LANE</h2>
            <p>50% Uplines + 50% Direct Earns of Package Levels with Dynamic Compression ($25 = 5 Up/5 Directs, $50 = 7 Up/8 Directs, up to $1,000 = 20 Up/20 Directs).</p>
          </div>
          <div className="sh-stats-box">
            <div className="stat-mini">
              <span>Your Package Reach:</span>
              <strong className="gold-gradient-text">
                {isRegistered ? `${userReach.reach} (${userReach.total} Wallets)` : 'Inactive (Activate Package)'}
              </strong>
            </div>
            <div className="stat-mini">
              <span>Globaline Max Depth:</span>
              <strong className="cyan-gradient-text">20 UP + 20 DIRECTS (40 WALLETS)</strong>
            </div>
            <div className="stat-mini">
              <span>Dynamic Compression:</span>
              <strong className="green-txt">Active (Zero Inactive Waste)</strong>
            </div>
          </div>
        </div>

        {/* Package-Wise Globaline Reach Grid (According to Package) */}
        <div className="package-depth-card glass-panel" style={{ marginTop: '1rem', marginBottom: '1rem' }}>
          <div className="pdc-header">
            <h4>📦 Package-Wise Globaline Reach Matrix (According to Package)</h4>
            <small>Higher packages automatically unlock more active Uplines and Direct Earns:</small>
          </div>
          <div className="pdc-grid">
            {GLOBALINE_PACKAGE_TIERS.map((tier, idx) => {
              const isQualified = isRegistered && (activePkg >= tier.pkg);
              return (
                <div 
                  key={idx} 
                  className={`pdc-tier-chip glass-panel ${isQualified ? 'qualified' : ''}`}
                >
                  <span className="pdc-pkg-name">{tier.label}</span>
                  <strong className="pdc-depth-val gold-gradient-text">{tier.reach}</strong>
                  {isQualified && <span className="pdc-active-check">✓ Active</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Compression Explainer Strip */}
        <div className="daily-rules-strip glass-panel">
          <div className="rule-badge-col">
            <span className="r-tag">10 ACTIVE UPLINES (20%)</span>
            <p>Earn 2% dividend on package activations and every auto-reinvestment from active members above you.</p>
          </div>
          <div className="rule-sep">+</div>
          <div className="rule-badge-col">
            <span className="r-tag gold">ACTIVE DIRECT EARNS (10%)</span>
            <p>Earn weighted dividend on package activations and every auto-reinvestment from your direct referrals.</p>
          </div>
        </div>
      </div>

      {/* View Switcher */}
      <div className="subtabs-bar glass-panel">
        <button 
          className={`subtab-btn ${activeSubView === 'monoline' ? 'active' : ''}`}
          onClick={() => setActiveSubView('monoline')}
        >
          <Zap size={16} /> Complete Active Globaline ({userReach.total} Wallets Qualified)
        </button>
        <button 
          className={`subtab-btn ${activeSubView === 'uplines' ? 'active' : ''}`}
          onClick={() => setActiveSubView('uplines')}
        >
          <ArrowUp size={16} /> Active Uplines ({userReach.up} / 20 Unlocked)
        </button>
        <button 
          className={`subtab-btn ${activeSubView === 'downlines' ? 'active' : ''}`}
          onClick={() => setActiveSubView('downlines')}
        >
          <ArrowDown size={16} /> Direct Earns ({userReach.down} / 20 Unlocked)
        </button>
      </div>

      {/* Monoline View */}
      <div className="monoline-stream-card glass-panel">
        {/* Uplines Section */}
        {(activeSubView === 'monoline' || activeSubView === 'uplines') && (
          <div className="stream-section">
            <div className="section-title-strip cyan-bg">
              <ArrowUp size={16} />
              <span>20 ACTIVE UPLINE WALLETS (SYSTEM-WIDE YIELD) · {userReach.up}/20 QUALIFIED</span>
            </div>
            <div className="table-responsive">
              <table className="altruva-table">
                <thead>
                  <tr>
                    <th>OFFSET</th>
                    <th>GLOBAL MONOLINE ID</th>
                    <th>WALLET ADDRESS</th>
                    <th>ACTIVE PACKAGE</th>
                    <th>YOUR 1% DIVIDEND</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {uplineList.map(item => (
                    <tr key={item.level} className={item.isUnlocked ? "unlocked-row" : "locked-row"}>
                      <td><span className="lvl-badge upline-badge">▲ Level -{item.level}</span></td>
                      <td><strong>#{item.globalIndex || 'GENESIS'}</strong></td>
                      <td>
                        <span className="addr-span" onClick={() => item.isActive && copyToClipboard(item.address, `up-${item.level}`)}>
                          {item.address && item.address.startsWith('0x') && item.address.length > 14
                            ? `${item.address.slice(0, 6)}...${item.address.slice(-4)}`
                            : item.address}{' '}
                          {copiedAddr === `up-${item.level}` ? '✓' : ''}
                        </span>
                      </td>
                      <td><strong className="gold-gradient-text">${item.packageUSD} USDT</strong></td>
                      <td><strong className="green-txt">+{item.earnedUSD} USDT</strong></td>
                      <td>
                        {!item.isActive ? (
                          <span className="status-pill locked">— Genesis Top</span>
                        ) : item.isUnlocked ? (
                          <span className="status-pill active">● Active Yielding</span>
                        ) : (
                          <span className="status-pill locked"><Lock size={12} /> Locked (Upgrade Package)</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Center Node: YOU */}
        {activeSubView === 'monoline' && (
          <div className="user-center-anchor glass-panel">
            <div className="uca-left">
              <AltruvaLogo size={42} />
              <div>
                <span className="uca-badge gold-gradient-text">★ YOUR ACTIVE POSITION ★</span>
                <h3>Global Monoline ID #{userIndex}</h3>
                <span
                  className="uca-addr"
                  style={{ cursor: 'pointer' }}
                  onClick={() => address && copyToClipboard(address, 'center')}
                >
                  {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '0xUser...Wallet'}{' '}
                  {copiedAddr === 'center' ? '✓' : ''}
                </span>
              </div>
            </div>
            <div className="uca-right">
              <span className="uca-pkg-lbl">Active Package:</span>
              <strong className="uca-pkg gold-gradient-text">${activePkg} USDT</strong>
              <small className="green-txt">Qualified Reach: {userReach.reach}</small>
            </div>
          </div>
        )}

        {/* Directs Downstream Section */}
        {(activeSubView === 'monoline' || activeSubView === 'downlines') && (
          <div className="stream-section">
            <div className="section-title-strip gold-bg">
              <ArrowDown size={16} />
              <span>20 DIRECT EARNS SLOTS (DIRECT REFERRAL WEIGHTED) · {userReach.down}/20 QUALIFIED</span>
            </div>
            <div className="table-responsive">
              <table className="altruva-table">
                <thead>
                  <tr>
                    <th>DIRECT SLOT</th>
                    <th>GLOBAL ID</th>
                    <th>DIRECT WALLET</th>
                    <th>ACTIVE PACKAGE</th>
                    <th>REWARD SHARE</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {downlineList.map(item => (
                    <tr key={item.level} className={item.isUnlocked ? "unlocked-row" : "locked-row"}>
                      <td><span className="lvl-badge downline-badge">▼ Direct #{item.level}</span></td>
                      <td><strong>{item.globalIndex ? `#${item.globalIndex}` : '—'}</strong></td>
                      <td>
                        <span className="addr-span" onClick={() => item.isActive && copyToClipboard(item.address, `down-${item.level}`)}>
                          {item.address && item.address.startsWith('0x') && item.address.length > 14
                            ? `${item.address.slice(0, 6)}...${item.address.slice(-4)}`
                            : item.address}{' '}
                          {copiedAddr === `down-${item.level}` ? '✓' : ''}
                        </span>
                      </td>
                      <td><strong className="gold-gradient-text">${item.packageUSD} USDT</strong></td>
                      <td><strong className="green-txt">{item.weightPct}%</strong></td>
                      <td>
                        {!item.isUnlocked ? (
                          <span className="status-pill locked"><Lock size={12} /> Locked (Upgrade Package)</span>
                        ) : item.isActive ? (
                          <span className="status-pill active">● Active Yielding</span>
                        ) : (
                          <span className="status-pill" style={{ color: '#94a3b8', borderColor: 'rgba(148,163,184,0.3)' }}>○ Open Slot (Invite Direct)</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
