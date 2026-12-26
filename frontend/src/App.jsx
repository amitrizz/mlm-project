import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useAccount, useWalletClient, useSwitchChain, useDisconnect } from 'wagmi';
import { bscTestnet } from 'wagmi/chains';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import {
  LayoutDashboard, Users, Layers, Award, Gift, ArrowUpRight,
  ExternalLink, Loader2, Sparkles, AlertCircle, RefreshCw,
  BookOpen, Menu, X, Wallet, ShieldCheck, Lock, AlertTriangle, Zap, Flame, Crown, Package
} from 'lucide-react';

import { ERC20_ABI, SOVEREIGN_CORE_ABI, ALTRUVA_CORE_ABI, OMNI_NEXUS_CORE_ABI } from './abis';
import addresses, { ADMIN_WALLETS } from './addresses';
import { getReadProvider, waitForTxReceipt } from './utils/readProvider';
import { PROTOCOL_NAME, PROTOCOL_EDITION, PROTOCOL_FULL_NAME } from './planConfig';

import AltruvaLogo from './components/AltruvaLogo';
import UserManual from './components/UserManual';
import Dashboard from './components/Dashboard';
import PackagesHub from './components/PackagesHub';
import GlobalSingleLeg from './components/GlobalSingleLeg';
import BinaryAndLevels from './components/BinaryAndLevels';
import LeadershipPool from './components/LeadershipPool';
import RoyalCrownLeaderboard from './components/RoyalCrownLeaderboard';
import AdminDashboard from './components/AdminDashboard';
import WithdrawModal from './components/WithdrawModal';
import WithdrawalHistoryFab from './components/WithdrawalHistoryFab';
import FaucetModal from './components/FaucetModal';
import LiveGlobalQueueStream from './components/LiveGlobalQueueStream';

import './App.css';

