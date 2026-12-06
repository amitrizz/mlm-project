import React, { useState } from 'react';
import { Layers, Users, TrendingUp, CheckCircle2, Lock, ArrowRight, Shield, Zap } from 'lucide-react';
import AltruvaLogo from './AltruvaLogo';

export default function BinaryAndLevels({ userData, userDirects = [], txLoading }) {
  const [showAll40Levels, setShowAll40Levels] = useState(false);

  const directCount = Number(userData?.directActiveCount || userData?.directCount || (userDirects?.length || 0));
  const activePkg = Number(userData?.activePackageUSD || userData?.totalPackageUSD || 0);

  // Package-wise maximum depth calculator (10 to 40 levels)
  const getMaxDepth = (pkg) => {
    if (pkg < 50) return 10;
    if (pkg < 100) return 15;
    if (pkg < 200) return 20;
    if (pkg < 500) return 25;
    if (pkg < 1000) return 30;
    return 40;
  };

  const userMaxDepth = getMaxDepth(activePkg);
  const baseMemberVol = activePkg > 0 ? activePkg : 50;

  // Generate 40 Levels Velocity Generation Matrix
  const allLevels = [];
  for (let lvl = 1; lvl <= 40; lvl++) {
    let pct = 1;
    let reqDirects = 3;

    if (lvl === 1) {
      pct = 13;
      reqDirects = 0;
    } else if (lvl === 2) {
      pct = 10;
      reqDirects = 1;
    } else if (lvl === 3) {
      pct = 5;
      reqDirects = 1;
    } else if (lvl <= 10) {
      pct = 2;
      reqDirects = lvl <= 6 ? 2 : 3;
    } else if (lvl <= 25) {
      pct = 2;
      reqDirects = 3;
    } else {
      pct = 2.73;
      reqDirects = 3;
    }

    const isDirectsQualified = lvl === 1 ? true : (directCount >= reqDirects);
    const isPackageQualified = lvl <= userMaxDepth;
    const isUnlocked = isDirectsQualified && isPackageQualified;

    const members = isUnlocked ? (lvl === 1 ? directCount : Math.max(0, directCount * lvl)) : 0;
    const vol = members * baseMemberVol;
    const earned = isUnlocked ? Number((vol * (pct / 100)).toFixed(2)) : 0;

    allLevels.push({
      level: lvl,
      pct,
      reqDirects,
      isUnlocked,
      isPackageQualified,
      members,
      vol,
      earned
    });
  }

  // Display top 15 by default with toggle to expand all 40 levels
  const displayedLevels = showAll40Levels ? allLevels : allLevels.slice(0, 15);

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

        {/* 40-Level Generation Table */}
        <div className="unilevel-table-panel glass-panel">
          <div className="table-top-bar">
            <h4>Velocity Matrix Generations ({displayedLevels.length} of 40 Levels Displayed)</h4>
            <button 
              className="toggle-levels-btn"
              onClick={() => setShowAll40Levels(!showAll40Levels)}
            >
              {showAll40Levels ? 'Show First 15 Levels' : 'View All 40 Levels ➔'}
            </button>
          </div>

          <div className="table-responsive">
            <table className="altruva-table manual-tbl">
              <thead>
                <tr>
                  <th>LEVEL</th>
                  <th>COMMISSION %</th>
                  <th>DIRECTS REQUIRED</th>
                  <th>PACKAGE DEPTH</th>
                  <th>STATUS</th>
                  <th>TEAM MEMBERS</th>
                  <th>VOLUME (USDT)</th>
                  <th>EARNED (USDT)</th>
                </tr>
              </thead>
              <tbody>
                {displayedLevels.map((lvl) => (
                  <tr key={lvl.level} className={lvl.isUnlocked ? 'unlocked-row' : 'locked-row'}>
                    <td>
                      <strong className={lvl.level === 1 ? 'gold-gradient-text' : 'cyan-gradient-text'}>
                        Level {lvl.level} {lvl.level === 1 ? '(Directs)' : ''}
                      </strong>
                    </td>
                    <td>
                      <span className={`pill-pct ${lvl.level === 1 ? 'gold' : ''}`}>
                        {lvl.pct}%
                      </span>
                    </td>
                    <td>
                      <small>
                        {lvl.reqDirects === 0 ? '0 Directs (Always Open)' : `${lvl.reqDirects} Directs Required`}
                      </small>
                    </td>
                    <td>
                      <small className={lvl.isPackageQualified ? 'green-txt' : 'yellow-txt'}>
                        {lvl.isPackageQualified ? '✓ Qualified' : 'Upgrade Needed'}
                      </small>
                    </td>
                    <td>
                      {lvl.isUnlocked ? (
                        <span className="status-pill active"><CheckCircle2 size={12} /> Active</span>
                      ) : (
                        <span className="status-pill locked"><Lock size={12} /> Locked</span>
                      )}
                    </td>
                    <td>{lvl.members} Wallets</td>
                    <td>${lvl.vol.toLocaleString()}</td>
                    <td><strong className="green-txt">+${lvl.earned.toLocaleString()} USDT</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
