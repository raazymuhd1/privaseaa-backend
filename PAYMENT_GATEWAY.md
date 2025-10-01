```js

    // Multi-Chain Stealth Address Payment Gateway API
// Supports: Ethereum, Solana, Sui, TON, and extensible to other chains

import express, { Express, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import crypto from 'crypto';

// ==================== TYPE DEFINITIONS ====================

interface StealthMetaAddress {
  spendPublicKey: string;
  viewPublicKey: string;
  chain: ChainType;
}

interface StealthAddressResult {
  stealthAddress: string;
  ephemeralPublicKey: string;
  sharedSecret: string;
  chain: ChainType;
  txData?: any;
}

interface PaymentRequest {
  recipientMetaAddress: StealthMetaAddress;
  amount: string;
  token?: string; // Optional: token address for ERC20/SPL tokens
  chain: ChainType;
  metadata?: any;
}

interface PaymentDetection {
  stealthAddress: string;
  amount: string;
  token?: string;
  timestamp: string;
  txHash: string;
  chain: ChainType;
  isForMe: boolean;
}

type ChainType = 'ethereum' | 'solana' | 'sui' | 'ton' | 'bitcoin' | 'polygon' | 'arbitrum' | 'optimism' | 'base';

interface ChainConfig {
  name: string;
  curve: 'secp256k1' | 'ed25519';
  addressFormat: string;
  rpcUrl: string;
  explorerUrl: string;
}

// ==================== CHAIN CONFIGURATIONS ====================

const CHAIN_CONFIGS: Record<ChainType, ChainConfig> = {
  ethereum: {
    name: 'Ethereum',
    curve: 'secp256k1',
    addressFormat: '0x + 40 hex chars',
    rpcUrl: process.env.ETHEREUM_RPC || 'https://eth.llamarpc.com',
    explorerUrl: 'https://etherscan.io'
  },
  solana: {
    name: 'Solana',
    curve: 'ed25519',
    addressFormat: 'Base58',
    rpcUrl: process.env.SOLANA_RPC || 'https://api.mainnet-beta.solana.com',
    explorerUrl: 'https://explorer.solana.com'
  },
  sui: {
    name: 'Sui',
    curve: 'ed25519',
    addressFormat: '0x + 64 hex chars',
    rpcUrl: process.env.SUI_RPC || 'https://fullnode.mainnet.sui.io',
    explorerUrl: 'https://suiexplorer.com'
  },
  ton: {
    name: 'TON',
    curve: 'ed25519',
    addressFormat: 'Base64/Base58',
    rpcUrl: process.env.TON_RPC || 'https://toncenter.com/api/v2/jsonRPC',
    explorerUrl: 'https://tonscan.org'
  },
  bitcoin: {
    name: 'Bitcoin',
    curve: 'secp256k1',
    addressFormat: 'Base58/Bech32',
    rpcUrl: process.env.BITCOIN_RPC || '',
    explorerUrl: 'https://blockstream.info'
  },
  polygon: {
    name: 'Polygon',
    curve: 'secp256k1',
    addressFormat: '0x + 40 hex chars',
    rpcUrl: process.env.POLYGON_RPC || 'https://polygon-rpc.com',
    explorerUrl: 'https://polygonscan.com'
  },
  arbitrum: {
    name: 'Arbitrum',
    curve: 'secp256k1',
    addressFormat: '0x + 40 hex chars',
    rpcUrl: process.env.ARBITRUM_RPC || 'https://arb1.arbitrum.io/rpc',
    explorerUrl: 'https://arbiscan.io'
  },
  optimism: {
    name: 'Optimism',
    curve: 'secp256k1',
    addressFormat: '0x + 40 hex chars',
    rpcUrl: process.env.OPTIMISM_RPC || 'https://mainnet.optimism.io',
    explorerUrl: 'https://optimistic.etherscan.io'
  },
  base: {
    name: 'Base',
    curve: 'secp256k1',
    addressFormat: '0x + 40 hex chars',
    rpcUrl: process.env.BASE_RPC || 'https://mainnet.base.org',
    explorerUrl: 'https://basescan.org'
  }
};

// ==================== STEALTH ADDRESS GENERATOR ====================

class StealthAddressGenerator {
  
  /**
   * Generate a stealth address for any supported chain
   */
  static async generateStealthAddress(
    metaAddress: StealthMetaAddress,
    chain: ChainType
  ): Promise<StealthAddressResult> {
    
    const config = CHAIN_CONFIGS[chain];
    
    if (!config) {
      throw new Error(`Unsupported chain: ${chain}`);
    }

    // Generate ephemeral key pair based on curve
    const ephemeralKeys = this.generateEphemeralKeys(config.curve);
    
    // Compute shared secret (ECDH)
    const sharedSecret = this.computeSharedSecret(
      ephemeralKeys.privateKey,
      metaAddress.viewPublicKey,
      config.curve
    );

    // Generate stealth public key
    const stealthPublicKey = this.computeStealthPublicKey(
      metaAddress.spendPublicKey,
      sharedSecret,
      config.curve
    );

    // Derive address from stealth public key
    const stealthAddress = this.deriveAddress(
      stealthPublicKey,
      chain,
      config.addressFormat
    );

    return {
      stealthAddress,
      ephemeralPublicKey: ephemeralKeys.publicKey,
      sharedSecret,
      chain
    };
  }

  /**
   * Generate ephemeral key pair
   */
  private static generateEphemeralKeys(curve: string) {
    // In production: use @noble/secp256k1 or @noble/ed25519
    const privateKey = crypto.randomBytes(32).toString('hex');
    // Simulate public key generation
    const publicKey = 'ephemeral_pub_' + privateKey.slice(0, 64);
    
    return { privateKey, publicKey };
  }

  /**
   * Compute shared secret using ECDH
   */
  private static computeSharedSecret(
    ephemeralPrivate: string,
    viewPublicKey: string,
    curve: string
  ): string {
    // In production: 
    // - secp256k1: use secp256k1.getSharedSecret()
    // - ed25519: use nacl.box.before() or similar
    
    // Simulated shared secret
    const input = ephemeralPrivate + viewPublicKey;
    return crypto.createHash('sha256').update(input).digest('hex');
  }

  /**
   * Compute stealth public key
   */
  private static computeStealthPublicKey(
    spendPublicKey: string,
    sharedSecret: string,
    curve: string
  ): string {
    // In production:
    // stealthPubKey = spendPubKey + hash(sharedSecret) * G
    
    // Simulated
    const hashedSecret = crypto.createHash('sha256').update(sharedSecret).digest('hex');
    return 'stealth_' + spendPublicKey + '_' + hashedSecret.slice(0, 32);
  }

  /**
   * Derive address from public key based on chain format
   */
  private static deriveAddress(
    publicKey: string,
    chain: ChainType,
    format: string
  ): string {
    const hash = crypto.createHash('sha256').update(publicKey).digest('hex');
    
    switch (chain) {
      case 'ethereum':
      case 'polygon':
      case 'arbitrum':
      case 'optimism':
      case 'base':
        // Last 20 bytes (40 hex chars)
        return '0x' + hash.slice(-40);
      
      case 'solana':
        // Base58 encode (simulated)
        return 'Sol' + hash.slice(0, 40);
      
      case 'sui':
        // 0x + 64 hex chars
        return '0x' + hash;
      
      case 'ton':
        // TON format (simulated)
        return 'EQ' + hash.slice(0, 46);
      
      case 'bitcoin':
        // Bitcoin address format (simulated)
        return '1' + hash.slice(0, 33);
      
      default:
        return '0x' + hash.slice(-40);
    }
  }

  /**
   * Check if a payment is for the recipient
   */
  static checkPaymentForRecipient(
    ephemeralPublicKey: string,
    viewPrivateKey: string,
    spendPublicKey: string,
    announcedAddress: string,
    chain: ChainType
  ): boolean {
    
    const config = CHAIN_CONFIGS[chain];
    
    // Compute shared secret from recipient's side
    const sharedSecret = this.computeSharedSecret(
      viewPrivateKey,
      ephemeralPublicKey,
      config.curve
    );

    // Compute stealth public key
    const stealthPublicKey = this.computeStealthPublicKey(
      spendPublicKey,
      sharedSecret,
      config.curve
    );

    // Derive address
    const derivedAddress = this.deriveAddress(
      stealthPublicKey,
      chain,
      config.addressFormat
    );

    return derivedAddress.toLowerCase() === announcedAddress.toLowerCase();
  }
}

// ==================== PAYMENT SCANNER ====================

class PaymentScanner {
  private registeredAddresses: Map<string, StealthMetaAddress> = new Map();

  /**
   * Register a meta-address for scanning
   */
  registerMetaAddress(userId: string, metaAddress: StealthMetaAddress) {
    this.registeredAddresses.set(userId, metaAddress);
  }

  /**
   * Scan for payments (would connect to blockchain indexers)
   */
  async scanForPayments(
    userId: string,
    viewPrivateKey: string,
    chain: ChainType
  ): Promise<PaymentDetection[]> {
    
    const metaAddress = this.registeredAddresses.get(userId);
    if (!metaAddress) {
      throw new Error('User not registered');
    }

    // In production: Query blockchain indexer/events
    // - Ethereum: Query ERC5564Announcer events
    // - Solana: Query transaction logs
    // - Sui: Query events from payment contract
    
    // Simulated detected payments
    const announcements = await this.fetchAnnouncements(chain);
    
    const detectedPayments: PaymentDetection[] = [];

    for (const announcement of announcements) {
      const isForMe = StealthAddressGenerator.checkPaymentForRecipient(
        announcement.ephemeralPublicKey,
        viewPrivateKey,
        metaAddress.spendPublicKey,
        announcement.stealthAddress,
        chain
      );

      detectedPayments.push({
        stealthAddress: announcement.stealthAddress,
        amount: announcement.amount,
        token: announcement.token,
        timestamp: announcement.timestamp,
        txHash: announcement.txHash,
        chain,
        isForMe
      });
    }

    return detectedPayments.filter(p => p.isForMe);
  }

  /**
   * Fetch announcements from blockchain
   */
  private async fetchAnnouncements(chain: ChainType) {
    // In production: Connect to blockchain and fetch events
    // This is simulated data
    return [
      {
        stealthAddress: '0x' + crypto.randomBytes(20).toString('hex'),
        ephemeralPublicKey: 'ephemeral_pub_' + crypto.randomBytes(32).toString('hex'),
        amount: '1.5',
        token: undefined,
        timestamp: new Date().toISOString(),
        txHash: '0x' + crypto.randomBytes(32).toString('hex')
      }
    ];
  }
}

// ==================== API IMPLEMENTATION ====================

const app: Express = express();
app.use(express.json());

const scanner = new PaymentScanner();

// Store for demo purposes (use database in production)
const metaAddressRegistry = new Map<string, StealthMetaAddress>();

// ==================== API ENDPOINTS ====================

/**
 * GET /api/chains
 * Get list of supported chains
 */
app.get('/api/chains', (req: Request, res: Response) => {
  const chains = Object.entries(CHAIN_CONFIGS).map(([key, config]) => ({
    id: key,
    name: config.name,
    curve: config.curve,
    addressFormat: config.addressFormat,
    explorerUrl: config.explorerUrl
  }));

  res.json({
    success: true,
    chains
  });
});

/**
 * POST /api/meta-address/register
 * Register a stealth meta-address
 */
app.post('/api/meta-address/register', [
  body('userId').isString().notEmpty(),
  body('spendPublicKey').isString().notEmpty(),
  body('viewPublicKey').isString().notEmpty(),
  body('chain').isIn(Object.keys(CHAIN_CONFIGS))
], (req: Request, res: Response) => {
  
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { userId, spendPublicKey, viewPublicKey, chain } = req.body;

  const metaAddress: StealthMetaAddress = {
    spendPublicKey,
    viewPublicKey,
    chain
  };

  metaAddressRegistry.set(userId, metaAddress);
  scanner.registerMetaAddress(userId, metaAddress);

  res.json({
    success: true,
    message: 'Meta-address registered successfully',
    userId,
    chain
  });
});

/**
 * GET /api/meta-address/:userId/:chain
 * Get a user's meta-address for a specific chain
 */
app.get('/api/meta-address/:userId/:chain', (req: Request, res: Response) => {
  const { userId, chain } = req.params;

  if (!CHAIN_CONFIGS[chain as ChainType]) {
    return res.status(400).json({ 
      success: false, 
      error: 'Unsupported chain' 
    });
  }

  const metaAddress = metaAddressRegistry.get(userId);

  if (!metaAddress || metaAddress.chain !== chain) {
    return res.status(404).json({ 
      success: false, 
      error: 'Meta-address not found' 
    });
  }

  res.json({
    success: true,
    metaAddress
  });
});

/**
 * POST /api/stealth-address/generate
 * Generate a stealth address for payment
 */
app.post('/api/stealth-address/generate', [
  body('recipientUserId').isString().notEmpty(),
  body('chain').isIn(Object.keys(CHAIN_CONFIGS))
], async (req: Request, res: Response) => {
  
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { recipientUserId, chain } = req.body;

  // Get recipient's meta-address
  const metaAddress = metaAddressRegistry.get(recipientUserId);

  if (!metaAddress) {
    return res.status(404).json({ 
      success: false, 
      error: 'Recipient not registered' 
    });
  }

  try {
    const result = await StealthAddressGenerator.generateStealthAddress(
      metaAddress,
      chain as ChainType
    );

    res.json({
      success: true,
      stealthAddress: result.stealthAddress,
      ephemeralPublicKey: result.ephemeralPublicKey,
      chain: result.chain,
      message: 'Send payment to this address and announce with the ephemeral public key'
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * POST /api/payment/scan
 * Scan for payments to a user
 */
app.post('/api/payment/scan', [
  body('userId').isString().notEmpty(),
  body('viewPrivateKey').isString().notEmpty(),
  body('chain').isIn(Object.keys(CHAIN_CONFIGS))
], async (req: Request, res: Response) => {
  
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { userId, viewPrivateKey, chain } = req.body;

  try {
    const payments = await scanner.scanForPayments(
      userId,
      viewPrivateKey,
      chain as ChainType
    );

    res.json({
      success: true,
      payments,
      count: payments.length
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * POST /api/payment/create
 * Create a payment transaction (returns tx data to sign)
 */
app.post('/api/payment/create', [
  body('recipientUserId').isString().notEmpty(),
  body('amount').isString().notEmpty(),
  body('chain').isIn(Object.keys(CHAIN_CONFIGS)),
  body('token').optional().isString()
], async (req: Request, res: Response) => {
  
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { recipientUserId, amount, chain, token } = req.body;

  // Get recipient's meta-address
  const metaAddress = metaAddressRegistry.get(recipientUserId);

  if (!metaAddress) {
    return res.status(404).json({ 
      success: false, 
      error: 'Recipient not registered' 
    });
  }

  try {
    // Generate stealth address
    const stealthResult = await StealthAddressGenerator.generateStealthAddress(
      metaAddress,
      chain as ChainType
    );

    // Build transaction data (chain-specific)
    const txData = {
      to: stealthResult.stealthAddress,
      value: amount,
      token: token,
      data: {
        ephemeralPublicKey: stealthResult.ephemeralPublicKey,
        // In production: include announcement data
      }
    };

    res.json({
      success: true,
      stealthAddress: stealthResult.stealthAddress,
      ephemeralPublicKey: stealthResult.ephemeralPublicKey,
      chain,
      txData,
      message: 'Sign and broadcast this transaction'
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    supportedChains: Object.keys(CHAIN_CONFIGS)
  });
});

// ==================== START SERVER ====================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Multi-Chain Stealth Address Payment Gateway API`);
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🔗 Supported chains: ${Object.keys(CHAIN_CONFIGS).join(', ')}`);
  console.log(`\n📚 API Endpoints:`);
  console.log(`   GET  /api/chains - List supported chains`);
  console.log(`   POST /api/meta-address/register - Register meta-address`);
  console.log(`   GET  /api/meta-address/:userId/:chain - Get meta-address`);
  console.log(`   POST /api/stealth-address/generate - Generate stealth address`);
  console.log(`   POST /api/payment/scan - Scan for payments`);
  console.log(`   POST /api/payment/create - Create payment transaction`);
  console.log(`   GET  /api/health - Health check`);
});

export default app;

/*
 * ============================================================================
 * USAGE EXAMPLES
 * ============================================================================
 * 
 * 1. Register a meta-address:
 * 
 * POST /api/meta-address/register
 * {
 *   "userId": "alice",
 *   "spendPublicKey": "0x1234...",
 *   "viewPublicKey": "0x5678...",
 *   "chain": "ethereum"
 * }
 * 
 * 2. Generate stealth address for payment:
 * 
 * POST /api/stealth-address/generate
 * {
 *   "recipientUserId": "alice",
 *   "chain": "ethereum"
 * }
 * 
 * Response:
 * {
 *   "stealthAddress": "0xabcd...",
 *   "ephemeralPublicKey": "0xef01...",
 *   "chain": "ethereum"
 * }
 * 
 * 3. Scan for payments:
 * 
 * POST /api/payment/scan
 * {
 *   "userId": "alice",
 *   "viewPrivateKey": "0x9876...",
 *   "chain": "ethereum"
 * }
 * 
 * 4. Create payment transaction:
 * 
 * POST /api/payment/create
 * {
 *   "recipientUserId": "alice",
 *   "amount": "1.5",
 *   "chain": "solana",
 *   "token": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v" // optional USDC
 * }
 * 
 * ============================================================================
 * PRODUCTION DEPLOYMENT CHECKLIST
 * ============================================================================
 * 
 * 1. Replace simulated crypto with real libraries:
 *    - npm install @noble/secp256k1 @noble/ed25519 @noble/hashes
 * 
 * 2. Add database for meta-address registry:
 *    - PostgreSQL, MongoDB, or Redis
 * 
 * 3. Implement real blockchain connections:
 *    - Ethereum: ethers.js or viem
 *    - Solana: @solana/web3.js
 *    - Sui: @mysten/sui.js
 *    - TON: @ton/ton
 * 
 * 4. Add authentication & rate limiting:
 *    - JWT tokens
 *    - API keys
 *    - Express rate limiter
 * 
 * 5. Set up blockchain indexers:
 *    - The Graph for Ethereum
 *    - Helius/QuickNode for Solana
 *    - Custom indexer for Sui
 * 
 * 6. Add WebSocket support for real-time notifications
 * 
 * 7. Implement proper error handling and logging
 * 
 * 8. Add comprehensive tests
 * 
 * 9. Set up monitoring (Datadog, New Relic, etc.)
 * 
 * 10. Deploy with Docker/Kubernetes
 * 
 * ============================================================================
 */
```