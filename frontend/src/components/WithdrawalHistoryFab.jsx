import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { X, RefreshCw, ExternalLink, History, ArrowDownToLine } from 'lucide-react';
import addresses from '../addresses';
import { SOVEREIGN_CORE_ABI, ERC20_ABI } from '../abis';
import { withReadProviders } from '../utils/readProvider';

export default function WithdrawalHistoryFab({ address, isConnected, isTestnet = true }) {
  const [isOpen, setIsOpen] = useState(false);
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'withdrawals'
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);

  const bscScanBase = isTestnet ? 'https://testnet.bscscan.com' : 'https://bscscan.com';

  const loadHistory = useCallback(async () => {
    const coreAddr = addresses.sovereignCore || addresses.altruvaCore;
    if (!isConnected || !address || !coreAddr) return;
    setLoading(true);
    try {
      const combined = await withReadProviders(async (provider) => {
        const core = new ethers.Contract(coreAddr, SOVEREIGN_CORE_ABI, provider);
        const usdt = addresses.usdt ? new ethers.Contract(addresses.usdt, ERC20_ABI, provider) : null;
        const latestBlock = await provider.getBlockNumber();

        const chunkSize = 9000;
        const numChunks = 6; // ~54,000 blocks (~24+ hours on BSC)
        const chunkPromises = [];

        for (let i = 0; i < numChunks; i++) {
          const toBlock = latestBlock - i * chunkSize;
          if (toBlock <= 0) break;
          const fromBlock = Math.max(0, toBlock - chunkSize + 1);
          chunkPromises.push(
            Promise.all([
              core.queryFilter(core.filters.Withdrawn(address), fromBlock, toBlock).catch(() => []),
              core.queryFilter(core.filters.PackageActivated(address), fromBlock, toBlock).catch(() => []),
              core.queryFilter(core.filters.VelocityCommissionPaid(null, address), fromBlock, toBlock).catch(() => []),
              core.queryFilter(core.filters.GlobalineYieldPaid(null, address), fromBlock, toBlock).catch(() => []),
              core.queryFilter(core.filters.CashbackClaimed(address), fromBlock, toBlock).catch(() => []),
              core.queryFilter(core.filters.WheelSpun(address), fromBlock, toBlock).catch(() => []),
              usdt ? usdt.queryFilter(usdt.filters.Transfer(address, null), fromBlock, toBlock).catch(() => []) : Promise.resolve([]),
              usdt ? usdt.queryFilter(usdt.filters.Transfer(null, address), fromBlock, toBlock).catch(() => []) : Promise.resolve([])
            ])
          );
        }

        const chunkResults = await Promise.all(chunkPromises);
        const withdrawLogs = chunkResults.flatMap((r) => r[0]);
        const pkgLogs = chunkResults.flatMap((r) => r[1]);
        const directLogs = chunkResults.flatMap((r) => r[2]);
        const globalineLogs = chunkResults.flatMap((r) => r[3]);
        const cashbackLogs = chunkResults.flatMap((r) => r[4]);
        const wheelLogs = chunkResults.flatMap((r) => r[5]);
        const usdtOutLogs = chunkResults.flatMap((r) => r[6]);
        const usdtInLogs = chunkResults.flatMap((r) => r[7]);

        const protocolTxHashes = new Set([
          ...withdrawLogs.map((l) => l.transactionHash),
          ...pkgLogs.map((l) => l.transactionHash)
        ]);

        return [
          ...withdrawLogs.map((l) => ({
            category: 'withdrawals',
            type: l.args?.isRoiWithdrawal ? 'ROI Withdrawn' : 'Working Withdrawn',
            amount: Number(ethers.formatUnits(l.args?.sentToWalletUSD || 0n, 18)),
            detail: `Reinvested: $${Number(ethers.formatUnits(l.args?.reinvestedUSD || 0n, 18)).toFixed(2)}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...pkgLogs.map((l) => ({
            category: 'other',
            type: l.args?.isRebirth ? 'Rebirth Package' : 'Package Activated',
            amount: Number(ethers.formatUnits(l.args?.packageUSD || 0n, 18)),
            detail: 'Activated on BSC',
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...directLogs.map((l) => ({
            category: 'other',
            type: Number(l.args?.level || 0) === 0 ? 'Direct 13% Reward' : `Matrix Level ${Number(l.args?.level)}`,
            amount: Number(ethers.formatUnits(l.args?.amountUSD || 0n, 18)),
            detail: `From ${String(l.args?.source || '').slice(0, 6)}...${String(l.args?.source || '').slice(-4)}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...globalineLogs.map((l) => ({
            category: 'other',
            type: 'Globaline Yield',
            amount: Number(ethers.formatUnits(l.args?.amountUSD || 0n, 18)),
            detail: `Slot #${Number(l.args?.slot || 0)}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...cashbackLogs.map((l) => ({
            category: 'other',
            type: '72H Cashback',
            amount: Number(ethers.formatUnits(l.args?.refundUSD || 0n, 18)),
            detail: '10% Fast Cashback',
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...wheelLogs.map((l) => ({
            category: 'other',
            type: 'Spin Wheel Win',
            amount: Number(ethers.formatUnits(l.args?.prizeAmountUSD || 0n, 18)),
            detail: `Prize #${Number(l.args?.prizeIndex || 0) + 1}`,
            blockNumber: l.blockNumber,
            txHash: l.transactionHash
          })),
          ...usdtInLogs
            .filter((l) => !protocolTxHashes.has(l.transactionHash))
            .map((l) => ({
              category: 'other',
              type: 'BSC USDT Received',
              amount: Number(ethers.formatUnits(l.args?.value || 0n, 18)),
              detail: `From ${String(l.args?.from || '').slice(0, 6)}...${String(l.args?.from || '').slice(-4)}`,
              blockNumber: l.blockNumber,
              txHash: l.transactionHash
            })),
          ...usdtOutLogs
            .filter((l) => !protocolTxHashes.has(l.transactionHash))
            .map((l) => ({
              category: 'other',
              type: 'BSC USDT Sent',
              amount: Number(ethers.formatUnits(l.args?.value || 0n, 18)),
              detail: `To ${String(l.args?.to || '').slice(0, 6)}...${String(l.args?.to || '').slice(-4)}`,
              blockNumber: l.blockNumber,
              txHash: l.transactionHash
            }))
        ].sort((a, b) => b.blockNumber - a.blockNumber);
      });

      setItems(combined || []);
    } catch (e) {
      console.warn('Could not load withdrawal history:', e);
    } finally {
      setLoading(false);
    }
  }, [address, isConnected]);

  useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [isOpen, loadHistory]);

  if (!isConnected) return null;

  const visibleItems = filterTab === 'withdrawals'
    ? items.filter((it) => it.category === 'withdrawals')
    : items;

  return (
    <>
      {/* Floating Circular Glow Button */}
      <button
        type="button"
        className="floating-history-fab"
        onClick={() => setIsOpen(true)}
        aria-label="Withdrawal Transaction History"
        title="Withdrawal Transaction History"
      >
        <span className="fab-inner-circle" style={{ overflow: 'hidden' }}>
          <img
            src="/bnb-fab.jpg"
            alt="Transaction History"
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', display: 'block' }}
          />
        </span>
      </button>

      {/* Withdrawal & Transaction History Modal */}
      {isOpen && (
        <div className="withdraw-modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="withdraw-modal-card glass-panel history-fab-modal" onClick={(e) => e.stopPropagation()}>
            <div className="wm-header">
              <div className="wm-title-box">
                <History size={22} className="cyan" />
                <div>
                  <h3>Transaction History</h3>
                  <span className="gold-gradient-text">ON-CHAIN WITHDRAWALS &amp; ACTIVITY</span>
                </div>
              </div>
              <button className="wm-close-btn" onClick={() => setIsOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="uh-actions" style={{ justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className={`uh-filter-btn ${filterTab === 'all' ? 'active' : ''}`}
                  onClick={() => setFilterTab('all')}
                >
                  All Transactions
                </button>
                <button
                  type="button"
                  className={`uh-filter-btn ${filterTab === 'withdrawals' ? 'active' : ''}`}
                  onClick={() => setFilterTab('withdrawals')}
                >
                  Withdrawals
                </button>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {address && (
                  <a
                    href={`${bscScanBase}/address/${address}#tokentxns`}
                    target="_blank"
                    rel="noreferrer"
                    className="uh-scan-link"
                  >
                    BscScan <ExternalLink size={12} />
                  </a>
                )}
                <button
                  type="button"
                  className="uh-refresh-btn"
                  onClick={loadHistory}
                  disabled={loading}
                >
                  <RefreshCw size={13} className={loading ? 'spin' : ''} />
                  {loading ? 'Loading...' : 'Refresh'}
                </button>
              </div>
            </div>

            {loading && visibleItems.length === 0 ? (
              <div className="uh-empty">Loading withdrawal transactions...</div>
            ) : visibleItems.length === 0 ? (
              <div className="uh-empty">
                No {filterTab === 'withdrawals' ? 'withdrawal ' : ''}transactions found in the last 54,000 blocks.
              </div>
            ) : (
              <div className="admin-table-scroll" style={{ maxHeight: '55vh', overflowY: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Activity</th>
                      <th>Amount</th>
                      <th>Details</th>
                      <th>Tx</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleItems.map((item, idx) => (
                      <tr key={`${item.txHash}-${idx}`}>
                        <td><span className="ev-pill">{item.type}</span></td>
                        <td className="gold-text">${item.amount.toFixed(2)}</td>
                        <td>{item.detail}</td>
                        <td>
                          <a
                            href={`${bscScanBase}/tx/${item.txHash}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            #{item.blockNumber} <ExternalLink size={12} />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
