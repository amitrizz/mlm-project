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
                  <p>Passive income up to 200% (2X) Cap. First 10 days 1% daily, then 0.5% daily if &lt; 3 directs (1% with 3+ directs).</p>
                </div>
                <div className="pool-overview-card glass-panel">
                  <span className="p-share cyan-gradient-text">30% (23.1% Net)</span>
                  <h4>2. Velocity Matrix Level Pool</h4>
                  <p>10-day hold after buy, then 50% UP (fixed upline chain) + 50% DOWN (1/n per level, split equally).</p>
                </div>
                <div className="pool-overview-card glass-panel">
                  <span className="p-share gold-gradient-text">25% (19.25% Net)</span>
                  <h4>3. Globaline Single Line Pool</h4>
                  <p>Global queue. 50% Up + 50% Down of package levels: up to 20 Uplines + 20 Downlines (40 Wallets Max).</p>
                </div>
                <div className="pool-overview-card glass-panel">
                  <span className="p-share gold-gradient-text">10% (7.7% Net)</span>
                  <h4>4. 3-Direct Fast Cashback</h4>
                  <p>Sponsor 3 directs in 72 hours for 7.70% instant cashback! Unclaimed transfers to Community Airdrop.</p>
                </div>
                <div className="pool-overview-card glass-panel wide">
                  <span className="p-share green-txt">5% (3.85% Net)</span>
                  <h4>5. Jackpot & 1-in-5 Coupon Vault</h4>
                  <p>24-hour Jackpot (70% last 50 users + 30% top 3 sponsors) & 1-in-5 Winning Coupon Draw.</p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 4: DAILY GROWTH ROI POOL */}
          {currentSlide === 4 && (
            <div className="slide-card">
              <div className="slide-badge">POOL 01</div>
              <h2 className="slide-title">DAILY GROWTH ROI POOL (30% | 23.1% NET)</h2>
              <p className="slide-desc">Global passive yield up to 200% (2X) Cap:</p>
              <div className="roi-breakdown-box glass-panel">
                <div className="roi-phase-card">
                  <span className="phase-lbl cyan-gradient-text">DAYS 1 – 10</span>
                  <strong className="phase-rate">1.0% DAILY</strong>
                  <p>Initial 10-day passive yield window.</p>
                </div>
                <div className="roi-arrow">➔</div>
                <div className="roi-phase-card">
                  <span className="phase-lbl gold-gradient-text">DAY 11+ (&lt; 3 DIRECTS)</span>
                  <strong className="phase-rate">0.5% DAILY</strong>
                  <p>Sustained rate if fewer than 3 active directs.</p>
                </div>
                <div className="roi-arrow">➔</div>
                <div className="roi-phase-card highlight">
                  <span className="phase-lbl green-txt">3+ DIRECTS</span>
                  <strong className="phase-rate">1.0% DAILY</strong>
                  <p>Achieve 3 directs to maintain full 1.0% daily!</p>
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
              <p className="slide-desc">50% Up + 50% Down of Package Levels with Dynamic Compression (According to Package):</p>
              <div className="monoline-diagram glass-panel">
                <div className="mono-row upline">
                  <span className="mono-tag cyan">UP TO 20 ACTIVE UPLINES (50% UP)</span>
                  <p>Yield from active members who joined before you on upgrades and withdrawals (5 Up at $25 up to 20 Up at $1,000).</p>
                </div>
                <div className="mono-center-node gold-gradient-text">
                  ★ YOUR POSITION (CHRONOLOGICAL GLOBAL ID) ★
                </div>
                <div className="mono-row downline">
                  <span className="mono-tag gold">UP TO 20 ACTIVE DOWNLINES (50% DOWN)</span>
                  <p>Yield from active members joining after you globally (5 Down at $25 up to 20 Down at $1,000).</p>
                </div>
              </div>
              <div className="slide-callout-box glass-panel">
                <strong>Package Scaling (50% Up/Down):</strong> $25 (5 Up/5 Down), $50 (7 Up/8 Down), $100 (10 Up/10 Down), $200 (12 Up/13 Down), $500 (15 Up/15 Down), $1,000 (20 Up/20 Down Max)!
              </div>
            </div>
          )}

          {/* SLIDE 6: VELOCITY MATRIX LEVEL POOL */}
          {currentSlide === 6 && (
            <div className="slide-card">
              <div className="slide-badge">POOL 02</div>
              <h2 className="slide-title">VELOCITY MATRIX LEVEL POOL (10-DAY RELEASE)</h2>
              <p className="slide-desc">Held 10 days after buy, then 50% UP (fixed upline chain) + 50% DOWN (1/n per level, split equally):</p>
              <div className="table-responsive">
                <table className="altruva-table manual-tbl">
                  <thead>
                    <tr>
                      <th>PACKAGE</th>
                      <th>50% UP (FIXED CHAIN)</th>
                      <th>50% DOWN (1/n PER LEVEL)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="unlocked-row">
                      <td><strong>$25 Starter (10L)</strong></td>
                      <td className="cyan-txt">5 Up Levels (1/5 each)</td>
                      <td className="gold-gradient-text"><strong>5 Down Levels (1/5 each)</strong></td>
                    </tr>
                    <tr>
                      <td><strong>$50 Runner (15L)</strong></td>
                      <td className="cyan-txt">7 Up Levels (1/7 each)</td>
                      <td>8 Down Levels (1/8 each)</td>
                    </tr>
                    <tr>
                      <td><strong>$100 Pro (20L)</strong></td>
                      <td className="cyan-txt">10 Up Levels (1/10 each)</td>
                      <td>10 Down Levels (1/10 each)</td>
                    </tr>
                    <tr>
                      <td><strong>$200 Elite (25L)</strong></td>
                      <td className="cyan-txt">12 Up Levels (1/12 each)</td>
                      <td>13 Down Levels (1/13 each)</td>
                    </tr>
                    <tr>
                      <td><strong>$500 Master (30L)</strong></td>
                      <td className="cyan-txt">15 Up Levels (1/15 each)</td>
                      <td>15 Down Levels (1/15 each)</td>
                    </tr>
                    <tr>
                      <td><strong>$1,000 Titan VIP (40L)</strong></td>
                      <td className="cyan-txt">20 Up Levels (1/20 each)</td>
                      <td>20 Down Levels (1/20 each)</td>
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
                  <span className="f-success">Smart contract automatically issues an instant 7.70% cashback!</span>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 8: UNLIMITED EARNING & SMART COMPOUNDING */}
          {currentSlide === 8 && (
            <div className="slide-card">
              <div className="slide-badge">UNLIMITED GROWTH</div>
              <h2 className="slide-title">UNLIMITED EARNING & SMART COMPOUNDING</h2>
              <p className="slide-desc">Uncapped network &amp; working income with automated compounding:</p>
              <div className="hardcap-visual glass-panel">
                <div className="cap-bar-wrap">
                  <span className="cap-lbl">WORKING &amp; NETWORK EARNINGS: ∞ UNLIMITED</span>
                  <div className="cap-bar"><div className="cap-fill" style={{ width: '100%' }}></div></div>
                </div>
                <div className="cap-rules-grid">
                  <div className="cr-item">
                    <h4>Unlimited Working Income</h4>
                    <p>Velocity Matrix, Globaline, 3-Direct Cashback &amp; Free Wheel earnings have NO 300% cap — earn unlimited!</p>
                  </div>
                  <div className="cr-item">
                    <h4>Smart Compounding</h4>
                    <p>Auto-reinvested withdrawal portions compound back into the 5 pools to sustain perpetual community payouts!</p>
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
