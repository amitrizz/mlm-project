import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Bot, User, Loader2, HelpCircle, ChevronUp, ChevronDown } from "lucide-react";
import "./Chatbot.css";

const PRESETS = [
  {
    q: "What is TurboVault Global Protocol?",
    answers: [
      "TurboVault Global Protocol (v4.4 — The Royal VIP Edition) is a 100% decentralized, peer-to-peer (P2P) mathematical protocol on BNB Chain (BSC) operating purely in USDT (BEP-20) with gas paid in BNB. No funds are retained in the contract ledger.",
      "The protocol features 6 entry packages ($25, $50, $100, $200, $500, $1,000) with a 10% Admin Cut, 13% Fixed Direct Reward, and 77% Balance Pools split into: 30% Daily Growth ROI Pool (23.10% net), 30% Velocity Matrix Level Pool (23.10% net), 25% Globaline Single Line Pool (19.25% net), 10% 3-Direct Fast Cashback (7.70% net), and 5% Jackpot & 1-in-5 Coupon Vault (3.85% net).",
      "Built with immutable smart contract logic and zero protocol retention, guaranteeing 100% transparent on-chain mathematical liquidity.",
      "Enjoy unlimited multiple IDs from single or multiple wallets, dynamic compression, a 300% Hard-Cap Re-Birth Loop, and instant viral FOMO triggers."
    ]
  },
  {
    q: "How does the Daily Growth ROI Pool (30% | 23.10% Net) work?",
    answers: [
      "Daily Growth ROI Pool is a passive yield pool up to 200% (2X) Cap. You earn 1.0% daily for the first 10 days.",
      "After 10 days, if you have not completed 3 direct referrals, the rate adjusts to 0.5% daily (or continues at 1.0% daily with 3+ active directs).",
      "Withdrawal Terms: ROI withdrawals are ALWAYS unlocked with ZERO direct sponsor condition. The withdrawal ratio is 40% Cash sent to your wallet and 60% Smart Compounding.",
      "Minimum withdrawal is strictly $5 USDT, processed on-chain in real-time."
    ]
  },
  {
    q: "What is Globaline Single Line Pool (25% | 19.25% Net)?",
    answers: [
      "Every member is positioned chronologically in a global single line (Monoline ID #1, #2, #3...).",
      "You earn system-wide yield with a 50% Up + 50% Down reach based on package levels: $25 = 5 Up + 5 Down (10), $50 = 7 Up + 8 Down (15), $100 = 10 Up + 10 Down (20), $200 = 12 Up + 13 Down (25), $500 = 15 Up + 15 Down (30), and $1,000 = 20 Up + 20 Down (40 Wallets Max).",
      "Dynamic Compression: Inactive or retired accounts are automatically skipped so you always earn from active wallets!",
    ]
  },
  {
    q: "How does Velocity Matrix Level Pool (30% | 23.10% Net) + 13% Direct Reward pay out?",
    answers: [
      "Every deposit pays a 13% Fixed Direct Reward (Level 1), plus the 30% Velocity Matrix Level Pool across Levels 2–40: L2 pays 10.0%, L3 pays 5.0%, L4–L10 pay 2.0% each (14%), L11–L25 pay 2.0% each (30%), and L26–L40 pay 2.73% each (41%).",
      "Unlock Rules: Level 1 is unlocked with 0 directs; Levels 2–3 require 1 active direct; Levels 4–6 require 2 active directs; Levels 7–40 require 3 active directs.",
      "Direct reward of 13% is credited instantly on every activation and upgrade.",
      "Working ledger withdrawal unlocks once you achieve at least 3 active direct referrals."
    ]
  },
  {
    q: "What is the 10-Minute Ghost Position?",
    answers: [
      "Upon connecting your Web3 wallet without paying, the smart contract locks a temporary Ghost Position in the Global Monoline.",
      "A reverse countdown timer (09:59) displays live global turnover and new participants queuing underneath you in real time.",
      "If you activate before the timer expires, you secure that monoline slot and its underlying volume. If not activated, the slot and queue are permanently deleted."
    ]
  },
  {
    q: "How do I qualify for the 72H Alpha Cashback Surge (10%)?",
    answers: [
      "Sponsor 3 active direct members within 72 hours of your package activation.",
      "Achieving this mission unlocks an instant 100% refund of your joining package amount directly into your wallet!",
      "If the 72-hour mission fails, the 10% pool allocation rolls safely into the Community Airdrop Pool."
    ]
  },
  {
    q: "What is the Jackpot Reward (5% Pool)?",
    answers: [
      "It is an automated 24-hour countdown jackpot pool funded by 5% of all ecosystem volume.",
      "Settlement Rule: 70% of the jackpot is shared equally among the last 50 paid users, and 30% is split among the top 3 direct sponsors of that round.",
      "The countdown resets every 24 hours to spark perpetual global onboarding pressure."
    ]
  },
  {
    q: "What is the 300% Hard-Cap and Re-Birth Loop?",
    answers: [
      "No-Overflow Rule: Total cumulative earnings from all streams are capped at 300% (3X) of your active package tier. Any overflow diverts to the Stability Pool.",
      "Re-Birth Loop: Once 3X is reached, your old ID is retired, and the contract deducts the package amount from your final payout to spawn a new Re-Birth ID at the bottom of the Monoline.",
      "Smart Re-Birth Queue Jump: Leaders with 3+ directs in the last 30 days have their Re-Birth ID pushed into the priority VIP Fast-Track Slot!"
    ]
  },
  {
    q: "What are the Withdrawal Rules and Speed-Decay Engine?",
    answers: [
      "Global Minimum Withdrawal: $5 USDT.",
      "Quantum ROI: Always unlocked (40% Cash / 60% Auto Re-invest).",
      "Working Network: Locked until you have 3 active direct referrals. Once unlocked, the ratio is 70% Cash / 30% Auto Re-invest.",
      "Speed-Decay: If no new direct is sponsored in 14 days, payout speed temporarily drops from 50% to 10%. Sponsoring 1 new direct instantly restores 100% speed.",
      "30-Day Maintenance: Maintain 1 active direct per 30 days to keep the 70/30 ratio, otherwise it temporarily adjusts to 50/50."
    ]
  },
  {
    q: "How does the Smart Contract guarantee Security?",
    answers: [
      "TurboVault Global Protocol is 100% decentralized with on-chain instant P2P distribution on the BNB Chain.",
      "All pool dividends and direct rewards are executed directly by verifiable smart contracts with zero counterparty risk."
    ]
  }
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "👋 Welcome to TurboVault Global Protocol AI Assistant! Ask me anything about our 6 packages, 5 community pools, 10-minute Ghost Position, 72H Cashback Surge, 300% Re-Birth Loop, or withdrawal matrix."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg = { sender: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setLoading(true);

    setTimeout(() => {
      let botResponse = "I'm your TurboVault Global AI guide! Check the User Manual for complete formulas or select one of the suggested topics below.";

      const lower = query.toLowerCase();

      if (lower.includes("package") || lower.includes("tier") || lower.includes("deposit") || lower.includes("25") || lower.includes("1000")) {
        botResponse = "TurboVault Global Protocol offers 6 packages: $25, $50, $100, $200, $500, and $1,000 USDT. Each package unlocks 50% Up + 50% Down Globaline reach (from 5 Up+5 Down at $25 up to 20 Up+20 Down at $1,000), 10–40 Matrix levels, 200% (2X) ROI Cap, and 300% (3X) Hard-Cap.";
      } else if (lower.includes("roi") || lower.includes("quantum") || lower.includes("passive") || lower.includes("1%") || lower.includes("0.5%")) {
        botResponse = "Daily Growth ROI Pool (30% of Balance Pools | 23.10% Net) pays 1.0% daily for the first 10 days, then 0.5% daily if you have fewer than 3 active directs (or 1.0% daily with 3+ directs), up to a 200% (2X) cap! ROI withdrawals are always unlocked at 40% Cash / 60% Smart Compounding.";
      } else if (lower.includes("monoline") || lower.includes("single leg") || lower.includes("nexus") || lower.includes("15")) {
        botResponse = "Globaline Single Line Pool (25% of Balance Pools | 19.25% Net) pays system-wide yield with 50% Up + 50% Down reach based on package levels: $25 (5 Up+5 Down), $50 (7 Up+8 Down), $100 (10 Up+10 Down), $200 (12 Up+13 Down), $500 (15 Up+15 Down), and $1,000 (20 Up+20 Down Max).";
      } else if (lower.includes("velocity") || lower.includes("level") || lower.includes("unilevel") || lower.includes("generation") || lower.includes("13%") || lower.includes("matrix")) {
        botResponse = "Every deposit pays a 13% Fixed Direct Reward (Level 1), plus the 30% Velocity Matrix Level Pool across Levels 2–40: L2 pays 10%, L3 pays 5%, L4–L10 pay 2% each (14%), L11–L25 pay 2% each (30%), and L26–L40 pay 2.73% each (41%).";
      } else if (lower.includes("ghost") || lower.includes("10-minute") || lower.includes("timer")) {
        botResponse = "The 10-Minute Ghost Position temporarily reserves your slot in the Global Monoline with a 09:59 reverse countdown timer as soon as you connect your wallet. Activate before the timer hits 00:00 or your position and incoming queue volume are permanently deleted!";
      } else if (lower.includes("cashback") || lower.includes("72h") || lower.includes("72 hour") || lower.includes("refund")) {
        botResponse = "72H Alpha Cashback Surge (10% Pool): Sponsor 3 active direct members within 72 hours of your activation to receive an instant 100% refund of your joining fee!";
      } else if (lower.includes("fomo") || lower.includes("jackpot") || lower.includes("24h")) {
        botResponse = "Jackpot Reward (5% Pool) is a 24-hour countdown pool: 70% is shared equally among the last 50 paid users, and 30% is split among the top 3 direct sponsors of that round!";
      } else if (lower.includes("hard cap") || lower.includes("rebirth") || lower.includes("re-birth") || lower.includes("300%") || lower.includes("3x")) {
        botResponse = "Zero-Leak 300% Hard-Cap: When your total income reaches 300% (3X) of your package, your ID retires and auto-spawns a new Re-Birth ID at the bottom of the Monoline (or VIP Fast-Track queue if you have 3+ directs in 30 days).";
      } else if (lower.includes("withdraw") || lower.includes("payout") || lower.includes("min") || lower.includes("5")) {
        botResponse = "Global minimum withdrawal is $5 USDT. ROI withdrawals are always unlocked (40% Cash / 60% Re-invest). Working network earnings are locked until you have 3 direct referrals, unlocking at 70% Cash / 30% Re-invest.";
      } else if (lower.includes("security") || lower.includes("contract") || lower.includes("audit") || lower.includes("safety")) {
        botResponse = "TurboVault Global Protocol operates 100% on-chain with automated P2P distributions, immutable logic, and zero counterparty risk on BNB Chain.";
      } else {
        const matchedPreset = PRESETS.find((p) =>
          lower.includes(p.q.toLowerCase().slice(0, 10))
        );
        if (matchedPreset) {
          const randAns = matchedPreset.answers[Math.floor(Math.random() * matchedPreset.answers.length)];
          botResponse = randAns;
        }
      }

      setMessages((prev) => [...prev, { sender: "bot", text: botResponse }]);
      setLoading(false);
    }, 600);
  };

  return (
    <div className="chatbot-wrapper">
      {!isOpen && (
        <button className="chatbot-launcher-btn" onClick={() => setIsOpen(true)}>
          <Bot size={22} className="bot-icon" />
          <span className="btn-label">TurboVault AI Guide</span>
          <span className="pulse-indicator"></span>
        </button>
      )}

      {isOpen && (
        <div className="chatbot-card glass-panel">
          <div className="chatbot-header">
            <div className="header-meta">
              <div className="avatar-box">
                <Bot size={20} className="gold" />
              </div>
              <div>
                <h4>TurboVault Global AI</h4>
                <span className="online-status">● Live Blockchain Assistant</span>
              </div>
            </div>
            <button className="close-btn" onClick={() => setIsOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="chatbot-presets">
            <span className="presets-title"><HelpCircle size={12} /> Popular Protocol Queries:</span>
            <div className="preset-scroll">
              {PRESETS.slice(0, 6).map((preset, idx) => (
                <button
                  key={idx}
                  className="preset-chip"
                  onClick={() => handleSend(preset.q)}
                >
                  {preset.q}
                </button>
              ))}
            </div>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`chat-bubble-row ${msg.sender}`}>
                {msg.sender === "bot" && (
                  <div className="bubble-avatar bot">
                    <Bot size={14} />
                  </div>
                )}
                <div className={`chat-bubble ${msg.sender}`}>
                  <p>{msg.text}</p>
                </div>
                {msg.sender === "user" && (
                  <div className="bubble-avatar user">
                    <User size={14} />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="chat-bubble-row bot">
                <div className="bubble-avatar bot">
                  <Bot size={14} />
                </div>
                <div className="chat-bubble bot typing">
                  <Loader2 size={16} className="animate-spin cyan" />
                  <span>Analyzing protocol rules...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            className="chatbot-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              placeholder="Ask about pools, 3X cap, ROI, Ghost position..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" disabled={!input.trim() || loading}>
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
