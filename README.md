# XENFT CLI Claimer 🔥

A powerful command-line tool for automatically claiming matured XENFTs across Ethereum, Optimism, and Base networks. Scan your token ranges, estimate costs, and claim all matured tokens with a single command.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-green.svg)
![Network](https://img.shields.io/badge/networks-ETH%20%7C%20OP%20%7C%20BASE-orange.svg)

## ✨ Features

- 🌐 **Multi-Network Support** - Works with Ethereum, Optimism, and Base
- 🔍 **Smart Scanning** - Efficiently scans token ranges in batches
- 💰 **Gas Estimation** - Calculates total costs before claiming
- 🔐 **Secure Wallet Management** - Optional private key storage
- 📊 **Real-time Progress** - Live transaction logs and status updates
- 🎯 **Flexible Destinations** - Send XEN to any address
- ⚡ **Batch Processing** - Handles large token ranges efficiently
- 🛡️ **Error Recovery** - Graceful handling of network issues

## 🚀 Quick Start

### Prerequisites

- Node.js 16.0.0 or higher
- Private key for wallet containing XENFTs
- Sufficient ETH for gas fees

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/xenft-cli-claimer.git
cd xenft-cli-claimer
```

2. **Install dependencies**
```bash
npm install
```

3. **Make executable (optional)**
```bash
chmod +x xenft-claimer.js
```

### Usage

Run the interactive CLI:

```bash
node xenft-claimer.js
```

Or if you made it executable:
```bash
./xenft-claimer.js
```

For global installation:
```bash
npm install -g .
xenft-claim
```

## 📋 Step-by-Step Workflow

### 1. Network Selection
Choose your target network:
- **Ethereum** - Main network with highest gas costs
- **Optimism** - Layer 2 with lower fees
- **Base** - Coinbase's Layer 2 solution

### 2. Wallet Setup
- Enter your private key (without 0x prefix)
- Option to save encrypted for future use
- Displays your wallet address for verification

### 3. Token Range Configuration
- **Start Token ID**: First token to scan (e.g., 826188)
- **End Token ID**: Last token to scan (e.g., 826295)
- Range validation and ownership checking

### 4. Automated Scanning
The tool will:
- Check ownership of each token in range
- Verify maturity status
- Calculate total VMUs available
- Show detailed scan results

### 5. Gas Price Setting
- Enter gas price in gwei (e.g., 0.01 for low priority)
- Higher gas = faster confirmation
- Tool estimates total transaction costs

### 6. Destination Address
- **Current wallet**: Send XEN to the same wallet
- **Custom address**: Specify any valid Ethereum address
- Address validation included

### 7. Cost Estimation & Confirmation
Review before claiming:
- Total tokens to claim
- Total VMUs available
- Estimated gas costs
- Current wallet balance
- Funds sufficiency check

### 8. Automated Claiming
- Claims each matured token sequentially
- Real-time transaction monitoring
- Success/failure tracking
- VMU totals calculated

## 🌐 Supported Networks

| Network | Chain ID | Contract Address | Explorer |
|---------|----------|------------------|----------|
| Ethereum | 1 | `0x0a252663DBCc0b073063D6420a40319e438Cfa59` | [etherscan.io](https://etherscan.io) |
| Optimism | 10 | `0xAF18644083151cf57F914CCCc23c42A1892C218e` | [optimistic.etherscan.io](https://optimistic.etherscan.io) |
| Base | 8453 | `0x379002701BF6f2862e3dFdd1f96d3C5E1BF450B6` | [basescan.org](https://basescan.org) |

## 📊 Sample Output

```bash
🔥 XENFT CLI Claimer
====================

🌐 Available Networks:
1. Ethereum (ETH)
2. Optimism (ETH)
3. Base (ETH)

Select network (1-3): 2
✅ Selected: Optimism

🔐 Use existing wallet? (y/n): n
Enter private key: your_private_key_here
✅ Wallet created: 0x1234...5678
Save wallet for future use? (y/n): y
✅ Wallet saved

📋 Enter start token ID: 826188
Enter end token ID: 826295

ℹ️ Scanning tokens 826188 to 826295...
ℹ️ Processing batch: 826188 to 826197 (0%)
✅ Token 826190: Claimable (1250 VMUs)
✅ Token 826195: Claimable (890 VMUs)
⚠️ Token 826200: Not mature (2 days left)

📊 Scan Results:
- Tokens owned: 15
- Claimable tokens: 2
- Total VMUs: 2,140

⛽ Enter gas price (gwei): 0.015

📮 Send XEN to current wallet (0x1234...5678)? (y/n): y

ℹ️ Estimating gas costs...

💰 Cost Estimation:
- Total gas: 84000
- With 10% buffer: 92400
- Total cost: 0.001386 ETH
- Wallet balance: 0.025 ETH
- Sufficient funds: Yes

📋 Summary:
- Network: Optimism
- Tokens to claim: 2
- Total VMUs: 2,140
- Total cost: 0.001386 ETH
- Claim to: 0x1234...5678

✅ Proceed with claiming? (y/n): y

🚀 Starting claims for 2 tokens...

Claiming token 826190 (1/2)...
ℹ️ Transaction sent: 0xabc123...def456
ℹ️ Waiting for confirmation...
✅ Token 826190 claimed successfully! (1250 VMUs)
ℹ️ Block: 123456789 | Gas used: 42000

Claiming token 826195 (2/2)...
ℹ️ Transaction sent: 0x789xyz...123abc
ℹ️ Waiting for confirmation...
✅ Token 826195 claimed successfully! (890 VMUs)
ℹ️ Block: 123456790 | Gas used: 42000

🎉 Claiming Complete!
- Successful: 2
- Failed: 0
- Total VMUs claimed: 2,140
```

## 🔧 Configuration

The tool creates a `.xenft-config.json` file to store:
- Encrypted private key (optional)
- Network preferences
- Gas price defaults

### Configuration File Location
```
./xenft-cli-claimer/.xenft-config.json
```

### Manual Configuration
```json
{
  "privateKey": "0x1234567890abcdef...",
  "defaultNetwork": "optimism",
  "defaultGasPrice": "0.01"
}
```

## 🛡️ Security Best Practices

### Private Key Safety
- Never share your private key
- Use a dedicated wallet for automation
- Consider hardware wallet integration for large amounts
- The tool stores keys locally - never transmitted

### Gas Management
- Start with lower gas prices for testing
- Monitor network congestion
- Keep extra ETH for failed transaction recovery

### Network Selection
- **Ethereum**: Highest security, highest costs
- **Optimism**: Lower costs, good security
- **Base**: Lowest costs, newer network

## 🐛 Troubleshooting

### Common Issues

**"Invalid private key"**
- Ensure key is 64 characters (without 0x)
- Check for extra spaces or characters

**"Insufficient funds"**
- Add more ETH to your wallet
- Lower gas price if network allows
- Check total cost estimation

**"No claimable tokens found"**
- Verify token ID range
- Check token ownership
- Ensure tokens are matured

**"Gas estimation failed"**
- Network congestion - try again later
- Increase gas price
- Check token status hasn't changed

### Network Issues
- RPC endpoints may be temporary unavailable
- Try again in a few minutes
- Switch networks and retry

## 📝 Development

### Project Structure
```
xenft-cli-claimer/
├── xenft-claimer.js    # Main CLI script
├── package.json        # Dependencies and metadata
├── README.md          # This file
└── .xenft-config.json # Auto-generated config
```

### Adding New Networks
1. Add network configuration to `NETWORKS` object
2. Include contract address and RPC endpoint
3. Test thoroughly before deployment

### Contributing
1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

This tool interacts with blockchain smart contracts. Users are responsible for:
- Verifying contract addresses
- Managing private keys securely
- Understanding gas costs and risks
- Testing with small amounts first

**Use at your own risk. No warranty provided.**

## 🤝 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/xenft-cli-claimer/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/xenft-cli-claimer/discussions)
- **Documentation**: This README and inline code comments

## 🏗️ Roadmap

- [ ] Hardware wallet integration (Ledger/Trezor)
- [ ] Configuration file wizard
- [ ] Batch claiming optimization
- [ ] Gas price optimization suggestions
- [ ] Web3 provider options (Infura, Alchemy)
- [ ] Telegram/Discord notifications
- [ ] Portfolio tracking integration

---

**Made with ❤️ for the XEN community**
