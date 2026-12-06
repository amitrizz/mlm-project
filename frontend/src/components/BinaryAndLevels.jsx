import React, { useState } from 'react';
import { Layers, Users, TrendingUp, CheckCircle2, Lock, ArrowRight, ArrowUp, ArrowDown, Clock } from 'lucide-react';
import AltruvaLogo from './AltruvaLogo';
import { getGlobalineReach } from '../planConfig';

export default function BinaryAndLevels({ userData, userDirects = [], txLoading }) {
  const [activeDirectionTab, setActiveDirectionTab] = useState('both'); // 'both', 'up', 'down'

  const directCount = Number(userData?.directActiveCount || userData?.directCount || (userDirects?.length || 0));
  const activePkg = Number(userData?.activePackageUSD || userData?.totalPackageUSD || 0);
  const effectivePkg = activePkg >= 25 ? activePkg : 25;

  // Package-wise 50% Up / 50% Down reach
  const reach = getGlobalineReach(effectivePkg);
  const upLevelsCount = reach.up;     // e.g. 5 for $25, 20 for $1000
  const downLevelsCount = reach.down; // e.g. 5 for $25, 20 for $1000
  const userMaxDepth = upLevelsCount + downLevelsCount;

  // 30% of 77% Pool Base = 23.10% of Total Package
  const matrixPoolUSD = Number((effectivePkg * 0.77 * 0.30).toFixed(2));
  const upShareUSD = Number((matrixPoolUSD / 2).toFixed(2));
  const downShareUSD = Number((matrixPoolUSD - upShareUSD).toFixed(2));
  const perUpLevelUSD = upLevelsCount > 0 ? Number((upShareUSD / upLevelsCount).toFixed(4)) : 0;
  const perDownLevelUSD = downLevelsCount > 0 ? Number((downShareUSD / downLevelsCount).toFixed(4)) : 0;

  // 10-Day Countdown Check
  const regTime = Number(userData?.registrationTime || 0);
  const nowSec = Math.floor(Date.now() / 1000);
  const releaseAt = regTime > 0 ? regTime + 10 * 86400 : 0;
  const isMature = regTime > 0 && nowSec >= releaseAt;
  const daysLeft = releaseAt > nowSec ? Math.ceil((releaseAt - nowSec) / 86400) : 10;

  // Build UP Levels (Fixed Upline Chain: 1 wallet per level)
  const upRows = Array.from({ length: upLevelsCount }, (_, idx) => {
    const lvl = idx + 1;
    return {
      level: lvl,
      shareFraction: `1/${upLevelsCount} of 50% UP`,
      amountUSD: perUpLevelUSD,
      rule: 'Fixed 1 Upline Wallet in Sponsor Chain'
    };
  });

  // Build DOWN Levels (1/n per level, split equally among users in that level)
  const downRows = Array.from({ length: downLevelsCount }, (_, idx) => {
    const lvl = idx + 1;
    // Example: if 5 users in a level, each gets 1/5 of perDownLevelUSD
    const sampleUsers = lvl === 1 ? Math.max(directCount, 5) : 5;
    const perUserSample = Number((perDownLevelUSD / sampleUsers).toFixed(4));
    return {
      level: lvl,
      shareFraction: `1/${downLevelsCount} of 50% DOWN`,
      levelPoolUSD: perDownLevelUSD,
      sampleUsers,
      perUserSample
    };
  });

  return (
    <div className="binary-levels-wrap">
      {/* STREAM 3: VELOCITY MATRIX BONUS (40 LEVELS) */}
      <div className="binary-tab-content">
        <div className="stream-header-card glass-panel">
          <div className="sh-top">
            <div className="sh-title-box">
              <span className="sh-pill gold-gradient-text">POOL 02 (30% OF 77% · 10-DAY RELEASE)</span>
              <h2>VELOCITY MATRIX LEVEL POOL (50% UP / 50% DOWN)</h2>
              <p>Distributed 10 days after package buy: 50% to Fixed Upline Chain + 50% to Downline Levels (1/n per level, split equally among users at each level).</p>
            </div>
            <div className="sh-stats-box">
              <div className="stat-mini">
                <span>Your Qualified Depth:</span>
                <strong className="gold-gradient-text">{userMaxDepth} Levels Deep</strong>
              </div>
              <div className="stat-mini">
                <span>Your Active Directs:</span>
                <strong className="cyan-gradient-text">{directCount} Directs Verified</strong>
              </div>
            </div>
          </div>

          {/* 10-Day Up/Down Split Rules Strip */}
          <div className="daily-rules-strip glass-panel">
            <div className="rule-badge-col">
              <span className="r-tag gold">10-DAY HOLD</span>
              <p>30% Matrix Pool locks on buy & distributes after 10 days.</p>
            </div>
            <div className="rule-sep">+</div>
            <div className="rule-badge-col">
              <span className="r-tag">50% UP (FIXED)</span>
              <p>Fixed upline chain (e.g. 5 Up on $25, 20 Up on $1,000).</p>
            </div>
            <div className="rule-sep">+</div>
            <div className="rule-badge-col">
              <span className="r-tag">50% DOWN (1/n)</span>
              <p>1/n per down level (e.g. 1/5 on $25); split equally among users in level.</p>
            </div>
            <div className="rule-sep">+</div>
            <div className="rule-badge-col">
              <span className="r-tag green">3 DIRECTS</span>
              <p>Unlocks Working 70/30 cash withdrawal!</p>
            </div>
          </div>
        </div>

        {/* Package-Wise Level Depth Matrix Grid */}
        <div className="package-depth-card glass-panel">
          <div className="pdc-header">
            <h4>📦 Package-Wise 50% Up / 50% Down Matrix (10-Day Distribution)</h4>
            <small>Each package splits its 30% Matrix Pool equally into Up (fixed chain) & Down (1/n per level):</small>
          </div>
          <div className="pdc-grid">
            {[
              { pkg: "$25 Package", depth: "5 Up + 5 Down (1/5)", target: 25 },
              { pkg: "$50 Package", depth: "7 Up + 8 Down (1/8)", target: 50 },
              { pkg: "$100 Package", depth: "10 Up + 10 Down (1/10)", target: 100 },
              { pkg: "$200 Package", depth: "12 Up + 13 Down (1/13)", target: 200 },
              { pkg: "$500 Package", depth: "15 Up + 15 Down (1/15)", target: 500 },
              { pkg: "$1,000 Package", depth: "20 Up + 20 Down (1/20)", target: 1000 }
            ].map((tier, idx) => (
              <div 
                key={idx} 
                className={`pdc-tier-chip glass-panel ${activePkg >= tier.target ? 'qualified' : ''}`}
              >
                <span className="pdc-pkg-name">{tier.pkg}</span>
                <strong className="pdc-depth-val gold-gradient-text">{tier.depth}</strong>
                {activePkg >= tier.target && <span className="pdc-active-check">✓ Active</span>}
              </div>
            ))}
          </div>
        </div>

        {/* 10-Day Distribution Live Breakdown Summary */}
        <div className="unilevel-table-panel glass-panel" style={{ marginBottom: '1rem' }}>
          <div className="table-top-bar" style={{ flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h4>
                <Clock size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                10-Day Matrix Pool Breakdown (${effectivePkg} Package = ${matrixPoolUSD} USDT Pool)
              </h4>
              <small style={{ color: '#94a3b8' }}>
                {regTime > 0
                  ? (isMature ? '✅ 10-Day Hold Complete — Ready for Distribution' : `⏳ Releases in ${daysLeft} day(s) after purchase`)
                  : `50% UP ($${upShareUSD}) across ${upLevelsCount} levels · 50% DOWN ($${downShareUSD}) across ${downLevelsCount} levels (1/${downLevelsCount} each)`}
              </small>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                className={`toggle-levels-btn ${activeDirectionTab === 'both' ? 'active' : ''}`}
                onClick={() => setActiveDirectionTab('both')}
              >
                Both Up &amp; Down
              </button>
              <button
                className={`toggle-levels-btn ${activeDirectionTab === 'up' ? 'active' : ''}`}
                onClick={() => setActiveDirectionTab('up')}
              >
                50% UP ({upLevelsCount}L)
              </button>
              <button
                className={`toggle-levels-btn ${activeDirectionTab === 'down' ? 'active' : ''}`}
                onClick={() => setActiveDirectionTab('down')}
              >
                50% DOWN ({downLevelsCount}L · 1/{downLevelsCount})
              </button>
            </div>
          </div>

          {/* 50% UP: Fixed Upline Chain Table */}
          {(activeDirectionTab === 'both' || activeDirectionTab === 'up') && (
            <div className="table-responsive" style={{ marginBottom: '1.25rem' }}>
              <div style={{ padding: '8px 12px', fontWeight: 700, color: '#00e5ff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ArrowUp size={15} /> 50% UP — Fixed {upLevelsCount}-Level Upline Chain (${upShareUSD} USDT Total)
              </div>
              <table className="altruva-table manual-tbl">
                <thead>
                  <tr>
                    <th>UP LEVEL</th>
                    <th>SHARE (1/{upLevelsCount})</th>
                    <th>AMOUNT PER UPLINE</th>
                    <th>DISTRIBUTION RULE</th>
                  </tr>
                </thead>
                <tbody>
                  {upRows.map((row) => (
                    <tr key={`up-${row.level}`} className="unlocked-row">
                      <td><strong className="cyan-gradient-text">Up Level {row.level}</strong></td>
                      <td><span className="pill-pct">{row.shareFraction}</span></td>
                      <td><strong className="green-txt">${row.amountUSD} USDT</strong></td>
                      <td><small>{row.rule}</small></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 50% DOWN: 1/n Per Level Table */}
          {(activeDirectionTab === 'both' || activeDirectionTab === 'down') && (
            <div className="table-responsive">
              <div style={{ padding: '8px 12px', fontWeight: 700, color: '#ffd700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ArrowDown size={15} /> 50% DOWN — {downLevelsCount} Levels (1/{downLevelsCount} Per Level · ${downShareUSD} USDT Total)
              </div>
              <table className="altruva-table manual-tbl">
                <thead>
                  <tr>
                    <th>DOWN LEVEL</th>
                    <th>LEVEL SHARE (1/n)</th>
                    <th>LEVEL POOL (USDT)</th>
                    <th>IF 5 USERS IN LEVEL (1/5 EACH)</th>
                  </tr>
                </thead>
                <tbody>
                  {downRows.map((row) => (
                    <tr key={`down-${row.level}`} className="unlocked-row">
                      <td><strong className="gold-gradient-text">Down Level {row.level}</strong></td>
                      <td><span className="pill-pct gold">{row.shareFraction}</span></td>
                      <td><strong className="cyan-gradient-text">${row.levelPoolUSD} USDT</strong></td>
                      <td>
                        <strong className="green-txt">${row.perUserSample} USDT / user</strong>
                        <small style={{ display: 'block', color: '#94a3b8' }}>
                          Split equally across all users in Down Level {row.level}
                        </small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
