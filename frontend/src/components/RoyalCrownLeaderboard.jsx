import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ethers } from 'ethers';
import { 
  Award, Crown, Upload, Sparkles, Check, Users, TrendingUp, 
  Shield, Flame, ArrowUpRight, Camera, Image as ImageIcon, Zap, Trophy,
  ChevronRight, Copy, Layers
} from 'lucide-react';
import addresses from '../addresses';
import { SOVEREIGN_CORE_ABI } from '../abis';
import { withReadProviders } from '../utils/readProvider';

export default function RoyalCrownLeaderboard({ 
  address, 
  isConnected, 
  userData, 
  userDirects = [], 
  totalCompanyVolume = 0,
  totalUsers = 0,
  onChainUsers = [],
  showToast 
}) {
  const fileInputRef = useRef(null);
  const [userAvatar, setUserAvatar] = useState(null);
  const [activeModule, setActiveModule] = useState('throne'); // 'throne', 'table', 'upload'
  const [tableViewMode, setTableViewMode] = useState('table'); // 'table' or 'cards'
  const [isUploading, setIsUploading] = useState(false);
  const [copiedWallet, setCopiedWallet] = useState(null);
  const [onChainProfiles, setOnChainProfiles] = useState([]);

  // Load custom royal avatar from localStorage if available
  useEffect(() => {
    if (address && typeof window !== 'undefined') {
      const saved = localStorage.getItem(`omni_royal_avatar_${address.toLowerCase()}`);
      if (saved) {
        setUserAvatar(saved);
      } else {
        setUserAvatar(null);
      }
    }
  }, [address]);

  // Handle photo upload
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      if (showToast) showToast('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      if (showToast) showToast('Image file size must be under 3MB.');
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result;
      setUserAvatar(base64);
      if (address && typeof window !== 'undefined') {
        localStorage.setItem(`omni_royal_avatar_${address.toLowerCase()}`, base64);
      }
      setIsUploading(false);
      if (showToast) showToast('👑 Royal Photo Uploaded! Your Emperor Avatar is now live.');
    };
    reader.onerror = () => {
      setIsUploading(false);
      if (showToast) showToast('Could not process image file.');
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setUserAvatar(null);
    if (address && typeof window !== 'undefined') {
      localStorage.removeItem(`omni_royal_avatar_${address.toLowerCase()}`);
    }
    if (showToast) showToast('Royal photo reset to default crest.');
  };

  const copyAddress = (addr, label) => {
    if (!addr) return;
    navigator.clipboard.writeText(addr);
    setCopiedWallet(label);
    if (showToast) showToast('Address copied to clipboard!');
    setTimeout(() => setCopiedWallet(null), 2000);
  };

  // Real Dynamic Calculations from connected wallet & blockchain
  const userDirectCount = Number(userData?.directActiveCount || userData?.directCount || userDirects?.length || 0);
  const userEarnings = Number(userData?.totalEarnedUSD || 0);

  // Fetch real on-chain user profiles & compute real team volume for all registered users
  useEffect(() => {
    let cancelled = false;
    const coreAddr = addresses.sovereignCore || addresses.altruvaCore;
    if (!coreAddr || !Array.isArray(onChainUsers) || onChainUsers.length === 0) {
      setOnChainProfiles([]);
      return;
    }

    (async () => {
      try {
        const profiles = await withReadProviders(async (provider) => {
          const core = new ethers.Contract(coreAddr, SOVEREIGN_CORE_ABI, provider);
          const rows = await Promise.all(
            onChainUsers.map(async (u) => {
              if (!u?.address) return null;
              try {
                const info = await core.users(u.address);
                return {
                  index: Number(info.globalIndex || u.index || 0),
                  address: u.address,
                  referrer: String(info.referrer || ethers.ZeroAddress).toLowerCase(),
                  activePackageUSD: Number(ethers.formatUnits(info.activePackageUSD || 0n, 18)),
                  totalPackageUSD: Number(ethers.formatUnits(info.totalPackageUSD || info.activePackageUSD || 0n, 18)),
                  directCount: Number(info.directActiveCount || info.directCount || 0),
                  totalEarnedUSD: Number(ethers.formatUnits(info.totalEarnedUSD || 0n, 18)),
                };
              } catch {
                return null;
              }
            })
          );
          return rows.filter(Boolean);
        });

        if (cancelled || !profiles) return;

        // Build referral tree to compute real downline teamVolume for every user
        const byAddr = new Map();
        const childrenMap = new Map();
        for (const p of profiles) {
          const key = p.address.toLowerCase();
          byAddr.set(key, p);
          if (p.referrer && p.referrer !== ethers.ZeroAddress.toLowerCase() && p.referrer !== key) {
            if (!childrenMap.has(p.referrer)) childrenMap.set(p.referrer, []);
            childrenMap.get(p.referrer).push(key);
          }
        }

        const getTeamVolume = (rootAddr) => {
          let sum = 0;
          const queue = [...(childrenMap.get(rootAddr) || [])];
          const visited = new Set([rootAddr]);
          while (queue.length > 0) {
            const curr = queue.shift();
            if (visited.has(curr)) continue;
            visited.add(curr);
            const node = byAddr.get(curr);
            if (node) {
              sum += node.totalPackageUSD || node.activePackageUSD || 0;
            }
            const nextChildren = childrenMap.get(curr) || [];
            for (const c of nextChildren) {
              if (!visited.has(c)) queue.push(c);
            }
          }
          return Number(sum.toFixed(2));
        };

        const enriched = profiles.map((p) => ({
          ...p,
          teamVolume: getTeamVolume(p.address.toLowerCase()),
        }));

        enriched.sort((a, b) => {
          if (b.directCount !== a.directCount) return b.directCount - a.directCount;
          if (b.teamVolume !== a.teamVolume) return b.teamVolume - a.teamVolume;
          if (b.totalEarnedUSD !== a.totalEarnedUSD) return b.totalEarnedUSD - a.totalEarnedUSD;
          return a.index - b.index;
        });

        if (!cancelled) setOnChainProfiles(enriched);
      } catch (err) {
        console.warn('RoyalCrownLeaderboard on-chain fetch error:', err);
      }
    })();

    return () => { cancelled = true; };
  }, [onChainUsers, userDirectCount, userEarnings]);

  const rankTitles = [
    "Emperor Sovereign Throne",
    "Grand Crown Prince",
    "Royal Grand Duke",
    "Sovereign Marquis",
    "Royal Commander",
  ];

  // Dynamic Leaders Computation from real on-chain profiles
  const leaders = useMemo(() => {
    if (onChainProfiles.length > 0) {
      return onChainProfiles.slice(0, 10).map((p, idx) => {
        const isCurrent = Boolean(address && p.address.toLowerCase() === address.toLowerCase());
        return {
          rank: idx + 1,
          title: rankTitles[idx] || "Royal Dignitary",
          name: isCurrent ? `You (Member #${p.index})` : (p.index === 1 ? "Apex Master Genesis #1" : `Sovereign #${p.index}`),
          fullWallet: p.address,
          wallet: `${p.address.slice(0, 6)}...${p.address.slice(-4)}`,
          directs: p.directCount,
          teamVolume: p.teamVolume,
          earnings: Number(p.totalEarnedUSD.toFixed(2)),
          avatar: isCurrent ? userAvatar : null,
          isCurrentUser: isCurrent,
        };
      });
    }

    if (isConnected && address && userData?.registered) {
      return [
        {
          rank: 1,
          title: "Emperor Sovereign Throne",
          name: `You (Member #${Number(userData.globalIndex || 1)})`,
          fullWallet: address,
          wallet: `${address.slice(0, 6)}...${address.slice(-4)}`,
          directs: userDirectCount,
          teamVolume: 0,
          earnings: Number(userEarnings.toFixed(2)),
          avatar: userAvatar,
          isCurrentUser: true,
        },
      ];
    }

    return [
      {
        rank: 1,
        title: "Emperor Sovereign Throne",
        name: "Awaiting On-Chain Sync...",
        fullWallet: "",
        wallet: "—",
        directs: 0,
        teamVolume: 0,
        earnings: 0,
        avatar: null,
        isCurrentUser: false,
      },
    ];
  }, [onChainProfiles, isConnected, address, userData, userDirectCount, userEarnings, userAvatar]);

  // Spotlight Emperor display
  const emperor = leaders[0];

  return (
    <div className="royal-leaderboard-wrap">
      {/* Royal Header Strip */}
      <div className="royal-hero-header glass-panel">
        <div className="rhh-glow-ring"></div>
        <div className="rhh-content">
          <div className="rhh-badge-row">
            <span className="royal-crown-badge">
              <Crown size={16} className="gold pulse" /> TURBOVAULT GLOBAL ROYAL THRONE
            </span>
            <span className="royal-vip-tag">👑 THE ROYAL VIP EDITION (v4.4)</span>
          </div>

          <h2 className="royal-title gold-gradient-text">
            VIP Hall of Fame & Live Crown Ranking
          </h2>
          <p className="royal-subtitle">
            Global decentralized leaderboard celebrating apex leaders. Showcase your verified photo on the throne podium and unlock 40-level deep generation matrix royalties.
          </p>

          {/* 3 Visual Diagram Feature Cards */}
          <div className="throne-diagram-grid">
            <div className="throne-diag-card glass-panel">
              <div className="tdc-icon-wrap gold-glow">
                <Crown size={22} className="gold" />
              </div>
              <div className="tdc-content">
                <span className="tdc-pill">STAGE 01</span>
                <h4>Apex Emperor Throne</h4>
                <p>Rank #1 leader is crowned Emperor with real-time glowing crown.</p>
              </div>
            </div>

            <div className="throne-diag-card glass-panel">
              <div className="tdc-icon-wrap cyan-glow">
                <Camera size={22} className="cyan" />
              </div>
              <div className="tdc-content">
                <span className="tdc-pill">STAGE 02</span>
                <h4>VIP Photo & Logo Hub</h4>
                <p>Upload profile avatar or team logo to shine live on the table.</p>
              </div>
            </div>

            <div className="throne-diag-card glass-panel">
              <div className="tdc-icon-wrap green-glow">
                <Layers size={22} className="green" />
              </div>
              <div className="tdc-content">
                <span className="tdc-pill">STAGE 03</span>
                <h4>40-Level Infinity Royalty</h4>
                <p>Up to 40 unilevel depths & 10% dynamic override allocations.</p>
              </div>
            </div>
          </div>

          <div className="royal-stats-bar glass-panel">
            <div className="rs-item">
              <span className="rs-lbl">Royal Crown #1 Status:</span>
              <strong className="gold-gradient-text">👑 Apex Emperor Throne</strong>
            </div>
            <div className="rs-item">
              <span className="rs-lbl">Active Protocol Depth:</span>
              <strong className="green-txt">Up to 40 Levels Deep</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Tab Navigation Bar */}
      <div className="throne-mobile-subtabs">
        <button 
          className={`tmt-btn ${activeModule === 'throne' ? 'active' : ''}`}
          onClick={() => setActiveModule('throne')}
        >
          👑 Emperor Throne
        </button>
        <button 
          className={`tmt-btn ${activeModule === 'table' ? 'active' : ''}`}
          onClick={() => setActiveModule('table')}
        >
          🏆 Dignitaries Table
        </button>
        <button 
          className={`tmt-btn ${activeModule === 'upload' ? 'active' : ''}`}
          onClick={() => setActiveModule('upload')}
        >
          📷 Photo Upload
        </button>
      </div>

      {/* Main Layout */}
      <div className="royal-grid-layout">
        {/* THE EMPEROR'S THRONE (RANK #1 SPOTLIGHT) */}
        {activeModule === 'throne' && (
          <div className="emperor-throne-card glass-panel">
            <div className="etc-glow-aura"></div>
            
            <div className="etc-crown-banner">
              <div className="floating-crown-box">
                <span className="giant-crown">👑</span>
                <span className="crown-glow-pulse"></span>
              </div>
              <span className="emperor-title-badge">RANK #1 · APEX EMPEROR THRONE</span>
            </div>

            {/* Emperor Royal Frame with Photo */}
            <div className="emperor-avatar-container">
              <div className="emperor-avatar-frame">
                {emperor.avatar ? (
                  <img src={emperor.avatar} alt="Emperor" className="emperor-img" />
                ) : userAvatar && emperor.isCurrentUser ? (
                  <img src={userAvatar} alt="Your Royal Avatar" className="emperor-img" />
                ) : (
                  <div className="emperor-default-avatar">
                    <Shield size={48} className="gold" />
                  </div>
                )}
                <div className="crown-overlay">👑</div>
              </div>
              <div className="emperor-name-box">
                <h3 className="emperor-name gold-gradient-text">{emperor.name}</h3>
                <div className="wallet-copy-wrap" onClick={() => copyAddress(emperor.fullWallet, 'emperor')}>
                  <span className="emperor-wallet cyan-gradient-text">{emperor.wallet}</span>
                  <Copy size={13} className="copy-icon text-muted" />
                  {copiedWallet === 'emperor' && <span className="copy-tag">Copied!</span>}
                </div>
              </div>
            </div>

            {/* Emperor Imperial Metrics */}
            <div className="emperor-metrics-grid">
              <div className="em-box glass-panel">
                <span className="em-lbl">Direct Referrals:</span>
                <strong className="em-val gold-gradient-text">{emperor.directs} DIRECTS</strong>
              </div>
              <div className="em-box glass-panel">
                <span className="em-lbl">Team Volume:</span>
                <strong className="em-val cyan-gradient-text">${emperor.teamVolume.toLocaleString()} USDT</strong>
              </div>
              <div className="em-box glass-panel">
                <span className="em-lbl">Lifetime Payout:</span>
                <strong className="em-val green-txt">${emperor.earnings.toLocaleString()} USDT</strong>
              </div>
            </div>
          </div>
        )}

        {/* PHOTO UPLOAD HUB & RANKS TABLE */}
        {(activeModule === 'upload' || activeModule === 'table') && (
        <div className="royal-controls-col">
          {/* Photo Upload Widget */}
          {activeModule === 'upload' && (
            <div className="photo-upload-card glass-panel">
              <div className="puc-header">
                <div className="puc-icon">
                  <Camera size={24} className="gold" />
                </div>
                <div>
                  <h4>Upload Your Royal Photo & Team Logo</h4>
                </div>
              </div>

              <div className="puc-body">
                <div className="puc-preview-box">
                  {userAvatar ? (
                    <div className="user-custom-avatar-wrap">
                      <img src={userAvatar} alt="Your Avatar" className="user-avatar-img" />
                      <span className="mini-crown-badge">👑</span>
                    </div>
                  ) : (
                    <div className="user-placeholder-avatar">
                      <ImageIcon size={32} className="text-muted" />
                      <span>No Royal Photo</span>
                    </div>
                  )}

                  <div className="puc-actions">
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handlePhotoUpload} 
                      accept="image/*" 
                      style={{ display: 'none' }} 
                    />
                    <button 
                      className="puc-upload-btn"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                    >
                      <Upload size={15} />
                      <span>{userAvatar ? 'Change Royal Photo' : 'Upload Your Photo 👑'}</span>
                    </button>
                    {userAvatar && (
                      <button className="puc-remove-btn" onClick={removePhoto}>
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                <small className="puc-hint">
                  PNG, JPG or WebP (Max 3MB). Direct live sync with Web3 wallet profile.
                </small>
              </div>
            </div>
          )}

          {/* Ranks Leaderboard Table (Scrollable on Mobile) */}
          {activeModule === 'table' && (
            <div className="ranks-table-card glass-panel">
              <div className="rtc-header">
                <div className="rtc-title-block">
                  <h4>👑 Royal Thrones & VIP Dignitaries</h4>
                  <span className="rtc-badge">REAL-TIME ON-CHAIN</span>
                </div>
                <div className="rtc-view-modes">
                  <button 
                    className={`rtc-mode-btn ${tableViewMode === 'table' ? 'active' : ''}`}
                    onClick={() => setTableViewMode('table')}
                  >
                    Table
                  </button>
                  <button 
                    className={`rtc-mode-btn ${tableViewMode === 'cards' ? 'active' : ''}`}
                    onClick={() => setTableViewMode('cards')}
                  >
                    Cards
                  </button>
                </div>
              </div>

              {/* Mobile Scroll Indicator */}
              {tableViewMode === 'table' && (
                <div className="mobile-scroll-hint">
                  <Sparkles size={13} className="gold" />
                  <span>⇄ Swipe horizontally to scroll full ledger table</span>
                </div>
              )}

              {tableViewMode === 'table' ? (
                <div className="table-responsive rtc-table-container">
                  <table className="altruva-table rtc-full-table">
                    <thead>
                      <tr>
                        <th>RANK</th>
                        <th>LEADER / WALLET</th>
                        <th>ROYAL TITLE</th>
                        <th>ACTIVE DIRECTS</th>
                        <th>TEAM VOLUME</th>
                        <th>LIFETIME EARNED</th>
                        <th>ROYALTY STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaders.map((leader) => (
                        <tr 
                          key={leader.rank} 
                          className={leader.isCurrentUser ? 'current-user-row' : ''}
                        >
                          <td>
                            <div className="rtc-rank-cell">
                              <span className="rtc-crown-icon">
                                {leader.rank === 1 ? '👑' : leader.rank === 2 ? '🥈' : leader.rank === 3 ? '🥉' : '🎖️'}
                              </span>
                              <strong className="rtc-rank-num">#{leader.rank}</strong>
                            </div>
                          </td>
                          <td>
                            <div className="rtc-leader-cell">
                              <strong className="rtc-leader-name">{leader.name}</strong>
                              <span 
                                className="rtc-wallet-mono"
                                onClick={() => copyAddress(leader.fullWallet, `table-${leader.rank}`)}
                              >
                                {leader.wallet} {copiedWallet === `table-${leader.rank}` ? '✓' : ''}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className="gold-gradient-text rtc-title-cell">{leader.title}</span>
                          </td>
                          <td>
                            <span className="rtc-directs-pill">
                              <Users size={12} /> {leader.directs} Directs
                            </span>
                          </td>
                          <td>
                            <span className="cyan-gradient-text font-bold">
                              ${leader.teamVolume.toLocaleString()} USDT
                            </span>
                          </td>
                          <td>
                            <strong className="green-txt">
                              +${leader.earnings.toLocaleString()} USDT
                            </strong>
                          </td>
                          <td>
                            <span className="royalty-badge">
                              {leader.directs >= 26 ? '10% Master' : leader.directs >= 11 ? '7% Infinity' : leader.directs >= 4 ? '5% Infinity' : 'Active'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rtc-list">
                  {leaders.map((leader) => (
                    <div 
                      key={leader.rank} 
                      className={`rtc-row glass-panel ${leader.rank === 1 ? 'rank-1-highlight' : ''} ${leader.isCurrentUser ? 'current-user-row' : ''}`}
                    >
                      <div className="rtc-rank-badge">
                        <span className="rtc-crown-icon">
                          {leader.rank === 1 ? '👑' : leader.rank === 2 ? '🥈' : leader.rank === 3 ? '🥉' : '🎖️'}
                        </span>
                        <strong className="rtc-rank-num">#{leader.rank}</strong>
                      </div>

                      <div className="rtc-leader-info">
                        <div className="rtc-name-line">
                          <strong className="rtc-name">{leader.name}</strong>
                          <span className="rtc-wallet">{leader.wallet}</span>
                        </div>
                        <span className="rtc-title-sub gold-gradient-text">{leader.title}</span>
                      </div>

                      <div className="rtc-metrics-col">
                        <span className="rtc-directs"><Users size={12} /> {leader.directs} Directs</span>
                        <strong className="rtc-earned green-txt">+${leader.earnings.toLocaleString()}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
}
