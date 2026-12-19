import React, { useState, useEffect, useRef } from "react";
import { Info, Sparkles, Gift } from "lucide-react";
import "./LuckyWheel.css";

const WHEEL_PRIZES = [
  { name: "$1 USDT", color: "#d97706", textColor: "#ffffff", amount: 1 },
  { name: "$2 USDT", color: "#0284c7", textColor: "#ffffff", amount: 2 },
  { name: "$3 USDT", color: "#16a34a", textColor: "#ffffff", amount: 3 },
  { name: "$4 USDT", color: "#7c3aed", textColor: "#ffffff", amount: 4 },
  { name: "$5 USDT", color: "#dc2626", textColor: "#ffffff", amount: 5 }
];

export default function LuckyWheel({
  directCount = 0,
  fomoJackpotUSD = 0,
  freeSpinsAvailableProp,
  onSpinWheel,
  onSpinSuccess,
  showToast,
  txLoading = false
}) {
  const canvasRef = useRef(null);
  const [spinsUsed, setSpinsUsed] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelPrize, setWheelPrize] = useState(null);
  const [rotation, setRotation] = useState(0);

  const totalEarnedSpins = Math.floor(Number(directCount || 0) / 3);
  const freeSpinsAvailable = typeof freeSpinsAvailableProp === 'number'
    ? freeSpinsAvailableProp
    : Math.max(0, totalEarnedSpins - spinsUsed);

  // Draw the 5-segment wheel on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    const center = size / 2;
    const radius = center - 8;
    const sliceAngle = (2 * Math.PI) / WHEEL_PRIZES.length;

    ctx.clearRect(0, 0, size, size);

    WHEEL_PRIZES.forEach((prize, i) => {
      const startAngle = i * sliceAngle - Math.PI / 2;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = prize.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffd700";
      ctx.stroke();

      // Label
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = prize.textColor;
      ctx.font = "bold 12px Outfit, sans-serif";
      const shortLabel = prize.amount > 0 ? `$${prize.amount} USDT` : "Try Again";
      ctx.fillText(shortLabel, radius - 14, 4);
      ctx.restore();
    });

    // Center hub
    ctx.beginPath();
    ctx.arc(center, center, 22, 0, 2 * Math.PI);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffd700";
    ctx.stroke();
  }, []);

  const handleSpin = async () => {
    if (isSpinning || txLoading || freeSpinsAvailable <= 0) return;
    setWheelPrize(null);

    let prizeIdx = 0;
    let wonAmount = 1;

    if (onSpinWheel) {
      const res = await onSpinWheel();
      if (!res) return;
      prizeIdx = Math.min(Math.max(Number(res.prizeIndex || 0), 0), WHEEL_PRIZES.length - 1);
      wonAmount = Number(res.prizeAmountUSD || WHEEL_PRIZES[prizeIdx].amount);
    } else {
      const r = Math.random() * 100;
      if (r < 50) prizeIdx = 0;
      else if (r < 80) prizeIdx = 1;
      else if (r < 93) prizeIdx = 2;
      else if (r < 98) prizeIdx = 3;
      else prizeIdx = 4;
      wonAmount = WHEEL_PRIZES[prizeIdx].amount;
    }

    setIsSpinning(true);

    const sliceDeg = 360 / WHEEL_PRIZES.length;
    const targetSliceCenter = prizeIdx * sliceDeg + sliceDeg / 2;
    const extraTurns = 360 * 5;
    const newRotation = rotation + extraTurns + (360 - (rotation % 360)) + (360 - targetSliceCenter);

    setRotation(newRotation);

    setTimeout(() => {
      const won = WHEEL_PRIZES[prizeIdx];
      const displayLabel = `$${wonAmount.toFixed(2)} USDT`;
      setIsSpinning(false);
      setSpinsUsed((prev) => prev + 1);
      setWheelPrize(`${displayLabel} (Credited to Working Wallet)`);
      if (showToast) {
        showToast(
          wonAmount > 0
            ? `🎉 Free Wheel Won: ${displayLabel} credited to your Working Wallet!`
            : "Jackpot Pool empty — try again later."
        );
      }
      if (onSpinSuccess) onSpinSuccess({ ...won, amount: wonAmount });
    }, 4200);
  };

  return (
    <div className="lw-tab-pane lw-container" style={{ marginTop: "1.5rem" }}>
      <div className="lw-card-box lw-text-center glass-panel">
        <h3 className="lw-card-title lw-title-flex">
          <Sparkles size={18} className="gold" /> Free Jackpot Spin Wheel (1-in-5 Coupon Vault)
          <span className="tooltip-trigger">
            <Info size={16} />
            <span className="tooltip-popup">
              Bring 3 active directs to unlock 1 Free Spin! Win up to $5 USDT from the Jackpot Pool.
            </span>
          </span>
        </h3>

        <p style={{ color: "#94a3b8", fontSize: "0.88rem", marginBottom: "14px" }}>
          Sponsor <strong>3 Directs</strong> = <strong>1 Free Wheel Spin</strong> · Pool Balance:{" "}
          <strong className="gold-gradient-text">${Number(fomoJackpotUSD || 0).toLocaleString()} USDT</strong>
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: "16px", marginBottom: "14px", flexWrap: "wrap" }}>
          <div className="wallet-bal-pill">
            <span>Directs Verified:</span> <strong>{directCount}</strong>
          </div>
          <div className="wallet-bal-pill">
            <span>Free Spins Available:</span>{" "}
            <strong className="gold-gradient-text">{freeSpinsAvailable} Spin(s)</strong>
          </div>
        </div>

        <div className="lw-canvas-wrapper">
          <div className="lw-pointer-indicator"></div>
          <canvas
            ref={canvasRef}
            width={280}
            height={280}
            className="lw-canvas"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning ? "transform 4.2s cubic-bezier(0.17, 0.67, 0.12, 0.99)" : "none"
            }}
          ></canvas>
        </div>

        <button
          className="lw-cta-gradient-btn"
          onClick={handleSpin}
          disabled={isSpinning || txLoading || freeSpinsAvailable <= 0}
        >
          <Gift size={16} style={{ marginRight: "6px", verticalAlign: "middle" }} />
          {txLoading
            ? "Confirming Spin Tx..."
            : isSpinning
            ? "Spinning Wheel..."
            : freeSpinsAvailable > 0
            ? `Spin Free Wheel (${freeSpinsAvailable} Left)`
            : `Need ${3 - (Number(directCount || 0) % 3)} More Direct(s) for Free Spin`}
        </button>

        {wheelPrize && (
          <div className="lw-details-panel lw-prize-banner">
            <h4 className="lw-prize-title">
              🎉 You won: {wheelPrize}!
            </h4>
          </div>
        )}
      </div>
    </div>
  );
}
