import React, { useState, useEffect } from 'react';
import { Gift, Package } from 'lucide-react';
import AltruvaLogo from './AltruvaLogo';
import { PROTOCOL_PACKAGES } from '../planConfig';

export default function PackagesHub({
  address,
  usdtBalance,
  userData,
  onBuyPackage,
  txLoading,
  onClaimFaucet,
  faucetLoading,
  isTestnet
}) {
  const [selectedPkg, setSelectedPkg] = useState(100);
  const [sponsorInput, setSponsorInput] = useState('');

  const isRegistered = Boolean(userData && userData.registered);
  const activePkg = Number(userData?.activePackageUSD || userData?.totalPackageUSD || 0);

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

  return (
    <div className="dashboard-wrap">
      <div id="activation-box" className="activation-section glass-panel">
        <div className="sec-header">
          <div className="sec-title-box">
            <AltruvaLogo size={28} />
            <div>
              <h3>
                {isRegistered
                  ? `Active Packages Total: $${activePkg} USDT — Buy Additional Package`
                  : 'Activate TurboVault Community Package'}
              </h3>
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
                <span className="p-tag" style={{ color: pkg.color || '#38bdf8', fontWeight: 700, letterSpacing: '0.03em' }}>{pkg.tier}</span>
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
              <label>Direct Sponsor Address (Receives 13% Reward):</label>
              <input
                type="text"
                placeholder="0x... (Optional — defaults to Master Admin if empty)"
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
    </div>
  );
}
