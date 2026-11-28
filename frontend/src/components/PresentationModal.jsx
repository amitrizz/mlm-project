import React, { useState } from 'react';
import { 
  X, ChevronLeft, ChevronRight, Shield, Award, Users, TrendingUp, 
  Gift, RefreshCw, CheckCircle2, AlertTriangle, ArrowRight, Layers, Flame, Zap, Clock 
} from 'lucide-react';
import AltruvaLogo from './AltruvaLogo';
import { 
  PROTOCOL_NAME, PROTOCOL_EDITION, PROTOCOL_PACKAGES, COMMUNITY_POOLS, 
  LEADER_MECHANISMS, HARD_CAP_RULES, WITHDRAWAL_RULES 
} from '../planConfig';

export default function PresentationModal({ isOpen, onClose, onLaunchApp }) {
  const [currentSlide, setCurrentSlide] = useState(1);
  const totalSlides = 9;

  if (!isOpen) return null;

  const nextSlide = () => setCurrentSlide(prev => (prev < totalSlides ? prev + 1 : 1));
  const prevSlide = () => setCurrentSlide(prev => (prev > 1 ? prev - 1 : totalSlides));

  return (
    <div className="pres-modal-overlay" onClick={onClose}>
      <div className="pres-modal-content" onClick={e => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="pres-header">
          <div className="pres-brand">
            <AltruvaLogo size={32} />
            <div>
              <span className="pres-title">{PROTOCOL_NAME.toUpperCase()}</span>
              <span className="pres-subtitle">{PROTOCOL_EDITION.toUpperCase()}</span>
            </div>
          </div>
          <div className="pres-controls">
            <span className="slide-counter">SLIDE {currentSlide} / {totalSlides}</span>
            <button className="pres-close-btn" onClick={onClose}><X size={20} /></button>
          </div>
        </div>

        {/* Slide Canvas Area */}
        <div className="pres-canvas">
          {/* SLIDE 1: COVER */}
          {currentSlide === 1 && (
            <div className="slide-card cover-slide">
              <div className="slide-badge">MASTER FINAL ARCHITECTURE</div>
              <div className="cover-logo-center">
                <AltruvaLogo size={110} />
              </div>
              <h1 className="cover-title">TURBOVAULT GLOBAL</h1>
              <div className="cover-tagline gold-gradient-text">PROTOCOL v4.4 (THE ROYAL VIP EDITION)</div>
              <div className="cover-subtags">
                <span>100% P2P Instant Split</span>
                <span className="dot">•</span>
                <span>Zero Protocol Retention</span>
                <span className="dot">•</span>
                <span>BNB Chain (BSC)</span>
              </div>
              <div className="cover-footer-note">
                Pure BEP-20 USDT Ecosystem · Gas in BNB · Admin Genesis Triangle Chain
              </div>
            </div>
          )}

          {/* SLIDE 2: CORE SETUP & 6 PACKAGES */}
          {currentSlide === 2 && (
            <div className="slide-card">
              <div className="slide-badge">INFRASTRUCTURE & TIERS</div>
              <h2 className="slide-title">THE ROYAL PACKAGES ($25 TO $1,000)</h2>
              <p className="slide-desc">Choose from 6 transparent tiers on BNB Smart Chain with 100% USDT instant P2P settlement:</p>
              <div className="tiers-slide-grid">
                {PROTOCOL_PACKAGES.map(pkg => (
                  <div key={pkg.val} className="tier-box-item glass-panel">
                    <span className="t-name gold-gradient-text">{pkg.label}</span>
                    <strong className="t-price">${pkg.val} USDT</strong>
                    <span className="t-detail">{pkg.monolineReach} Active Wallets · {pkg.maxDepth} Levels Deep</span>
                  </div>
                ))}
              </div>
              <div className="slide-callout-box glass-panel">
                <strong>Protocol Liquidity:</strong> 100% automated on-chain execution with P2P instant split protocol on BNB Smart Chain.
              </div>
            </div>
          )}

          {/* SLIDE 3: 100% LIVE 5-POOL SPLIT */}
          {currentSlide === 3 && (
            <div className="slide-card">
              <div className="slide-badge">100% LIVE SPLIT</div>
              <h2 className="slide-title">THE 5 COMMUNITY POOLS</h2>
              <p className="slide-desc">Every dollar entering the protocol is split live with zero funds held in contract ledger:</p>
              <div className="pools-overview-grid">
                <div className="pool-overview-card glass-panel">
                  <span className="p-share cyan-gradient-text">30% (23.1% Net)</span>
                  <h4>1. Daily Growth ROI Pool</h4>
                  <p>Passive income up to 200% (2X) Cap. 10 days 3% daily, then 1% daily. 1 direct resets 3% for 10 days!</p>
                </div>
                <div className="pool-overview-card glass-panel">
                  <span className="p-share cyan-gradient-text">30% (23.1% Net)</span>
                  <h4>2. Velocity Matrix Level Pool</h4>
                  <p>40-level generation payout (on top of 13% Direct): L2: 10%, L3: 5%, L4-L25: 2%, L26-L40: 2.73%.</p>
                </div>
                <div className="pool-overview-card glass-panel">
                  <span className="p-share gold-gradient-text">25% (19.25% Net)</span>
                  <h4>3. Globaline Single Line Pool</h4>
                  <p>Global queue. System-wide yield from 10 active Uplines + 5 active Downlines on upgrades & withdrawals.</p>
                </div>
                <div className="pool-overview-card glass-panel">
                  <span className="p-share gold-gradient-text">10% (7.7% Net)</span>
                  <h4>4. 3-Direct Fast Cashback</h4>
                  <p>Sponsor 3 directs in 72 hours for 100% joining fee refund! Unclaimed transfers to Community Airdrop.</p>
                </div>
                <div className="pool-overview-card glass-panel wide">
                  <span className="p-share green-txt">5% (3.85% Net)</span>
                  <h4>5. Jackpot & 1-in-5 Coupon Vault</h4>
                  <p>24-hour Jackpot (70% last 50 users + 30% top 3 sponsors) & 1-in-5 Winning Coupon Draw.</p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 4: TIME-BOMB QUANTUM ROI */}
          {currentSlide === 4 && (
            <div className="slide-card">
              <div className="slide-badge">STREAM 01</div>
              <h2 className="slide-title">TIME-BOMB QUANTUM ROI (30%)</h2>
              <p className="slide-desc">Global passive yield with built-in viral acceleration hook:</p>
              <div className="roi-breakdown-box glass-panel">
                <div className="roi-phase-card">
                  <span className="phase-lbl cyan-gradient-text">DAYS 1 – 10</span>
                  <strong className="phase-rate">3.0% DAILY</strong>
                  <p>Initial accelerated passive yield window.</p>
                </div>
                <div className="roi-arrow">➔</div>
                <div className="roi-phase-card">
                  <span className="phase-lbl gold-gradient-text">DAY 11 ONWARDS</span>
                  <strong className="phase-rate">1.0% DAILY</strong>
                  <p>Sustained baseline daily yield.</p>
                </div>
                <div className="roi-arrow">➔</div>
                <div className="roi-phase-card highlight">
                  <span className="phase-lbl green-txt">1 NEW DIRECT</span>
                  <strong className="phase-rate">RESETS 3.0%</strong>
                  <p>Resets 3% daily rate for another 10 days!</p>
                </div>
              </div>
              <div className="slide-callout-box glass-panel">
                <strong>Withdrawal Rule:</strong> ROI is ALWAYS unlocked with ZERO direct sponsor condition. 40% Cash to wallet / 60% Auto Re-invested.
              </div>
            </div>
          )}

          {/* SLIDE 5: GLOBALINE SINGLE LINE POOL */}
          {currentSlide === 5 && (
            <div className="slide-card">
              <div className="slide-badge">POOL 03</div>
              <h2 className="slide-title">GLOBALINE SINGLE LINE POOL (25% | 19.25% NET)</h2>
              <p className="slide-desc">10 Active Uplines + 5 Active Downlines with Dynamic Compression (According to Package):</p>
              <div className="monoline-diagram glass-panel">
                <div className="mono-row upline">
                  <span className="mono-tag cyan">10 ACTIVE UPLINES (SYSTEM-WIDE YIELD)</span>
                  <p>Yield from active members who joined before you on upgrades and withdrawals (unlocked according to package up to 10 Up).</p>
                </div>
                <div className="mono-center-node gold-gradient-text">
                  ★ YOUR POSITION (CHRONOLOGICAL GLOBAL ID) ★
                </div>
                <div className="mono-row downline">
                  <span className="mono-tag gold">5 ACTIVE DOWNLINES (SYSTEM-WIDE YIELD)</span>
                  <p>Yield from active members joining after you globally (unlocked according to package up to 5 Down).</p>
                </div>
              </div>
              <div className="slide-callout-box glass-panel">
                <strong>Package Scaling:</strong> $25 (2 Up/1 Down), $50 (4 Up/2 Down), $100 (6 Up/3 Down), $200 (8 Up/4 Down), $500+ (10 Up/5 Down Max) with Dynamic Compression skipping inactive IDs!
              </div>
            </div>
          )}

          {/* SLIDE 6: VELOCITY MATRIX LEVEL POOL */}
          {currentSlide === 6 && (
            <div className="slide-card">
              <div className="slide-badge">POOL 02</div>
              <h2 className="slide-title">VELOCITY MATRIX LEVEL POOL (30%) + 13% DIRECT REWARD</h2>
              <p className="slide-desc">13% Fixed Direct Reward + 30% Matrix Level Pool across Levels 2–40 (100% Matrix Split):</p>
              <div className="table-responsive">
                <table className="altruva-table manual-tbl">
                  <thead>
                    <tr>
                      <th>REFERRAL LEVEL</th>
                      <th>REWARD %</th>
                      <th>UNLOCK CONDITION</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="unlocked-row">
                      <td><strong>Level 1 (Direct Sponsor)</strong></td>
                      <td className="gold-gradient-text"><strong>13% FIXED DIRECT</strong></td>
                      <td>0 Directs (Always open)</td>
                    </tr>
                    <tr>
                      <td><strong>Level 2</strong></td>
                      <td className="cyan-txt">10.0% of Matrix Pool</td>
                      <td>1 Direct Sponsor required</td>
                    </tr>
                    <tr>
                      <td><strong>Level 3</strong></td>
                      <td className="cyan-txt">5.0% of Matrix Pool</td>
                      <td>1 Direct Sponsor required</td>
                    </tr>
                    <tr>
                      <td><strong>Levels 4 to 10 (7 Levels)</strong></td>
                      <td>2.0% each (14.0% Total)</td>
                      <td>2–3 Direct Sponsors required</td>
                    </tr>
                    <tr>
                      <td><strong>Levels 11 to 25 (15 Levels)</strong></td>
                      <td>2.0% each (30.0% Total)</td>
                      <td>3 Directs + Package Depth ($100–$500)</td>
                    </tr>
                    <tr>
                      <td><strong>Levels 26 to 40 (15 Levels)</strong></td>
                      <td>2.73% each (41.0% Total)</td>
                      <td>3 Directs + $500/$1,000 Package</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SLIDE 7: FOMO TRIGGERS */}
          {currentSlide === 7 && (
            <div className="slide-card">
              <div className="slide-badge">INSTANT FOMO</div>
              <h2 className="slide-title">VIRAL CONVERSION TRIGGERS</h2>
              <p className="slide-desc">High-urgency triggers engineered for explosive onboarding:</p>
              <div className="fomo-dual-grid">
                <div className="fomo-card glass-panel">
                  <div className="f-icon cyan"><Clock size={36} /></div>
                  <h3>10-Minute Ghost Position</h3>
                  <p>Wallet connection locks a temporary slot in the global single leg with a <strong>09:59 reverse timer</strong>.</p>
                  <span className="f-warning">Live incoming turnover ticks underneath. If unpaid, position and volume are permanently deleted!</span>
                </div>
                <div className="fomo-card glass-panel">
                  <div className="f-icon gold"><Gift size={36} /></div>
                  <h3>72H Cashback Mission</h3>
                  <p>Sponsor <strong>3 active direct IDs within 72 hours</strong> of activating your package.</p>
                  <span className="f-success">Smart contract automatically issues an instant 100% joining fee refund!</span>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 8: 300% HARD-CAP & RE-BIRTH LOOP */}
          {currentSlide === 8 && (
            <div className="slide-card">
              <div className="slide-badge">ZERO-LEAK SECURITY</div>
              <h2 className="slide-title">300% HARD-CAP & RE-BIRTH LOOP</h2>
              <p className="slide-desc">System immortality through automated capital recycling:</p>
              <div className="hardcap-visual glass-panel">
                <div className="cap-bar-wrap">
                  <span className="cap-lbl">EARNING PROGRESS TOWARDS 300% (3X) HARD-CAP</span>
                  <div className="cap-bar"><div className="cap-fill" style={{ width: '100%' }}></div></div>
                </div>
                <div className="cap-rules-grid">
                  <div className="cr-item">
                    <h4>No-Overflow Rule</h4>
                    <p>Total cumulative income from all streams hard-caps at 300% (3X) of active package. Overflow diverts to Stability Pool.</p>
                  </div>
                  <div className="cr-item">
                    <h4>Re-Birth Loop</h4>
                    <p>Old ID freezes and retires upon 3X. Contract deducts package amount from final payout to spawn a fresh Re-Birth ID!</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 9: WITHDRAWAL & REINVESTMENT MATRIX */}
          {currentSlide === 9 && (
            <div className="slide-card">
              <div className="slide-badge">WITHDRAWAL MATRIX</div>
              <h2 className="slide-title">WITHDRAWALS & REINVESTMENT MATRIX</h2>
              <p className="slide-desc">Rigid mathematical parameters ensuring eternal liquidity:</p>
              <div className="withdrawal-grid glass-panel">
                <div className="w-box">
                  <span className="w-title cyan">Time-Bomb Quantum ROI</span>
                  <strong className="w-ratio">40% Cash / 60% Re-Invest</strong>
                  <p>Always unlocked with 0 direct sponsor condition. Min withdrawal: $5 USDT.</p>
                </div>
                <div className="w-box">
                  <span className="w-title gold">Working Network Earnings</span>
                  <strong className="w-ratio">70% Cash / 30% Re-Invest</strong>
                  <p>LOCKED until 3 active direct referrals are achieved. Drops to 50/50 if 30-day maintenance lapses.</p>
                </div>
              </div>
              <div className="slide-callout-box glass-panel gold">
                <strong>Protocol Security:</strong> 100% automated on-chain execution with zero counterparty risk. P2P instant split protocol deployed on BNB Chain.
              </div>
              <div className="final-slide-btn-wrap">
                <button className="launch-app-btn" onClick={onLaunchApp}>
                  Enter Live Protocol Dashboard <ArrowRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Navigation */}
        <div className="pres-footer">
          <button className="pres-nav-btn" onClick={prevSlide}><ChevronLeft size={18} /> Previous</button>
          <div className="slide-dots">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <span
                key={idx}
                className={`dot-pill ${currentSlide === idx + 1 ? 'active' : ''}`}
                onClick={() => setCurrentSlide(idx + 1)}
              />
            ))}
          </div>
          <button className="pres-nav-btn" onClick={nextSlide}>Next <ChevronRight size={18} /></button>
        </div>
      </div>
    </div>
  );
}
