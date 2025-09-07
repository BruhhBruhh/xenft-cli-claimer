#!/usr/bin/env node

const { ethers } = require('ethers');
const readline = require('readline');
const fs = require('fs').promises;
const path = require('path');

// XENFT ABI (minimal required functions)
const XENFT_ABI = [
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function mintInfo(uint256 tokenId) view returns (uint256)",
  "function vmuCount(uint256 tokenId) view returns (uint256)",
  "function bulkClaimMintReward(uint256 tokenId, address to) payable"
];

// Network configurations
const NETWORKS = {
  optimism: {
    name: 'Optimism',
    chainId: 10,
    defaultRpc: 'https://optimism-rpc.publicnode.com',
    explorer: 'https://optimistic.etherscan.io',
    currency: 'ETH',
    contracts: {
      xenft: '0xAF18644083151cf57F914CCCc23c42A1892C218e'
    }
  },
  ethereum: {
    name: 'Ethereum',
    chainId: 1,
    defaultRpc: 'https://ethereum-rpc.publicnode.com',
    explorer: 'https://etherscan.io',
    currency: 'ETH',
    contracts: {
      xenft: '0x0a252663DBCc0b073063D6420a40319e438Cfa59'
    }
  },
  base: {
    name: 'Base',
    chainId: 8453,
    defaultRpc: 'https://base-rpc.publicnode.com',
    explorer: 'https://basescan.org',
    currency: 'ETH',
    contracts: {
      xenft: '0x379002701BF6f2862e3dFdd1f96d3C5E1BF450B6'
    }
  }
};

