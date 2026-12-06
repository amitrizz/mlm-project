import React, { useState } from 'react';
import { 
  BookOpen, Shield, Users, TrendingUp, Award, Gift, ArrowRight, 
  CheckCircle2, RefreshCw, AlertCircle, HelpCircle, ChevronDown, 
  ChevronUp, ExternalLink, Sparkles, Wallet, Flame, Zap, Clock, Lock
} from 'lucide-react';
import AltruvaLogo from './AltruvaLogo';
import { 
  PROTOCOL_NAME, PROTOCOL_EDITION, BLOCKCHAIN_NETWORK, TOKEN_STANDARD, 
  PROTOCOL_PACKAGES, COMMUNITY_POOLS, LEADER_MECHANISMS, HARD_CAP_RULES, WITHDRAWAL_RULES 
} from '../planConfig';

export default function UserManual({ onConnectWallet, onOpenPresentation }) {
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const faqs = [
    {
      q: "What is TurboVault Global Protocol v4.4?",
      a: "TurboVault Global Protocol (v4.4 — The Royal VIP Edition) is a peer-to-peer (P2P) decentralized mathematical protocol deployed on BNB Chain (BSC). All transactions run purely in USDT (BEP-20) with gas paid in BNB. It features the Royal Crown Throne, Photo-Upload Hub, Smart Compounding loops, and up to 40 levels of matrix generation depth."
    },
    {
      q: "How does the Live Split work across 10% Admin, 13% Direct, and 77% Balance Pools?",
      a: "Every package activation ($25 to $1,000) splits on-chain: 10% Hidden Admin Cut to Master Admin Wallet, 90% Community Distribution (13% Instant Fixed Direct Reward + 77% Balance Pools: 30% Daily Growth ROI Pool [23.10% net], 30% Velocity Matrix Level Pool [23.10% net], 25% Globaline Single Line Pool [19.25% net], 10% 3-Direct Fast Cashback [7.70% net], and 5% Jackpot & 1-in-5 Coupon Vault [3.85% net])."
    },
    {
      q: "How does the Daily Growth ROI Pool (30% | 23.10% Net) operate?",
      a: "Passive income up to 200% (2X) Cap. You earn 1.0% daily for the first 10 days. After 10 days, if you have not completed 3 direct referrals, the rate adjusts to 0.5% daily (or stays 1.0% daily with 3+ active directs). ROI withdrawals are always unlocked with a 40% cash / 60% Smart Compounding ratio."
    },
    {
      q: "What is the Globaline Single Line Pool (25% | 19.25% Net) with Dynamic Compression?",
      a: "Every user enters a global single line queue with a 50% Up / 50% Down reach based on package levels: $25 = 5 Up + 5 Down (10), $50 = 7 Up + 8 Down (15), $100 = 10 Up + 10 Down (20), $200 = 12 Up + 13 Down (25), $500 = 15 Up + 15 Down (30), and $1,000 = 20 Up + 20 Down (40 Wallets Max)."
    },
    {
      q: "How does the Velocity Matrix Level Pool (30% | 10-Day Release) work?",
      a: "The 30% Matrix Pool is held for 10 days after package purchase and then distributed 50% UP (fixed upline chain) + 50% DOWN (1/n per level where n is down levels, split equally among users in each level). Example: $25 distributes 5 Up + 5 Down (1/5 per down level); $1,000 distributes 20 Up + 20 Down (1/20 per down level)."
    },
    {
      q: "What is the Royal Throne Leaderboard and Photo-Upload Hub?",
      a: "A unique VIP Hall of Fame where the Rank #1 leader is crowned Emperor with a glowing Golden Royal Crown and VIP frame. Every leader can upload their profile photo or team logo to shine live on the global leaderboard alongside their rank."
    },
    {
      q: "What are the 300% Hard-Cap and Smart Compounding Loop rules?",
      a: "Total cumulative income from all streams is capped at 300% (3X) of your active package tier. The auto-reinvested portion adds directly into your active package, automatically upgrading you to higher tiers (unlocking deeper matrix levels up to 40 levels) without spending fresh money."
    },
    {
      q: "What are the Withdrawal Rules and 30-Day Speed-Decay Engine?",
      a: "Global minimum withdrawal is $5 USDT. ROI is unlocked without team conditions (40% Cash / 60% Reinvest). Working network income is locked until you achieve 3 active direct referrals, unlocking at 70% Cash / 30% Reinvest. If you have no direct in 30 days, payout speed temporarily drops from 50% to 10% until 1 direct is made."
    }
  ];

  return (
    <div className="usermanual-wrap">
      {/* Manual Hero Banner */}
      <section className="manual-hero glass-panel">
        <div className="manual-hero-logo">
          <AltruvaLogo size={80} />
        </div>
        <div className="manual-badge">
          <Sparkles size={14} className="gold" /> {PROTOCOL_EDITION.toUpperCase()}
        </div>
        <h1 className="manual-title">
          WELCOME TO <span className="gold-gradient-text">TURBOVAULT GLOBAL v4.4</span>
        </h1>
        <p className="manual-subtitle cyan-gradient-text">
          The Royal VIP Edition · BNB Chain (BSC) · Pure USDT (BEP-20) · 40-Level Compounding Matrix
        </p>
        <p className="manual-intro">
          Official Master VIP Blueprint: Complete breakdown of the 6 Packages ($25 to $1,000), 5 Elite Pools, 
          10-Minute Ghost Position, 72H Alpha Cashback Surge, Royal Throne Leaderboard, Photo-Upload Hub, and the 40-Level Matrix.
        </p>

        {/* Action Buttons */}
        <div className="manual-actions-row">
          <button className="manual-connect-btn" onClick={onConnectWallet}>
            <Wallet size={18} /> Connect Wallet to Enter Protocol
          </button>
          <button className="manual-deck-btn" onClick={onOpenPresentation}>
            <BookOpen size={18} /> View Master Presentation Deck
          </button>
        </div>
      </section>

      {/* Core Network Architecture Specs */}
      <section className="onboarding-guide-section">
        <div className="manual-sec-header">
          <span className="sec-pill">Core Setup</span>
          <h2>Network & Infrastructure Specifications</h2>
          <p>Industrial grade on-chain ledger architecture built for maximum viral throughput:</p>
        </div>

        <div className="steps-container-grid">
          <div className="onboard-step-card glass-panel">
            <span className="step-number cyan-gradient-text">01</span>
            <h3>BNB Smart Chain (BSC)</h3>
            <p>Operates on BSC for sub-second block confirmation times and micro gas fees paid natively in BNB.</p>
          </div>

          <div className="onboard-step-card glass-panel">
            <span className="step-number gold-gradient-text">02</span>
            <h3>Pure USDT (BEP-20)</h3>
            <p>100% of deposits, upgrades, and payouts occur directly in stable USDT. No speculative proprietary token dumps.</p>
          </div>

          <div className="onboard-step-card glass-panel">
            <span className="step-number cyan-gradient-text">03</span>
            <h3>100% P2P Instant Split</h3>
            <p>Zero funds retained in the contract core ledger. All incoming package capital splits live into 5 automated pools.</p>
          </div>
        </div>
      </section>

      {/* The 6 Standard Packages */}
      <section className="activation-section glass-panel">
        <div className="manual-sec-header">
          <span className="sec-pill gold">Package Matrix</span>
          <h2>The 6 Standard Community Packages</h2>
          <p>Choose your entry tier to activate instant global monoline reach and earning caps:</p>
        </div>

        <div className="preset-pkgs-grid">
          {PROTOCOL_PACKAGES.map((pkg) => (
            <div key={pkg.val} className="preset-pkg-card glass-panel selected">
              <div className="pkg-card-top">
                <span className="p-tag">{pkg.tier}</span>
                <span className="p-price gold-gradient-text">${pkg.val} USDT</span>
              </div>
              <strong className="p-levels">{pkg.monolineReach} Active Wallets · {pkg.maxDepth} Levels Deep</strong>
            </div>
          ))}
        </div>
      </section>

      {/* The 5 Community Pools (100% Live Split) */}
      <section className="five-streams-detail-section">
        <div className="manual-sec-header">
          <span className="sec-pill">10% Admin · 13% Direct · 77% Pools</span>
          <h2>The 5 Balance Pools Breakdown (77% Considered 100%)</h2>
          <p>After 10% Admin Cut and 13% Fixed Direct Reward, the remaining 77% splits across 5 specialized pools:</p>
        </div>

        <div className="streams-cards-list">
          {/* Pool 1 */}
          <div className="stream-detail-box glass-panel">
            <div className="sdb-top">
              <div className="sdb-badge">POOL 01</div>
              <span className="sdb-share cyan-gradient-text">30% POOL (23.10% NET)</span>
            </div>
            <h3>Daily Growth ROI Pool (200% Cap)</h3>
            <p>
              Passive income up to <strong>200% (2X) Cap</strong>. Earn <strong>1.0% daily for the first 10 days</strong>; 
              after 10 days, if you have fewer than 3 direct referrals, the rate becomes <strong>0.5% daily</strong> (or continues at <strong>1.0% daily</strong> with 3+ directs).
            </p>
            <div className="sdb-highlight glass-panel">
              <strong>Withdrawal Terms:</strong> Always unlocked with ZERO direct sponsor requirement. 40% Cash Wallet + 60% Smart Compounding.
            </div>
          </div>

          {/* Pool 2 */}
          <div className="stream-detail-box glass-panel">
            <div className="sdb-top">
              <div className="sdb-badge">POOL 02</div>
              <span className="sdb-share cyan-gradient-text">30% POOL (23.10% NET)</span>
            </div>
            <h3>Velocity Matrix Level Pool (10-Day Release · 50% Up / 50% Down)</h3>
            <p>
              Held for <strong>10 days after purchase</strong>, then distributed <strong>50% UP (fixed upline chain)</strong> + <strong>50% DOWN (1/n per level)</strong> where <em>n</em> is down levels (split equally among users in each level):
            </p>
            <div className="unilevel-tiers-strip">
              <span className="ut-pill gold">10-Day Hold</span>
              <span className="ut-pill">$25: 5 Up + 5 Down (1/5)</span>
              <span className="ut-pill">$50: 7 Up + 8 Down (1/8)</span>
              <span className="ut-pill">$100: 10 Up + 10 Down (1/10)</span>
              <span className="ut-pill">$200: 12 Up + 13 Down (1/13)</span>
              <span className="ut-pill">$500: 15 Up + 15 Down (1/15)</span>
              <span className="ut-pill">$1,000: 20 Up + 20 Down (1/20)</span>
            </div>
            <div className="sdb-unlock-info">
              <span><strong>$25:</strong> L1–L10</span> · 
              <span><strong>$50:</strong> L1–L15</span> · 
              <span><strong>$100:</strong> L1–L20</span> · 
              <span><strong>$200:</strong> L1–L25</span> · 
              <span><strong>$500:</strong> L1–L30</span> · 
              <span><strong>$1,000:</strong> L1–L40 Full Unlock</span>
            </div>
          </div>

          {/* Pool 3 */}
          <div className="stream-detail-box glass-panel">
            <div className="sdb-top">
              <div className="sdb-badge gold">POOL 03</div>
              <span className="sdb-share gold-gradient-text">25% POOL (19.25% NET)</span>
            </div>
            <h3>Globaline Single Line Pool (50% Up + 50% Down)</h3>
            <p>
              System-wide yield from up to <strong>20 Active Uplines and 20 Active Downlines</strong> (50% Up + 50% Down of package levels, from 5 Up/5 Down at $25 up to 20 Up/20 Down at $1,000).
            </p>
          </div>

          {/* Pool 4 */}
          <div className="stream-detail-box glass-panel">
            <div className="sdb-top">
              <div className="sdb-badge gold">POOL 04</div>
              <span className="sdb-share gold-gradient-text">10% POOL (7.70% NET)</span>
            </div>
            <h3>3-Direct Fast Cashback (72-Hr Bonus)</h3>
            <p>
              Sponsor <strong>3 active direct referrals within 72 hours</strong> of your ID activation to receive an instant 
              <strong>7.70% cashback of your package value</strong>!
            </p>
          </div>

          {/* Pool 5 */}
          <div className="stream-detail-box glass-panel">
            <div className="sdb-top">
              <div className="sdb-badge">POOL 05</div>
              <span className="sdb-share cyan-gradient-text">5% POOL (3.85% NET)</span>
            </div>
            <h3>Jackpot & 1-in-5 Coupon Vault (24H Countdown)</h3>
            <p>
              24-hour Jackpot (<strong>70% shared among the last 50 users</strong> + <strong>30% split among top 3 direct sponsors</strong>) 
              plus a <strong>1-in-5 Winning Coupon Draw</strong>!
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="faq-section glass-panel">
        <div className="manual-sec-header">
          <span className="sec-pill">FAQ</span>
          <h2>Frequently Asked Questions</h2>
          <p>Everything you need to know about TurboVault Global Protocol v4.4:</p>
        </div>

        <div className="faq-accordion-list">
          {faqs.map((f, idx) => (
            <div 
              key={idx} 
              className={`faq-item glass-panel ${openFaq === idx ? 'expanded' : ''}`}
              onClick={() => toggleFaq(idx)}
            >
              <div className="faq-question-row">
                <span className="faq-q-text">{f.q}</span>
                <span className="faq-arrow">{openFaq === idx ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</span>
              </div>
              {openFaq === idx && (
                <div className="faq-answer-row">
                  <p>{f.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