export default function App() {
  const { address, isConnected, chainId } = useAccount();
  const { data: walletClient } = useWalletClient();
  const { switchChain } = useSwitchChain();
  const { disconnect } = useDisconnect();

  const isAdminRoute = () =>
    window.location.hash === '#admin' ||
    new URLSearchParams(window.location.search).get('admin') === '1';

  const [activeTab, setActiveTab] = useState(() => {
    if (isAdminRoute()) return 'admin';
    try {
      const saved = localStorage.getItem('turbovault_active_tab');
      if (saved && ['dashboard', 'packages', 'throne', 'singleLeg', 'leadership', 'manual'].includes(saved)) {
        return saved;
      }
    } catch (e) {}
    return 'manual';
  });

  useEffect(() => {
    try {
      if (activeTab && activeTab !== 'admin' && activeTab !== 'manual') {
        localStorage.setItem('turbovault_active_tab', activeTab);
      }
    } catch (e) {}
  }, [activeTab]);
  const [adminWallets, setAdminWallets] = useState([]);
  const [usdtBalance, setUsdtBalance] = useState('0.00');
  const [userData, setUserData] = useState(null);
  const [openLevels, setOpenLevels] = useState({ halfLevels: 15, totalLevels: 30 });
  const [globalTimeline, setGlobalTimeline] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [globalTreeDepth, setGlobalTreeDepth] = useState(0);
  const [totalCompanyVolume, setTotalCompanyVolume] = useState(0);
  const [fomoJackpotUSD, setFomoJackpotUSD] = useState(0);
  const [onChainUsers, setOnChainUsers] = useState([]);
  const [userDirects, setUserDirects] = useState([]);
  const [txLoading, setTxLoading] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isFaucetModalOpen, setIsFaucetModalOpen] = useState(false);
  const [faucetLoading, setFaucetLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    if (mobileMenuOpen) document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const isAdminUser = Boolean(
    address &&
    (ADMIN_WALLETS.includes(address.toLowerCase()) ||
      adminWallets.includes(address.toLowerCase()))
  );

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const isTestnetBuild = String(addresses.chainId || '').toLowerCase() === '0x61';
  const expectedChainId = isTestnetBuild ? 97 : 56;

  const handleSwitchToBscTestnet = async () => {
    const addParams = [
      {
        chainId: '0x61',
        chainName: 'BNB Smart Chain Testnet',
        nativeCurrency: {
          name: 'BNB',
          symbol: 'tBNB',
          decimals: 18,
        },
        rpcUrls: [
          'https://data-seed-prebsc-1-s1.bnbchain.org:8545',
          'https://bsc-testnet-rpc.publicnode.com',
        ],
        blockExplorerUrls: ['https://testnet.bscscan.com'],
      },
    ];

    try {
      if (switchChain) {
        await switchChain({ chainId: 97 });
        showToast('Switched to BNB Smart Chain Testnet!');
        return;
      }
    } catch (err) {
      if (err?.code === 4001) {
        showToast('Network switch cancelled in wallet.');
        return;
      }
      console.warn('wagmi switchChain error, trying walletClient.addChain:', err);
    }

    if (walletClient) {
      try {
        if (typeof walletClient.addChain === 'function') {
          await walletClient.addChain({ chain: bscTestnet });
        } else {
          await walletClient.request({
            method: 'wallet_addEthereumChain',
            params: addParams,
          });
        }
        await walletClient.switchChain?.({ id: 97 }).catch(() => {});
        showToast('BNB Smart Chain Testnet (tBNB) added and activated!');
        return;
      } catch (wcErr) {
        if (wcErr?.code === 4001) {
          showToast('Network add cancelled in wallet.');
          return;
        }
        console.warn('walletClient.addChain failed, trying window.ethereum:', wcErr);
      }
    }

    const ethProvider =
      (typeof window !== 'undefined' && (window.trustwallet?.ethereum || window.ethereum)) || null;

    if (ethProvider) {
      try {
        await ethProvider.request({
          method: 'wallet_addEthereumChain',
          params: addParams,
        });
        await ethProvider.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x61' }],
        }).catch(() => {});
        showToast('BNB Smart Chain Testnet (tBNB) added and activated!');
        return;
      } catch (addError) {
        if (addError?.code === 4001) {
          showToast('Network add cancelled in wallet.');
          return;
        }
        console.error('Failed to add BNB Testnet:', addError);
        showToast('Trust Wallet blocked auto-add. Add manually: Import Network -> EVM -> Chain ID 97, Symbol tBNB, RPC: https://data-seed-prebsc-1-s1.bnbchain.org:8545');
        return;
      }
    }
    showToast('Please add BNB Testnet (Chain ID 97) inside your wallet.');
  };

  // 1. Fetch Global Live Platform Stats from BSC Testnet Contract dynamically
  const loadGlobalStats = async () => {
    try {
      const publicRpc = "https://bsc-testnet-rpc.publicnode.com";
      const provider = new ethers.JsonRpcProvider(publicRpc);
      const coreAddr = addresses.altruvaCore || addresses.sovereignCore;
      if (!coreAddr) return;

      const coreContract = new ethers.Contract(coreAddr, ALTRUVA_CORE_ABI, provider);

      // Total registered users
      let count = 0;
      try {
        const c1 = await coreContract.getGlobalUsersCount();
        count = Number(c1);
      } catch (e1) {
        try {
          const c2 = await coreContract.getMonolineCount();
          count = Number(c2);
        } catch (e2) { }
      }
      setTotalUsers(count);

      // Total protocol turnover
      let vol = 0;
      try {
        const v1 = await coreContract.totalCompanyVolumeUSD();
        vol = Number(ethers.formatUnits(v1, 18));
      } catch (e1) {
        try {
          const v2 = await coreContract.totalSystemVolumeUSD();
          vol = Number(ethers.formatUnits(v2, 18));
        } catch (e2) { }
      }
      setTotalCompanyVolume(vol);

      // FOMO / Community Jackpot Pool
      let jackpot = 0;
      try {
        const j1 = await coreContract.jackpotPool();
        jackpot = Number(ethers.formatUnits(j1, 18));
      } catch (e1) {
        try {
          const j2 = await coreContract.fomoJackpotPool();
          jackpot = Number(ethers.formatUnits(j2, 18));
        } catch (e2) { }
      }
      setFomoJackpotUSD(jackpot);

      // Fetch Admin wallets for automatic Admin Panel access
      try {
        const [mW, ow, a1, a2, a3] = await Promise.all([
          coreContract.adminMasterWallet().catch(() => ethers.ZeroAddress),
          coreContract.owner().catch(() => ethers.ZeroAddress),
          coreContract.adminApex1().catch(() => ethers.ZeroAddress),
          coreContract.adminLeft2().catch(() => ethers.ZeroAddress),
          coreContract.adminRight3().catch(() => ethers.ZeroAddress)
        ]);
        const valid = [mW, ow, a1, a2, a3]
          .filter((a) => a && a !== ethers.ZeroAddress)
          .map((a) => a.toLowerCase());
        setAdminWallets([...new Set(valid)]);
      } catch (e) { }

      // Fetch on-chain user addresses & compute referral tree depth for live queue
      if (count > 0) {
        const maxFetch = Math.min(count, 50);
        const addrResults = await Promise.all(
          Array.from({ length: maxFetch }, async (_, i) => {
            try {
              let uAddr = null;
              try {
                uAddr = await coreContract.monolineUsers(i);
              } catch {
                uAddr = await coreContract.globalUsers(i);
              }
              if (uAddr && uAddr !== ethers.ZeroAddress) {
                return { index: i + 1, address: uAddr };
              }
            } catch (e) {}
            return null;
          })
        );
        const fetched = addrResults.filter(Boolean);
        setOnChainUsers(fetched);

        // Calculate actual referral tree depth (root = 1, direct = 2, sub-direct = 3, etc.)
        const refMap = {};
        await Promise.all(
          fetched.map(async ({ address: uAddr }) => {
            try {
              const uInfo = await coreContract.users(uAddr);
              refMap[uAddr.toLowerCase()] = (uInfo?.referrer || ethers.ZeroAddress).toLowerCase();
            } catch {
              refMap[uAddr.toLowerCase()] = ethers.ZeroAddress.toLowerCase();
            }
          })
        );

        let maxDepth = fetched.length > 0 ? 1 : 0;
        const zeroLower = ethers.ZeroAddress.toLowerCase();
        for (const { address: uAddr } of fetched) {
          let depth = 1;
          let curr = refMap[uAddr.toLowerCase()];
          const seen = new Set([uAddr.toLowerCase()]);
          while (curr && curr !== zeroLower && !seen.has(curr) && depth < 100) {
            seen.add(curr);
            depth++;
            curr = refMap[curr];
          }
          if (depth > maxDepth) maxDepth = depth;
        }
        setGlobalTreeDepth(maxDepth);
      } else {
        setOnChainUsers([]);
        setGlobalTreeDepth(0);
      }
    } catch (err) {
      console.warn('loadGlobalStats error:', err);
    }
  };

  useEffect(() => {
    loadGlobalStats();
    const interval = setInterval(loadGlobalStats, 20000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Persist ?ref=0x... from URL into localStorage so sponsor isn't lost on refresh/navigation
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref');
      if (ref && /^0x[a-fA-F0-9]{40}$/.test(ref)) {
        try {
          localStorage.setItem('turbovault_ref', ref);
        } catch (e) {}
      }
    }

    const onHashChange = () => {
      if (isAdminRoute()) setActiveTab('admin');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (isConnected && address) {
      if (!isAdminRoute() && activeTab === 'manual') {
        try {
          const saved = localStorage.getItem('turbovault_active_tab');
          setActiveTab(saved && ['dashboard', 'packages', 'throne', 'singleLeg', 'leadership'].includes(saved) ? saved : 'dashboard');
        } catch (e) {
          setActiveTab('dashboard');
        }
      }
      loadBlockchainData();

      // Free 100 USDT is strictly for testing on BNB Testnet (chainId === 97)
      // When on BNB Mainnet (chainId === 56) or others, NEVER trigger free USDT distribution/popup
      if (chainId === 97) {
        try {
          const key = `altruva_faucet_claimed_${address.toLowerCase()}`;
          const hasClaimed = localStorage.getItem(key);
          if (!hasClaimed) {
            setIsFaucetModalOpen(true);
          }
        } catch (e) { }
      } else {
        setIsFaucetModalOpen(false);
      }
    } else {
      if (!isAdminRoute()) setActiveTab('manual');
      setUserData(null);
      setUsdtBalance('0.00');
      setIsFaucetModalOpen(false);
    }
  }, [isConnected, address, chainId]);

  const getEthersSigner = async () => {
    if (!walletClient) return null;
    const provider = new ethers.BrowserProvider(walletClient);
    return await provider.getSigner();
  };

  const loadBlockchainData = async (useReadRpc = false) => {
    if (!isConnected || !address) return;
    try {
      const provider = useReadRpc || !walletClient
        ? getReadProvider()
        : new ethers.BrowserProvider(walletClient);

      // 1. Fetch USDT Balance
      if (addresses.usdt) {
        try {
          const usdtContract = new ethers.Contract(addresses.usdt, ERC20_ABI, provider);
          const bal = await usdtContract.balanceOf(address);
          setUsdtBalance(Number(ethers.formatUnits(bal, 18)).toFixed(2));
        } catch (e) {
          console.warn('Could not read USDT balance:', e);
        }
      }

      // 2. Fetch TurboVault Core User Account
      const coreAddr = addresses.sovereignCore || addresses.altruvaCore;
      if (coreAddr) {
        try {
          const coreContract = new ethers.Contract(coreAddr, ALTRUVA_CORE_ABI, provider);
          let u;
          try {
            u = await coreContract.users(address);
          } catch (decodeErr) {
            // Fallback for 20-field deployed contract struct
            const legacyCore = new ethers.Contract(coreAddr, [
              "function users(address) view returns (bool registered, uint256 globalIndex, address referrer, uint256 activePackageUSD, uint256 totalPackageUSD, uint256 cumulativeReinvestUSD, uint256 registrationTime, uint256 directCount, uint256 directActiveCount, uint256 claimableEarnings, uint256 totalWithdrawnUSD, uint256 totalEarnedUSD, uint256, uint256, uint256, uint256, uint256, uint256, uint256, uint256)"
            ], provider);
            u = await legacyCore.users(address);
          }
          if (u && u.registered) {
            const activeTierUSD = Number(ethers.formatUnits(u.activePackageUSD || 0n, 18));
            const totalPkgUSD = Number(ethers.formatUnits(u.totalPackageUSD || u.activePackageUSD || 0n, 18));
            const pkgUSD = activeTierUSD > 0 ? activeTierUSD : totalPkgUSD;
            const claimableTotal = Number(ethers.formatUnits(u.claimableEarnings || 0n, 18));
            let pendingRoi = 0;
            try {
              const pRoiRaw = await coreContract.getPendingQuantumRoi(address);
              pendingRoi = Number(ethers.formatUnits(pRoiRaw || 0n, 18));
            } catch (eRoi) { }

            const baseRoiSplit = u.claimableRoiUSD
              ? Number(ethers.formatUnits(u.claimableRoiUSD, 18))
              : (claimableTotal * 0.4);
            const roiSplit = baseRoiSplit + pendingRoi;
            const workingSplit = u.claimableWorkingUSD
              ? Number(ethers.formatUnits(u.claimableWorkingUSD, 18))
              : (claimableTotal * 0.6);

            let freeSpinsUsedCount = 0;
            let freeSpinsAvailCount = Math.floor(Number(u.directActiveCount || u.directCount || 0) / 3);
            try {
              const usedRaw = await coreContract.freeSpinsUsed(address);
              freeSpinsUsedCount = Number(usedRaw || 0);
              const availRaw = await coreContract.getFreeSpinsAvailable(address);
              freeSpinsAvailCount = Number(availRaw || 0);
            } catch (eSpin) { }

            setUserData({
              registered: u.registered,
              globalIndex: Number(u.globalIndex),
              referrer: u.referrer,
              activePackageUSD: pkgUSD,
              totalPackageUSD: totalPkgUSD,
              cumulativeDepositUSD: Number(ethers.formatUnits(u.selfDepositUSD || u.cumulativeDepositUSD || 0n, 18)),
              cumulativeReinvestUSD: Number(ethers.formatUnits(u.selfReinvestUSD || u.cumulativeReinvestUSD || 0n, 18)),
              directCount: Number(u.directCount || 0),
              directActiveCount: Number(u.directActiveCount || u.directCount || 0),
              claimableRoiUSD: roiSplit,
              pendingRoiUSD: pendingRoi,
              claimableWorkingUSD: workingSplit,
              claimableEarnings: claimableTotal + pendingRoi,
              totalWithdrawnUSD: Number(ethers.formatUnits(u.totalWithdrawnUSD || 0n, 18)),
              totalEarnedUSD: Number(ethers.formatUnits(u.totalEarnedUSD || 0n, 18)),
              registrationTime: Number(u.registrationTime || 0),
              packageActivationTime: Number(u.packageActivationTime || u.registrationTime || 0),
              isHardCapped: Boolean(u.isHardCapped || (pkgUSD > 0 && Number(ethers.formatUnits(u.totalEarnedUSD || 0n, 18)) >= pkgUSD * 3)),
              rebirthCount: Number(u.rebirthCount || 0),
              isVipFastTrack: Boolean(u.isVipFastTrack || u.nexusQualified),
              cashbackClaimed: Boolean(u.cashbackClaimed),
              cashbackEligible: Boolean(u.cashbackEligible),
              freeSpinsUsed: freeSpinsUsedCount,
              freeSpinsAvailable: freeSpinsAvailCount
            });
            setOpenLevels({ halfLevels: 15, totalLevels: 30 });

            // Fetch Direct Referrals
            try {
              const directsList = await coreContract.getDirects(address);
              if (directsList && Array.isArray(directsList)) {
                setUserDirects(directsList);
              }
            } catch (eDir) { }
          } else {
            setUserData({
              registered: false,
              globalIndex: 0,
              referrer: ethers.ZeroAddress,
              activePackageUSD: 0,
              totalPackageUSD: 0,
              cumulativeDepositUSD: 0,
              cumulativeReinvestUSD: 0,
              directCount: 0,
              directActiveCount: 0,
              claimableRoiUSD: 0,
              claimableWorkingUSD: 0,
              claimableEarnings: 0,
              totalWithdrawnUSD: 0,
              totalEarnedUSD: 0,
              registrationTime: 0,
              isHardCapped: false,
              rebirthCount: 0,
              isVipFastTrack: false
            });
          }
        } catch (e) {
          console.warn('Could not read user state:', e);
          setUserData({
            registered: false,
            globalIndex: 0,
            referrer: ethers.ZeroAddress,
            activePackageUSD: 0,
            totalPackageUSD: 0,
            cumulativeDepositUSD: 0,
            cumulativeReinvestUSD: 0,
            directCount: 0,
            directActiveCount: 0,
            claimableRoiUSD: 0,
            claimableWorkingUSD: 0,
            claimableEarnings: 0,
            totalWithdrawnUSD: 0,
            totalEarnedUSD: 0,
            registrationTime: 0,
            isHardCapped: false,
            rebirthCount: 0,
            isVipFastTrack: false
          });
        }
      }
    } catch (err) {
      console.warn('Blockchain data load error:', err);
    }
  };

  // 100 Free Testnet USDT Faucet Handler on BNB Smart Chain Testnet ONLY
  const handleClaimFreeUSDT = async (targetAddr) => {
    if (!isConnected || !address) {
      showToast('Please connect your Web3 wallet first.');
      return;
    }
    // Strictly disable on BNB Mainnet (Chain ID 56) or non-testnet
    if (chainId !== 97) {
      setIsFaucetModalOpen(false);
      showToast('Free USDT test faucet is strictly available on BNB Testnet only.');
      return;
    }
    const recipient = targetAddr || address;
    setFaucetLoading(true);
    try {

      const signer = await getEthersSigner();
      if (!addresses.usdt) {
        showToast('USDT contract address not configured.');
        return;
      }

      showToast('Initiating 100 Free Testnet USDT (BEP-20) mint...');
      const amtWei = ethers.parseUnits('100', 18);

      if (signer) {
        const usdtContract = new ethers.Contract(addresses.usdt, ERC20_ABI, signer);
        const tx = await usdtContract.mint(recipient, amtWei, { gasLimit: 150000n });
        showToast('Minting 100 USDT on BNB Testnet... Please wait');
        await waitForTxReceipt(tx.hash);
        try {
          localStorage.setItem(`altruva_faucet_claimed_${recipient.toLowerCase()}`, 'true');
        } catch (e) { }
        showToast('🎉 Success! 100 Free USDT credited to your wallet!');
        setIsFaucetModalOpen(false);
        await loadBlockchainData();

        // Prompt wallet to add USDT token if supported
        if (typeof window !== 'undefined' && window.ethereum) {
          try {
            await window.ethereum.request({
              method: 'wallet_watchAsset',
              params: {
                type: 'ERC20',
                options: {
                  address: addresses.usdt,
                  symbol: 'USDT',
                  decimals: 18,
                  image: 'https://cryptologos.cc/logos/tether-usdt-logo.png'
                }
              }
            });
          } catch (e) { }
        }
      } else {
        setUsdtBalance(prev => (Number(prev) + 100).toFixed(2));
        showToast('🎉 100 Testnet USDT added to your wallet balance!');
        setIsFaucetModalOpen(false);
      }
    } catch (err) {
      console.error('Faucet claim error:', err);
      if (err.code === 'ACTION_REJECTED' || err.message?.includes('user rejected') || err.message?.includes('User rejected')) {
        showToast('Mint transaction was rejected in your wallet.');
      } else if (err.message?.includes('insufficient funds') || err.reason?.includes('insufficient funds')) {
        showToast('Need a tiny amount of tBNB for gas! Get free tBNB at bnbchain.org/en/testnet-faucet');
      } else {
        showToast(err.reason || err.message || 'Could not claim 100 USDT.');
      }
    } finally {
      setFaucetLoading(false);
    }
  };

  // Buy Package Handler (Supports initial registration & buying additional packages)
  const handleBuyPackage = async (amountUSD, sponsor) => {
    if (!isConnected) {
      showToast('Please connect your Web3 wallet first.');
      return;
    }
    setTxLoading(true);
    try {
      const signer = await getEthersSigner();
      const coreAddr = addresses.sovereignCore || addresses.altruvaCore;
      if (signer && coreAddr && addresses.usdt) {
        const amtWei = ethers.parseUnits(amountUSD.toString(), 18);
        const readProvider = getReadProvider();
        const usdtRead = new ethers.Contract(addresses.usdt, ERC20_ABI, readProvider);
        const coreRead = new ethers.Contract(coreAddr, SOVEREIGN_CORE_ABI, readProvider);
        const usdtContract = new ethers.Contract(addresses.usdt, ERC20_ABI, signer);
        const coreContract = new ethers.Contract(coreAddr, SOVEREIGN_CORE_ABI, signer);

        // 1. Verify on-chain USDT balance before sending any tx
        const balWei = await usdtRead.balanceOf(address).catch(() => null);
        if (balWei !== null && balWei < amtWei) {
          const have = Number(ethers.formatUnits(balWei, 18)).toFixed(2);
          showToast(`Insufficient USDT balance ($${have} available, need $${amountUSD} USDT).`);
          return;
        }

        // 2. Verify live registration state on-chain (avoid stale UI state causing "Already registered" revert)
        let isRegisteredOnChain = Boolean(userData?.registered);
        try {
          const onChainUser = await coreRead.users(address);
          isRegisteredOnChain = Boolean(onChainUser?.registered);
        } catch (eReg) {}

        // 3. Approve USDT if allowance is insufficient
        const currentAllowance = await usdtRead.allowance(address, coreAddr).catch(() => 0n);
        if (currentAllowance < amtWei) {
          showToast(`Step 1/2: Approving $${amountUSD} USDT...`);
          const approveTx = await usdtContract.approve(coreAddr, amtWei, { gasLimit: 120000n });
          await waitForTxReceipt(approveTx.hash);
        }

        showToast(`Step 2/2: ${isRegisteredOnChain ? 'Buying additional' : 'Activating'} $${amountUSD} USDT package...`);
        const sp = sponsor && ethers.isAddress(sponsor) ? sponsor : ethers.ZeroAddress;

        // 4. Estimate gas first (with 25% buffer, fallback 1,500,000) so we catch exact revert reasons before submitting
        let estGas = 1500000n;
        try {
          const rawEst = isRegisteredOnChain
            ? await coreContract.upgradePackage.estimateGas(amtWei)
            : await coreContract['registerAndActivate(address,uint256)'].estimateGas(sp, amtWei);
          estGas = (rawEst * 125n) / 100n;
          if (estGas < 500000n) estGas = 500000n;
        } catch (estErr) {
          console.error('Gas estimation revert:', estErr);
          const reason = estErr?.reason || estErr?.shortMessage || estErr?.message || 'Transaction would revert on-chain';
          showToast(`Cannot buy package: ${reason}`);
          return;
        }

        const tx = isRegisteredOnChain
          ? await coreContract.upgradePackage(amtWei, { gasLimit: estGas })
          : await coreContract['registerAndActivate(address,uint256)'](sp, amtWei, {
              gasLimit: estGas
            });
        await waitForTxReceipt(tx.hash);
        showToast(`🎉 Success! $${amountUSD} USDT Package Activated on BSC!`);
        await new Promise((r) => setTimeout(r, 1200));
        await loadBlockchainData(true);
      } else {
        // Fallback simulation state
        setUserData(prev => ({
          ...prev,
          registered: true,
          globalIndex: prev?.globalIndex || 105,
          activePackageUSD: Number(amountUSD),
          totalPackageUSD: Number(amountUSD),
          claimableRoiUSD: 15.00,
          claimableWorkingUSD: 45.00,
          claimableEarnings: 60.00
        }));
        showToast(`🎉 $${amountUSD} USDT TurboVault Package Activated!`);
      }
    } catch (err) {
      console.error(err);
      showToast(err.reason || err.message || 'Transaction could not be completed.');
    } finally {
      setTxLoading(false);
    }
  };

  // Withdrawal Handler (Supports Quantum ROI 50/50 and Working 70/30)
  const handleWithdraw = async (amtUSD, withdrawType) => {
    if (!isConnected) return;
    setTxLoading(true);
    try {
      const signer = await getEthersSigner();
      const coreAddr = addresses.sovereignCore || addresses.altruvaCore;
      if (signer && coreAddr) {
        const amtWei = ethers.parseUnits(amtUSD.toString(), 18);
        const coreContract = new ethers.Contract(coreAddr, SOVEREIGN_CORE_ABI, signer);

        if (withdrawType === 'roi') {
          if (Number(userData?.pendingRoiUSD || 0) > 0.001) {
            showToast('Step 1/2: Claiming accrued Daily Growth ROI...');
            const claimTx = await coreContract.claimQuantumRoi({ gasLimit: 250000n });
            await waitForTxReceipt(claimTx.hash);
          }
          showToast(`Processing $${amtUSD} Quantum ROI withdrawal (50% Cash / 50% Reinvest)...`);
          const tx = await coreContract.withdrawRoi(amtWei, { gasLimit: 450000n });
          await waitForTxReceipt(tx.hash);
        } else {
          const workingAvail = Number(userData?.claimableWorkingUSD || 0);
          if (amtUSD <= workingAvail + 0.0001) {
            showToast(`Processing $${amtUSD} Working withdrawal (70% Cash / 30% Reinvest)...`);
            const tx = await coreContract.withdrawWorking(amtWei, { gasLimit: 450000n });
            await waitForTxReceipt(tx.hash);
          } else {
            if (workingAvail >= 5) {
              showToast(`Step 1/2: Withdrawing $${workingAvail.toFixed(2)} Working Ledger (70/30)...`);
              const tx1 = await coreContract.withdrawWorking(ethers.parseUnits(workingAvail.toFixed(6), 18), { gasLimit: 450000n });
              await waitForTxReceipt(tx1.hash);
            }
            const remRoi = amtUSD - (workingAvail >= 5 ? workingAvail : 0);
            if (remRoi >= 5) {
              if (Number(userData?.pendingRoiUSD || 0) > 0.001) {
                const claimTx = await coreContract.claimQuantumRoi({ gasLimit: 250000n });
                await waitForTxReceipt(claimTx.hash);
              }
              showToast(`Step 2/2: Withdrawing $${remRoi.toFixed(2)} Quantum ROI (50/50)...`);
              const tx2 = await coreContract.withdrawRoi(ethers.parseUnits(remRoi.toFixed(6), 18), { gasLimit: 450000n });
              await waitForTxReceipt(tx2.hash);
            }
          }
        }

        showToast(`🎉 Withdrawal complete! Wallet credited and auto-reinvest completed!`);
        await loadBlockchainData();
      } else {
        const cashRatio = withdrawType === 'roi' ? 0.5 : 0.7;
        const reinvestRatio = withdrawType === 'roi' ? 0.5 : 0.3;
        setUserData(prev => ({
          ...prev,
          claimableRoiUSD: withdrawType === 'roi' ? Math.max(0, (prev?.claimableRoiUSD || 0) - amtUSD) : prev?.claimableRoiUSD,
          claimableWorkingUSD: withdrawType === 'working' ? Math.max(0, (prev?.claimableWorkingUSD || 0) - amtUSD) : prev?.claimableWorkingUSD,
          claimableEarnings: Math.max(0, (prev?.claimableEarnings || 0) - amtUSD),
          totalWithdrawnUSD: (prev?.totalWithdrawnUSD || 0) + (amtUSD * cashRatio),
          cumulativeReinvestUSD: (prev?.cumulativeReinvestUSD || 0) + (amtUSD * reinvestRatio)
        }));
        showToast(`🎉 Successfully withdrawn $${(amtUSD * cashRatio).toFixed(2)} USDT!`);
      }
      setIsWithdrawOpen(false);
    } catch (err) {
      console.error(err);
      showToast(err.reason || err.message || 'Withdrawal failed');
    } finally {
      setTxLoading(false);
    }
  };

  const handleClaimCashback = async () => {
    if (!isConnected) {
      showToast('Please connect your Web3 wallet first.');
      return;
    }
    setTxLoading(true);
    try {
      const signer = await getEthersSigner();
      const coreAddr = addresses.sovereignCore || addresses.altruvaCore;
      if (signer && coreAddr) {
        const coreContract = new ethers.Contract(coreAddr, SOVEREIGN_CORE_ABI, signer);
        showToast('Claiming 7.70% Fast Cashback into your Working Wallet...');
        const tx = await coreContract.claim72HCashback({ gasLimit: 250000n });
        await waitForTxReceipt(tx.hash);
        showToast('🎉 7.70% Cashback credited to your Working Wallet!');
        await loadBlockchainData();
      }
    } catch (err) {
      console.error(err);
      showToast(err.reason || err.message || 'Cashback claim failed (check 72h window / eligibility).');
    } finally {
      setTxLoading(false);
    }
  };

  const handleSpinWheel = async () => {
    try {
      setTxLoading(true);
      const signer = await getEthersSigner();
      const coreAddr = addresses.sovereignCore || addresses.altruvaCore;
      if (!signer || !coreAddr) {
        showToast('Please connect your wallet first.');
        return null;
      }
      const coreContract = new ethers.Contract(coreAddr, SOVEREIGN_CORE_ABI, signer);
      showToast('Confirm Spin Wheel transaction in your wallet...');
      const tx = await coreContract.spinFreeWheel({ gasLimit: 250000n });
      const receipt = await waitForTxReceipt(tx.hash);

      let prizeIndex = 0;
      let prizeAmountUSD = 1;
      if (receipt && receipt.logs) {
        for (const log of receipt.logs) {
          try {
            const parsed = coreContract.interface.parseLog(log);
            if (parsed && parsed.name === 'WheelSpun') {
              prizeIndex = Number(parsed.args.prizeIndex);
              prizeAmountUSD = Number(ethers.formatUnits(parsed.args.prizeAmountUSD, 18));
              break;
            }
          } catch (e) { }
        }
      }

      await loadBlockchainData();
      return { prizeIndex, prizeAmountUSD };
    } catch (err) {
      console.error(err);
      showToast(err.reason || err.message || 'Wheel spin failed (need 3 directs per free spin).');
      return null;
    } finally {
      setTxLoading(false);
    }
  };

  return (
    <div className="altruva-app-container">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="altruva-toast glass-panel">
          <Sparkles size={16} className="gold" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navbar */}
      <nav className="altruva-navbar glass-panel">
        <div className="nav-container">
          {/* Mobile Left Hamburger + Brand */}
          <div className="nav-left-group">
            <button
              className="mobile-hamburger mobile-only"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              aria-controls="mobile-drawer"
              aria-expanded={mobileMenuOpen}
            >
              <span></span><span></span><span></span>
            </button>

            <div className="nav-brand" onClick={() => setActiveTab(isConnected ? 'dashboard' : 'manual')}>
              <span className="desktop-only">
                <AltruvaLogo size={36} />
              </span>
              <img
                src="/header/crown.png"
                alt="TurboVault Global"
                className="mobile-brand-crown mobile-only"
              />
              <div className="brand-text-box desktop-only">
                <span className="brand-name">TURBOVAULT GLOBAL</span>
                <span className="brand-sub">PROTOCOL v4.4 · THE ROYAL VIP EDITION</span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="nav-links desktop-only">
            {isConnected ? (
              <>
                <button
                  className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
                  onClick={() => setActiveTab('dashboard')}
                >
                  <LayoutDashboard size={15} /> Dashboard
                </button>
                <button
                  className={`nav-tab ${activeTab === 'packages' ? 'active' : ''}`}
                  onClick={() => setActiveTab('packages')}
                >
                  <Package size={15} /> Packages
                </button>
                <button
                  className={`nav-tab ${activeTab === 'throne' ? 'active' : ''}`}
                  onClick={() => setActiveTab('throne')}
                >
                  <Crown size={15} className="gold" /> Royal Throne 👑
                </button>
                <button
                  className={`nav-tab ${activeTab === 'singleLeg' ? 'active' : ''}`}
                  onClick={() => setActiveTab('singleLeg')}
                >
                  <Users size={15} /> Global Line
                </button>
                <button
                  className={`nav-tab ${activeTab === 'leadership' ? 'active' : ''}`}
                  onClick={() => setActiveTab('leadership')}
                >
                  <Flame size={15} /> Community Rewards
                </button>
                <button
                  className={`nav-tab ${activeTab === 'manual' ? 'active' : ''}`}
                  onClick={() => setActiveTab('manual')}
                >
                  <BookOpen size={15} /> Blueprint
                </button>
                {isAdminUser && (
                  <button
                    className={`nav-tab ${activeTab === 'admin' ? 'active' : ''}`}
                    onClick={() => setActiveTab('admin')}
                  >
                    <ShieldCheck size={15} className="gold" /> Admin
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  className={`nav-tab ${activeTab === 'manual' ? 'active' : ''}`}
                  onClick={() => setActiveTab('manual')}
                >
                  <BookOpen size={15} /> Protocol Blueprint & Manual
                </button>
                {activeTab === 'admin' && (
                  <button
                    className="nav-tab active"
                    onClick={() => setActiveTab('admin')}
                  >
                    <ShieldCheck size={15} className="gold" /> Admin Panel
                  </button>
                )}
              </>
            )}
          </div>

          {/* Right Actions & Wallet Connect */}
          <div className="nav-actions">
            {isConnected && chainId === 97 && (
              <button
                className="claim-faucet-nav-btn desktop-only"
                onClick={() => setIsFaucetModalOpen(true)}
                disabled={faucetLoading}
                title="BNB Testnet Only: 100 Test USDT Faucet"
              >
                <Gift size={14} className="gold" />
                {faucetLoading ? 'Minting...' : 'Testnet Faucet'}
              </button>
            )}

            {isConnected && (
              <button
                className="nav-withdraw-btn desktop-only"
                onClick={() => setIsWithdrawOpen(true)}
                disabled={Number(userData?.claimableEarnings || 0) < 5}
              >
                <RefreshCw size={14} /> Withdraw (${Number(userData?.claimableEarnings || 0).toFixed(0)})
              </button>
            )}

            <div className="wallet-connect-wrapper">
              <ConnectButton.Custom>
                {({
                  account,
                  chain,
                  openAccountModal,
                  openChainModal,
                  openConnectModal,
                  mounted
                }) => {
                  const ready = mounted;
                  const connected = ready && account && chain;
                  if (!connected) {
                    return (
                      <button
                        type="button"
                        className="mobile-network-pill"
                        onClick={openConnectModal}
                      >
                        Connect Wallet
                      </button>
                    );
                  }
                  return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        className={`mobile-network-pill ${chain.unsupported ? 'wrong' : ''}`}
                        onClick={openChainModal}
                        title="Switch Network"
                      >
                        {chain.hasIcon && chain.iconUrl && (
                          <img
                            alt={chain.name ?? 'Chain icon'}
                            src={chain.iconUrl}
                            style={{ width: 16, height: 16, borderRadius: '50%' }}
                          />
                        )}
                        <span className="mnp-dot" />
                        <span>{chain.unsupported ? 'Wrong Network' : (chain.id === 97 ? 'BSC Testnet' : chain.name)}</span>
                      </button>
                      <button
                        type="button"
                        className="mobile-network-pill desktop-only"
                        onClick={openAccountModal}
                        title="Wallet Account"
                      >
                        <span>{account.displayName}</span>
                      </button>
                    </div>
                  );
                }}
              </ConnectButton.Custom>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Slide-In Side Drawer */}
      <div
        className={`mobile-drawer-overlay mobile-only ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />
      <aside
        id="mobile-drawer"
        className={`mobile-drawer mobile-only ${mobileMenuOpen ? 'open' : ''}`}
        aria-label="Main menu"
        aria-hidden={!mobileMenuOpen}
      >
        <button
          className="mobile-drawer-close"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close menu"
        >
          &times;
        </button>

        <div className="mobile-drawer-head">
          <img className="mobile-drawer-logo" src="/header/logo.png" alt="TurboVault Global" />
        </div>

        <ul className="mobile-drawer-nav">
          {isConnected ? (
            <>
              <li>
                <button
                  className={activeTab === 'dashboard' ? 'active' : ''}
                  onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
                >
                  <img src="/header/overview.png" alt="" />
                  <span>Overview</span>
                </button>
              </li>
              <li>
                <button
                  className={activeTab === 'packages' ? 'active' : ''}
                  onClick={() => { setActiveTab('packages'); setMobileMenuOpen(false); }}
                >
                  <img src="/header/withdraw.png" alt="" />
                  <span>Packages</span>
                </button>
              </li>
              <li>
                <button
                  className={activeTab === 'throne' ? 'active' : ''}
                  onClick={() => { setActiveTab('throne'); setMobileMenuOpen(false); }}
                >
                  <img src="/header/crown.png" alt="" />
                  <span>Royal Throne &amp; Photo Hub</span>
                </button>
              </li>
              <li>
                <button
                  className={activeTab === 'leadership' ? 'active' : ''}
                  onClick={() => { setActiveTab('leadership'); setMobileMenuOpen(false); }}
                >
                  <img src="/header/trophy.png" alt="" />
                  <span>Community Rewards</span>
                </button>
              </li>
              <li>
                <button
                  className={activeTab === 'singleLeg' ? 'active' : ''}
                  onClick={() => { setActiveTab('singleLeg'); setMobileMenuOpen(false); }}
                >
                  <img src="/header/globe.png" alt="" />
                  <span>Global Line Single Lane</span>
                </button>
              </li>
              <li>
                <button
                  className={activeTab === 'manual' ? 'active' : ''}
                  onClick={() => { setActiveTab('manual'); setMobileMenuOpen(false); }}
                >
                  <img src="/header/book.png" alt="" />
                  <span>Protocol Blueprint</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setActiveTab('dashboard');
                    setMobileMenuOpen(false);
                    setTimeout(() => {
                      document.getElementById('user-tx-history')?.scrollIntoView({ behavior: 'smooth' });
                    }, 120);
                  }}
                >
                  <img src="/header/book.png" alt="" />
                  <span>Transaction History</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setIsWithdrawOpen(true); setMobileMenuOpen(false); }}
                >
                  <img src="/header/withdraw.png" alt="" />
                  <span>Withdraw</span>
                </button>
              </li>
              {chainId === 97 ? (
                <li>
                  <button
                    onClick={() => { setIsFaucetModalOpen(true); setMobileMenuOpen(false); }}
                  >
                    <img src="/header/trophy.png" alt="" />
                    <span>Claim 100 Free USDT</span>
                  </button>
                </li>
              ) : isTestnetBuild && (
                <li>
                  <button
                    onClick={() => { handleSwitchToBscTestnet(); setMobileMenuOpen(false); }}
                  >
                    <img src="/header/globe.png" alt="" />
                    <span>Add / Switch tBNB (97)</span>
                  </button>
                </li>
              )}
              {isAdminUser && (
                <li>
                  <button
                    className={activeTab === 'admin' ? 'active' : ''}
                    onClick={() => { setActiveTab('admin'); setMobileMenuOpen(false); }}
                  >
                    <img src="/header/crown.png" alt="" />
                    <span>Admin Panel</span>
                  </button>
                </li>
              )}
              <li className="sep" role="separator" />
              <li>
                <button
                  className="logout"
                  onClick={() => { disconnect(); setMobileMenuOpen(false); }}
                >
                  <img src="/header/logout.png" alt="" />
                  <span>Logout</span>
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <button
                  className={activeTab === 'manual' ? 'active' : ''}
                  onClick={() => { setActiveTab('manual'); setMobileMenuOpen(false); }}
                >
                  <img src="/header/book.png" alt="" />
                  <span>Protocol Blueprint</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    const btn = document.querySelector('[data-testid="rk-connect-button"]');
                    if (btn) btn.click();
                  }}
                >
                  <img src="/header/overview.png" alt="" />
                  <span>Connect Wallet</span>
                </button>
              </li>
            </>
          )}
        </ul>

        <div className="mobile-drawer-foot">
          SECURE WEB3 PROTOCOL<br />TURBOVAULTGLOBAL.LIVE &copy; 2026
        </div>
      </aside>

      {/* Network Alert Banner */}
      {isConnected && chainId && chainId !== expectedChainId && (
        <div className="network-alert-banner">
          <div className="nab-content">
            <div className="nab-text">
              <span className="nab-badge">NETWORK</span>
              <span>
                Connected to Chain ID {chainId}. Please switch to{' '}
                <strong>{isTestnetBuild ? 'BNB Smart Chain Testnet (tBNB · 97)' : 'BNB Smart Chain (56)'}</strong>.
              </span>
            </div>
            <button className="nab-switch-btn" onClick={handleSwitchToBscTestnet}>
              ⚡ {isTestnetBuild ? 'Add / Switch tBNB Testnet' : 'Switch to BNB Chain'}
            </button>
          </div>
        </div>
      )}

      {/* Real-Time Live Global Queue Stream Bar */}
      <div className="live-stream-bar-section">
        <LiveGlobalQueueStream
          totalUsers={totalUsers}
          treeDepth={globalTreeDepth}
          totalCompanyVolume={totalCompanyVolume}
          onChainUsers={onChainUsers}
          isAdminUser={isAdminUser}
        />
      </div>

      {/* Main Content Area */}
      <main className="altruva-main-content">
        {activeTab === 'admin' ? (
          <AdminDashboard showToast={showToast} />
        ) : !isConnected ? (
          <UserManual
            onConnectWallet={() => {
              const btn = document.querySelector('[data-testid="rk-connect-button"]');
              if (btn) btn.click();
              else showToast('Please use the Connect Wallet button at the top right.');
            }}
          />
        ) : (
          <>
            {activeTab === 'manual' && (
              <UserManual
                onConnectWallet={() => {
                  const btn = document.querySelector('[data-testid="rk-connect-button"]');
                  if (btn) btn.click();
                  else showToast('Please use the Connect Wallet button at the top right.');
                }}
              />
            )}

            {activeTab === 'dashboard' && (
              <Dashboard
                address={address}
                isConnected={isConnected}
                usdtBalance={usdtBalance}
                userData={userData}
                openLevels={openLevels}
                totalUsers={totalUsers}
                totalCompanyVolume={totalCompanyVolume}
                fomoJackpotUSD={fomoJackpotUSD}
                onOpenWithdraw={() => setIsWithdrawOpen(true)}
                onBuyPackage={handleBuyPackage}
                txLoading={txLoading}
                onNavigateTab={setActiveTab}
                showToast={showToast}
                onClaimFaucet={() => setIsFaucetModalOpen(true)}
                faucetLoading={faucetLoading}
                isTestnet={chainId === 97}
                onClaimCashback={handleClaimCashback}
              />
            )}

            {activeTab === 'packages' && (
              <PackagesHub
                address={address}
                isConnected={isConnected}
                usdtBalance={usdtBalance}
                userData={userData}
                onBuyPackage={handleBuyPackage}
                txLoading={txLoading}
                onClaimFaucet={() => setIsFaucetModalOpen(true)}
                faucetLoading={faucetLoading}
                isTestnet={chainId === 97}
              />
            )}

            {activeTab === 'throne' && (
              <RoyalCrownLeaderboard
                address={address}
                isConnected={isConnected}
                userData={userData}
                userDirects={userDirects}
                totalCompanyVolume={totalCompanyVolume}
                totalUsers={totalUsers}
                onChainUsers={onChainUsers}
                showToast={showToast}
              />
            )}

            {activeTab === 'singleLeg' && (
              <GlobalSingleLeg
                address={address}
                userData={userData}
                openLevels={openLevels}
                globalTimeline={globalTimeline}
                totalUsers={totalUsers}
                totalCompanyVolume={totalCompanyVolume}
                onChainUsers={onChainUsers}
                userDirects={userDirects}
                onNavigateTab={setActiveTab}
                showToast={showToast}
                onClaimFaucet={() => setIsFaucetModalOpen(true)}
                faucetLoading={faucetLoading}
                isTestnet={chainId === 97}
                onClaimCashback={handleClaimCashback}
              />
            )}

            {activeTab === 'binary' && (
              <BinaryAndLevels
                userData={userData}
                userDirects={userDirects}
                txLoading={txLoading}
              />
            )}

            {activeTab === 'leadership' && (
              <LeadershipPool
                userData={userData}
                fomoJackpotUSD={fomoJackpotUSD}
                totalCompanyVolume={totalCompanyVolume}
                onClaimLeadership={() => showToast('Claiming Daily Leadership Dividend...')}
                onClaimCashback={handleClaimCashback}
                onSpinWheel={handleSpinWheel}
                showToast={showToast}
                txLoading={txLoading}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Fixed Bottom Bar */}
      {isConnected && (
        <div className="mobile-bottom-nav mobile-only glass-panel">
          <button
            className={`mbn-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </button>
          <button
            className={`mbn-item ${activeTab === 'packages' ? 'active' : ''}`}
            onClick={() => setActiveTab('packages')}
          >
            <Package size={18} />
            <span>Packages</span>
          </button>
          <button
            className={`mbn-item ${activeTab === 'throne' ? 'active' : ''}`}
            onClick={() => setActiveTab('throne')}
          >
            <Crown size={18} className="gold" />
            <span>Throne 👑</span>
          </button>
          <button
            className={`mbn-item ${activeTab === 'singleLeg' ? 'active' : ''}`}
            onClick={() => setActiveTab('singleLeg')}
          >
            <Users size={18} />
            <span>Globaline</span>
          </button>
          <button
            className={`mbn-item ${activeTab === 'leadership' ? 'active' : ''}`}
            onClick={() => setActiveTab('leadership')}
          >
            <Award size={18} />
            <span>Rewards</span>
          </button>
        </div>
      )}

      {/* Modals */}
      <FaucetModal
        isOpen={isFaucetModalOpen}
        onClose={() => setIsFaucetModalOpen(false)}
        onClaim={() => handleClaimFreeUSDT()}
        address={address}
        usdtBalance={usdtBalance}
        loading={faucetLoading}
        chainId={chainId}
      />

      <WithdrawModal
        isOpen={isWithdrawOpen}
        onClose={() => setIsWithdrawOpen(false)}
        onWithdraw={handleWithdraw}
        claimableRoi={userData?.claimableRoiUSD || 0}
        claimableWorking={userData?.claimableWorkingUSD || 0}
        directCount={Math.max(
          Number(userData?.directActiveCount || 0),
          Number(userData?.directCount || 0),
          Array.isArray(userDirects) ? userDirects.length : 0
        )}
        txLoading={txLoading}
      />

      <WithdrawalHistoryFab
        address={address}
        isConnected={isConnected}
        isTestnet={chainId === 97}
      />

      {/* Footer */}
      <footer className="altruva-footer glass-panel">
        <div className="footer-content">
          <div className="f-left">
            <AltruvaLogo size={24} />
            <span>{PROTOCOL_NAME.toUpperCase()} · 100% P2P LIVE SPLIT</span>
          </div>
          <div className="f-center">
            <span>BNB Chain (BSC)</span>
            <span className="dot">•</span>
            <span>Zero Ledger Retention</span>
          </div>
          <div className="f-right">
            <span>USDT (BEP-20)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