class XENFTClaimer {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    this.wallet = null;
    this.provider = null;
    this.network = null;
    this.contract = null;
    this.configPath = path.join(process.cwd(), '.xenft-config.json');
  }

  // Utility functions
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  log(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : type === 'warn' ? '⚠️' : 'ℹ️';
    console.log(`[${timestamp}] ${prefix} ${message}`);
  }

  question(prompt) {
    return new Promise(resolve => {
      this.rl.question(prompt, resolve);
    });
  }

  // Load/save configuration
  async loadConfig() {
    try {
      const config = await fs.readFile(this.configPath, 'utf8');
      return JSON.parse(config);
    } catch (error) {
      return {};
    }
  }

  async saveConfig(config) {
    try {
      await fs.writeFile(this.configPath, JSON.stringify(config, null, 2));
    } catch (error) {
      this.log(`Failed to save config: ${error.message}`, 'error');
    }
  }

  // Network selection
  async selectNetwork() {
    console.log('\n🌐 Available Networks:');
    const networkKeys = Object.keys(NETWORKS);
    networkKeys.forEach((key, index) => {
      console.log(`${index + 1}. ${NETWORKS[key].name} (${NETWORKS[key].currency})`);
    });

    const choice = await this.question('\nSelect network (1-3): ');
    const networkIndex = parseInt(choice) - 1;

    if (networkIndex >= 0 && networkIndex < networkKeys.length) {
      const networkKey = networkKeys[networkIndex];
      this.network = NETWORKS[networkKey];
      this.provider = new ethers.JsonRpcProvider(this.network.defaultRpc);
      this.log(`Selected: ${this.network.name}`, 'success');
      return true;
    } else {
      this.log('Invalid selection', 'error');
      return false;
    }
  }

  // Wallet setup
  async setupWallet() {
    const config = await this.loadConfig();
    
    if (config.privateKey) {
      const useExisting = await this.question('\n🔐 Use existing wallet? (y/n): ');
      if (useExisting.toLowerCase() === 'y') {
        try {
          this.wallet = new ethers.Wallet(config.privateKey, this.provider);
          this.log(`Wallet loaded: ${this.wallet.address}`, 'success');
          return true;
        } catch (error) {
          this.log('Failed to load existing wallet', 'error');
        }
      }
    }

    const privateKey = await this.question('Enter private key (without 0x): ');
    const cleanKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;

    try {
      this.wallet = new ethers.Wallet(cleanKey, this.provider);
      this.log(`Wallet created: ${this.wallet.address}`, 'success');

      const save = await this.question('Save wallet for future use? (y/n): ');
      if (save.toLowerCase() === 'y') {
        await this.saveConfig({ privateKey: cleanKey });
        this.log('Wallet saved', 'success');
      }

      return true;
    } catch (error) {
      this.log('Invalid private key', 'error');
      return false;
    }
  }

  // Initialize contract
  initContract() {
    this.contract = new ethers.Contract(
      this.network.contracts.xenft,
      XENFT_ABI,
      this.wallet
    );
  }

  // Decode mint info (from your original code)
  decodeMintInfo(infoBigInt) {
    let remaining = infoBigInt;

    const redeemed = (remaining & 0xFFn) === 1n;
    remaining = remaining >> 8n;

    const classIdx = Number(remaining & 0xFFn);
    remaining = remaining >> 8n;

    const eaa = Number(remaining & 0xFFFFn);
    remaining = remaining >> 16n;

    const amp = Number(remaining & 0xFFFFn);
    remaining = remaining >> 16n;

    const rank = remaining & ((1n << 128n) - 1n);
    remaining = remaining >> 128n;

    const maturityTs = Number(remaining & ((1n << 64n) - 1n));
    remaining = remaining >> 64n;

    const term = Number(remaining & 0xFFFFn);

    const now = Math.floor(Date.now() / 1000);
    const oneYearFromNow = now + (365 * 24 * 3600);
    const tenYearsAgo = now - (10 * 365 * 24 * 3600);

    if (maturityTs < tenYearsAgo || maturityTs > oneYearFromNow) {
      const term2 = Number(infoBigInt & ((1n << 16n) - 1n));
      const maturityTs2 = Number((infoBigInt >> 16n) & ((1n << 64n) - 1n));
      const redeemed2 = ((infoBigInt >> 248n) & 1n) === 1n;

      if (maturityTs2 >= tenYearsAgo && maturityTs2 <= oneYearFromNow) {
        return { term: term2, maturityTs: maturityTs2, redeemed: redeemed2 };
      }
    }

    return { term, maturityTs, redeemed };
  }

  // Verify token is claimable
  async verifyTokenClaimable(tokenId, currentTimestamp) {
    try {
      const owner = await this.contract.ownerOf(tokenId);
      if (owner.toLowerCase() !== this.wallet.address.toLowerCase()) {
        return { valid: false, reason: `Not owned by wallet` };
      }

      const info = await this.contract.mintInfo(tokenId);
      const decoded = this.decodeMintInfo(BigInt(info));

      if (decoded.redeemed) {
        return { valid: false, reason: 'Already redeemed' };
      }

      if (decoded.maturityTs > currentTimestamp) {
        const daysLeft = Math.ceil((decoded.maturityTs - currentTimestamp) / 86400);
        return { valid: false, reason: `Not mature (${daysLeft} days left)` };
      }

      const vmuCount = Number(await this.contract.vmuCount(tokenId));
      return {
        valid: true,
        data: { tokenId, vmuCount, ...decoded }
      };

    } catch (error) {
      if (error.message.includes('nonexistent token')) {
        return { valid: false, reason: 'Token does not exist' };
      }
      return { valid: false, reason: `Error: ${error.message}` };
    }
  }

  // Scan for claimable tokens
  async scanTokens(startTokenId, endTokenId) {
    this.log(`Scanning tokens ${startTokenId} to ${endTokenId}...`);
    
    const block = await this.provider.getBlock('latest');
    const now = block.timestamp;
    const claimableTokens = [];
    let totalVMUs = 0;
    let ownedCount = 0;

    const totalTokens = endTokenId - startTokenId + 1;
    const batchSize = 10;

    for (let i = startTokenId; i <= endTokenId; i += batchSize) {
      const batchEnd = Math.min(i + batchSize - 1, endTokenId);
      
      this.log(`Processing batch: ${i} to ${batchEnd} (${Math.floor(((i - startTokenId) / totalTokens) * 100)}%)`);

      const promises = [];
      for (let tokenId = i; tokenId <= batchEnd; tokenId++) {
        promises.push(this.verifyTokenClaimable(tokenId, now));
      }

      const results = await Promise.all(promises);
      
      for (let j = 0; j < results.length; j++) {
        const tokenId = i + j;
        const verification = results[j];

        if (verification.valid) {
          claimableTokens.push(verification.data);
          totalVMUs += verification.data.vmuCount;
          ownedCount++;
          this.log(`Token ${tokenId}: Claimable (${verification.data.vmuCount} VMUs)`, 'success');
        } else if (!verification.reason.includes('Not owned') && !verification.reason.includes('does not exist')) {
          ownedCount++;
          this.log(`Token ${tokenId}: ${verification.reason}`, 'warn');
        }
      }

      if (batchEnd < endTokenId) {
        await this.delay(100); // Small delay between batches
      }
    }

    this.log(`\n📊 Scan Results:`, 'info');
    this.log(`- Tokens owned: ${ownedCount}`);
    this.log(`- Claimable tokens: ${claimableTokens.length}`);
    this.log(`- Total VMUs: ${totalVMUs.toLocaleString()}`);

    return { claimableTokens, totalVMUs };
  }

  // Estimate gas costs
  async estimateGasCosts(claimableTokens, gasPriceGwei) {
    this.log('Estimating gas costs...');
    
    const gasPrice = ethers.parseUnits(gasPriceGwei.toString(), 'gwei');
    let totalGasEstimate = 0n;

    for (const token of claimableTokens) {
      try {
        const gasEstimate = await this.contract.bulkClaimMintReward.estimateGas(
          token.tokenId,
          this.wallet.address
        );
        totalGasEstimate += gasEstimate;
      } catch (error) {
        this.log(`Gas estimation failed for token ${token.tokenId}`, 'error');
        return null;
      }
    }

    // Add 10% buffer
    const totalGasWithBuffer = totalGasEstimate + (totalGasEstimate * 10n) / 100n;
    const totalCost = totalGasWithBuffer * gasPrice;
    const balance = await this.provider.getBalance(this.wallet.address);

    this.log(`\n💰 Cost Estimation:`);
    this.log(`- Total gas: ${totalGasEstimate.toString()}`);
    this.log(`- With 10% buffer: ${totalGasWithBuffer.toString()}`);
    this.log(`- Total cost: ${ethers.formatEther(totalCost)} ${this.network.currency}`);
    this.log(`- Wallet balance: ${ethers.formatEther(balance)} ${this.network.currency}`);
    this.log(`- Sufficient funds: ${balance >= totalCost ? 'Yes' : 'No'}`);

    return {
      totalCost,
      balance,
      sufficient: balance >= totalCost,
      gasPrice
    };
  }

  // Execute claims
  async executeClaims(claimableTokens, gasPrice, claimToAddress) {
    this.log(`\n🚀 Starting claims for ${claimableTokens.length} tokens...`);
    
    let successCount = 0;
    let failCount = 0;
    const claimedVMUs = [];

    for (const [index, token] of claimableTokens.entries()) {
      this.log(`\nClaiming token ${token.tokenId} (${index + 1}/${claimableTokens.length})...`);
      
      try {
        const tx = await this.contract.bulkClaimMintReward(
          token.tokenId,
          claimToAddress,
          { gasPrice }
        );

        this.log(`Transaction sent: ${tx.hash}`);
        this.log('Waiting for confirmation...');

        const receipt = await tx.wait();

        if (receipt.status === 1) {
          successCount++;
          claimedVMUs.push(token.vmuCount);
          this.log(`Token ${token.tokenId} claimed successfully! (${token.vmuCount} VMUs)`, 'success');
          this.log(`Block: ${receipt.blockNumber} | Gas used: ${receipt.gasUsed.toString()}`);
        } else {
          failCount++;
          this.log(`Transaction failed for token ${token.tokenId}`, 'error');
        }

      } catch (error) {
        failCount++;
        this.log(`Failed to claim token ${token.tokenId}: ${error.message}`, 'error');
      }

      // Small delay between transactions
      if (index < claimableTokens.length - 1) {
        await this.delay(2000);
      }
    }

    const totalClaimedVMUs = claimedVMUs.reduce((sum, vmus) => sum + vmus, 0);
    
    this.log(`\n🎉 Claiming Complete!`, 'success');
    this.log(`- Successful: ${successCount}`);
    this.log(`- Failed: ${failCount}`);
    this.log(`- Total VMUs claimed: ${totalClaimedVMUs.toLocaleString()}`);

    return { successCount, failCount, totalClaimedVMUs };
  }

  // Main execution flow
  async run() {
    console.log('\n🔥 XENFT CLI Claimer');
    console.log('====================\n');

    try {
      // Step 1: Select network
      if (!(await this.selectNetwork())) {
        return;
      }

      // Step 2: Setup wallet
      if (!(await this.setupWallet())) {
        return;
      }

      // Initialize contract
      this.initContract();

      // Step 3: Get token range
      const startTokenId = parseInt(await this.question('\n📋 Enter start token ID: '));
      const endTokenId = parseInt(await this.question('Enter end token ID: '));

      if (isNaN(startTokenId) || isNaN(endTokenId) || startTokenId > endTokenId || startTokenId < 0) {
        this.log('Invalid token ID range', 'error');
        return;
      }

      // Step 4: Scan for claimable tokens
      const { claimableTokens, totalVMUs } = await this.scanTokens(startTokenId, endTokenId);

      if (claimableTokens.length === 0) {
        this.log('No claimable tokens found!', 'warn');
        return;
      }

      // Step 5: Get gas price
      const gasPriceGwei = parseFloat(await this.question('\n⛽ Enter gas price (gwei): '));
      if (isNaN(gasPriceGwei) || gasPriceGwei <= 0) {
        this.log('Invalid gas price', 'error');
        return;
      }

      // Step 6: Get claim address
      const useCurrentAddress = await this.question(`\n📮 Send XEN to current wallet (${this.wallet.address})? (y/n): `);
      let claimToAddress;

      if (useCurrentAddress.toLowerCase() === 'y') {
        claimToAddress = this.wallet.address;
      } else {
        claimToAddress = await this.question('Enter destination address: ');
        if (!ethers.isAddress(claimToAddress)) {
          this.log('Invalid address', 'error');
          return;
        }
      }

      // Step 7: Estimate costs
      const costEstimation = await this.estimateGasCosts(claimableTokens, gasPriceGwei);
      if (!costEstimation) {
        this.log('Gas estimation failed', 'error');
        return;
      }

      if (!costEstimation.sufficient) {
        this.log('Insufficient funds for transaction!', 'error');
        return;
      }

      // Step 8: Final confirmation
      console.log(`\n📋 Summary:`);
      console.log(`- Network: ${this.network.name}`);
      console.log(`- Tokens to claim: ${claimableTokens.length}`);
      console.log(`- Total VMUs: ${totalVMUs.toLocaleString()}`);
      console.log(`- Total cost: ${ethers.formatEther(costEstimation.totalCost)} ${this.network.currency}`);
      console.log(`- Claim to: ${claimToAddress}`);

      const confirm = await this.question('\n✅ Proceed with claiming? (y/n): ');
      if (confirm.toLowerCase() !== 'y') {
        this.log('Operation cancelled', 'warn');
        return;
      }

      // Step 9: Execute claims
      await this.executeClaims(claimableTokens, costEstimation.gasPrice, claimToAddress);

    } catch (error) {
      this.log(`Fatal error: ${error.message}`, 'error');
      console.error(error);
    } finally {
      this.rl.close();
    }
  }
}

// Run the CLI
if (require.main === module) {
  const claimer = new XENFTClaimer();
  claimer.run().catch(console.error);
}

module.exports = XENFTClaimer;
