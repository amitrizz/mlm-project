const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

const USD = (n) => ethers.parseUnits(String(n), 18);

describe("OmniNexusCore Full End-to-End Distribution & Lifecycle", function () {
  let usdt, core, owner, adminWallet, user1, user2, user3, user4;

  beforeEach(async function () {
    [owner, adminWallet, user1, user2, user3, user4] = await ethers.getSigners();

    const MockUSDT = await ethers.getContractFactory("MockUSDT");
    usdt = await MockUSDT.deploy();
    await usdt.waitForDeployment();

    const OmniNexusCore = await ethers.getContractFactory("OmniNexusCore");
    core = await OmniNexusCore.deploy(await usdt.getAddress(), adminWallet.address);
    await core.waitForDeployment();

    for (const u of [user1, user2, user3, user4]) {
      await usdt.mint(u.address, USD(5000));
      await usdt.connect(u).approve(await core.getAddress(), USD(5000));
    }
  });

  it("verifies 0 dummy accounts, 10% admin cut, instant 13% direct to wallet, multi-package, ROI 40/60 reinvest, cashback, spin, and 10-day matrix release", async function () {
    // 1. Fresh chain has 0 dummy accounts
    expect(await core.getMonolineCount()).to.equal(0n);

    // 2. User1 registers directly (no referrer) with $100 -> index #1
    const adminBalBefore = await usdt.balanceOf(adminWallet.address);
    await core.connect(user1).registerAndActivate(ethers.ZeroAddress, USD(100));

    const u1AfterReg = await core.users(user1.address);
    expect(u1AfterReg.registered).to.equal(true);
    expect(u1AfterReg.globalIndex).to.equal(1n);
    expect(u1AfterReg.referrer).to.equal(ethers.ZeroAddress);
    expect(u1AfterReg.totalPackageUSD).to.equal(USD(100));

    // Pool 4 (10% of $77 = $7.70) & Pool 5 (5% of $77 = $3.85)
    expect(await core.cashbackPool()).to.equal(USD("7.7"));
    expect(await core.fomoJackpotPool()).to.equal(USD("3.85"));
    expect(await core.getPendingMatrixCount()).to.equal(1n);

    // Admin received 10% ($10) + 13% no-sponsor ($13) + Globaline breakage ($19.25) = $42.25
    const adminBalAfter1 = await usdt.balanceOf(adminWallet.address);
    expect(adminBalAfter1 - adminBalBefore).to.equal(USD("42.25"));

    // 3. User2 registers with User1 as referrer with $200 -> 13% ($26) goes INSTANTLY to User1's wallet!
    const u1BalBeforeRef = await usdt.balanceOf(user1.address);
    await core.connect(user2).registerAndActivate(user1.address, USD(200));
    const u1BalAfterRef = await usdt.balanceOf(user1.address);
    expect(u1BalAfterRef - u1BalBeforeRef).to.equal(USD(26));

    const u1AfterRef = await core.users(user1.address);
    expect(u1AfterRef.directActiveCount).to.equal(1n);
    expect(u1AfterRef.totalEarnedUSD).to.be.gte(USD(26));

    // 4. User1 buys an additional $25 package (multi-package support)
    await core.connect(user1).upgradePackage(USD(25));
    const u1AfterUpgrade = await core.users(user1.address);
    expect(u1AfterUpgrade.activePackageUSD).to.equal(USD(100)); // highest tier kept
    expect(u1AfterUpgrade.totalPackageUSD).to.equal(USD(125));  // $100 + $25 combined ROI base!
    expect(await core.totalSystemVolumeUSD()).to.equal(USD(325));

    // 5. Fast forward 5 days -> check pending ROI (~$6.25 on $125 at 1%/day)
    await time.increase(5 * 86400);
    const pendingRoi = await core.getPendingQuantumRoi(user1.address);
    expect(pendingRoi).to.be.gte(USD("6.2"));
    await core.connect(user1).claimQuantumRoi();

    // Withdraw $5 ROI -> 40% ($2) cash to wallet + 60% ($3) reinvest into Daily Growth ROI Pool (totalPackageUSD)
    const u1BalBeforeWithdraw = await usdt.balanceOf(user1.address);
    await core.connect(user1).withdrawRoi(USD(5));
    const u1BalAfterWithdraw = await usdt.balanceOf(user1.address);
    expect(u1BalAfterWithdraw - u1BalBeforeWithdraw).to.equal(USD(2));

    const u1AfterRoiWithdraw = await core.users(user1.address);
    expect(u1AfterRoiWithdraw.cumulativeReinvestUSD).to.equal(USD(3));
    expect(u1AfterRoiWithdraw.totalPackageUSD).to.equal(USD(128)); // $125 + $3 reinvest!

    // 6. User3 & User4 register under User1 (within 72h? we jumped 5 days, test direct count -> 3 directs!)
    await core.connect(user3).registerAndActivate(user1.address, USD(100));
    await core.connect(user4).registerAndActivate(user1.address, USD(100));
    const u1With3Directs = await core.users(user1.address);
    expect(u1With3Directs.directActiveCount).to.equal(3n);

    // 7. Free Spin Wheel (3 directs = 1 free spin)
    expect(await core.getFreeSpinsAvailable(user1.address)).to.equal(1n);
    await core.connect(user1).spinFreeWheel();
    expect(await core.getFreeSpinsAvailable(user1.address)).to.equal(0n);

    // 8. Working Withdrawal (70% cash / 30% reinvest into totalPackageUSD)
    const u1Working = (await core.users(user1.address)).claimableWorkingUSD;
    if (u1Working >= USD(5)) {
      const balBeforeW = await usdt.balanceOf(user1.address);
      await core.connect(user1).withdrawWorking(USD(5));
      const balAfterW = await usdt.balanceOf(user1.address);
      expect(balAfterW - balBeforeW).to.equal(USD("3.5"));
    }

    // 9. Fast forward 11 days -> release 10-day Velocity Matrix queue
    await time.increase(11 * 86400);
    await core.releaseAllReadyMatrix(20);
    const q0 = await core.pendingMatrixQueue(0);
    expect(q0.distributed).to.equal(true);
  });
});
