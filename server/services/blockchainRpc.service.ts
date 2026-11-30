import crypto from 'node:crypto';

export const ALLOWED_MULTICHAIN_NETWORKS = [
  'eth',
  'polygon',
  'bsc',
  'arbitrum',
  'optimism',
  'avalanche',
  'base',
  'fantom',
  'gnosis',
  'linea',
  'scroll',
  'worldchain',
] as const;

export type MultichainNetwork = (typeof ALLOWED_MULTICHAIN_NETWORKS)[number];

const ALCHEMY_HOSTS: Partial<Record<MultichainNetwork, { host: string; nativeSymbol: string }>> = {
  eth: { host: 'eth-mainnet.g.alchemy.com', nativeSymbol: 'ETH' },
  polygon: { host: 'polygon-mainnet.g.alchemy.com', nativeSymbol: 'POL' },
  arbitrum: { host: 'arb-mainnet.g.alchemy.com', nativeSymbol: 'ETH' },
  optimism: { host: 'opt-mainnet.g.alchemy.com', nativeSymbol: 'ETH' },
  base: { host: 'base-mainnet.g.alchemy.com', nativeSymbol: 'ETH' },
  worldchain: { host: 'worldchain-mainnet.g.alchemy.com', nativeSymbol: 'ETH' },
};

export interface BlockchainHealthStatus {
  configured: boolean;
  connected: boolean;
  mode: 'ANKR_MULTICHAIN_CONNECTED' | 'ALCHEMY_MULTICHAIN_CONNECTED' | 'ADAPTER_READY_UNCONFIGURED' | 'RPC_DEGRADED';
  provider: string;
  host: string | null;
  latencyMs: number;
  chainsReported?: number;
  error?: string;
}

const EVM_ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;

function resolveRpcUrl(): { rawUrl: string; host: string; isAnkrMultichain: boolean } | null {
  const candidate = (process.env.ANKR_MULTICHAIN_RPC_URL || process.env.BLOCKCHAIN_RPC_URL || '').trim();
  if (!candidate) return null;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const hostname = parsed.hostname.toLowerCase();
    // Block loopback/link-local metadata targets unless explicitly safe
    if (
      hostname === '169.254.169.254' ||
      hostname === 'metadata.google.internal'
    ) {
      return null;
    }
    return {
      rawUrl: candidate,
      host: parsed.host,
      isAnkrMultichain: hostname.includes('ankr.com') && parsed.pathname.includes('/multichain'),
    };
  } catch {
    return null;
  }
}

function resolveAlchemyKey(): string | null {
  const key = (process.env.ALCHEMY_API_KEY || '').trim();
  if (!key || !/^[a-zA-Z0-9_-]{8,128}$/.test(key)) return null;
  return key;
}

export function validateEvmAddress(address: string): string {
  const trimmed = String(address || '').trim();
  if (!EVM_ADDRESS_RE.test(trimmed)) {
    throw new Error('INVALID_EVM_ADDRESS');
  }
  return trimmed;
}

export function sanitizeChains(chainsInput?: string | string[]): MultichainNetwork[] {
  if (!chainsInput) return ['eth', 'polygon', 'base'];
  const list = Array.isArray(chainsInput)
    ? chainsInput
    : String(chainsInput)
        .split(',')
        .map((c) => c.trim().toLowerCase())
        .filter(Boolean);

  const filtered = list.filter((c): c is MultichainNetwork =>
    (ALLOWED_MULTICHAIN_NETWORKS as readonly string[]).includes(c)
  );
  if (filtered.length === 0) {
    throw new Error('UNSUPPORTED_BLOCKCHAIN_NETWORK');
  }
  return Array.from(new Set(filtered)).slice(0, 6);
}

class BlockchainRpcService {
  isConfigured(): boolean {
    return resolveRpcUrl() !== null || resolveAlchemyKey() !== null;
  }

  getSanitizedProviderInfo() {
    const resolved = resolveRpcUrl();
    const hasAlchemy = resolveAlchemyKey() !== null;
    return {
      configured: resolved !== null || hasAlchemy,
      provider: resolved
        ? resolved.isAnkrMultichain
          ? hasAlchemy
            ? 'Ankr + Alchemy Multichain RPC'
            : 'Ankr Multichain RPC'
          : 'EVM JSON-RPC Adapter'
        : hasAlchemy
          ? 'Alchemy Multichain RPC'
          : 'EVM JSON-RPC Adapter',
      host: resolved?.host ?? (hasAlchemy ? 'g.alchemy.com' : null),
      supportedNetworks: ALLOWED_MULTICHAIN_NETWORKS,
    };
  }

  private async callJsonRpcUrl<T = unknown>(
    targetUrl: string,
    method: string,
    params: Record<string, unknown> | unknown[]
  ): Promise<T> {
    const rpcPayload = {
      jsonrpc: '2.0',
      id: crypto.randomInt(1, 999999),
      method,
      params,
    };

    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rpcPayload),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      throw new Error(`RPC_HTTP_${response.status}`);
    }

    const body = (await response.json()) as {
      result?: T;
      error?: { code?: number; message?: string };
    };

    if (body.error) {
      throw new Error(body.error.message || 'RPC_METHOD_ERROR');
    }

    return body.result as T;
  }

  private async callJsonRpc<T = unknown>(method: string, params: Record<string, unknown> | unknown[]): Promise<T> {
    const resolved = resolveRpcUrl();
    if (!resolved) {
      const err = new Error('BLOCKCHAIN_RPC_NOT_CONFIGURED');
      (err as Error & { statusCode?: number }).statusCode = 503;
      throw err;
    }
    return this.callJsonRpcUrl<T>(resolved.rawUrl, method, params);
  }

  private async callAlchemyRpc<T = unknown>(
    chain: MultichainNetwork,
    method: string,
    params: Record<string, unknown> | unknown[]
  ): Promise<T> {
    const apiKey = resolveAlchemyKey();
    const net = ALCHEMY_HOSTS[chain];
    if (!apiKey || !net) {
      const err = new Error('BLOCKCHAIN_RPC_NOT_CONFIGURED');
      (err as Error & { statusCode?: number }).statusCode = 503;
      throw err;
    }
    return this.callJsonRpcUrl<T>(`https://${net.host}/v2/${apiKey}`, method, params);
  }

  async getHealthStatus(): Promise<BlockchainHealthStatus> {
    const resolved = resolveRpcUrl();
    const alchemyKey = resolveAlchemyKey();
    if (!resolved && !alchemyKey) {
      return {
        configured: false,
        connected: false,
        mode: 'ADAPTER_READY_UNCONFIGURED',
        provider: 'Ankr Multichain RPC',
        host: null,
        latencyMs: 0,
      };
    }

    const start = Date.now();
    if (resolved) {
      try {
        if (resolved.isAnkrMultichain) {
          const result = await this.callJsonRpc<{ stats?: unknown[] }>('ankr_getBlockchainStats', {
            blockchain: ['eth', 'polygon', 'base'],
          });
          const chainsReported = Array.isArray(result?.stats) ? result.stats.length : 0;
          return {
            configured: true,
            connected: true,
            mode: 'ANKR_MULTICHAIN_CONNECTED',
            provider: 'Ankr Multichain RPC',
            host: resolved.host,
            latencyMs: Math.max(1, Date.now() - start),
            chainsReported,
          };
        }

        await this.callJsonRpc<string>('eth_blockNumber', []);
        return {
          configured: true,
          connected: true,
          mode: 'ANKR_MULTICHAIN_CONNECTED',
          provider: 'EVM JSON-RPC Adapter',
          host: resolved.host,
          latencyMs: Math.max(1, Date.now() - start),
        };
      } catch {
        // Fall through to Alchemy if configured
      }
    }

    if (alchemyKey) {
      const alchemyStart = Date.now();
      try {
        const results = await Promise.allSettled([
          this.callAlchemyRpc<string>('eth', 'eth_blockNumber', []),
          this.callAlchemyRpc<string>('worldchain', 'eth_blockNumber', []),
        ]);
        const liveCount = results.filter((r) => r.status === 'fulfilled').length;
        if (liveCount > 0) {
          return {
            configured: true,
            connected: true,
            mode: 'ALCHEMY_MULTICHAIN_CONNECTED',
            provider: 'Alchemy Multichain RPC',
            host: 'eth-mainnet.g.alchemy.com',
            latencyMs: Math.max(1, Date.now() - alchemyStart),
            chainsReported: Object.keys(ALCHEMY_HOSTS).length,
          };
        }
      } catch {
        // Fall through to degraded state
      }
    }

    return {
      configured: true,
      connected: false,
      mode: 'RPC_DEGRADED',
      provider: resolved
        ? resolved.isAnkrMultichain
          ? 'Ankr Multichain RPC'
          : 'EVM JSON-RPC Adapter'
        : 'Alchemy Multichain RPC',
      host: resolved?.host ?? 'g.alchemy.com',
      latencyMs: Date.now() - start,
      error: 'Upstream RPC endpoint did not respond cleanly.',
    };
  }

  async getBlockchainStats(chainsInput?: string | string[]) {
    const blockchain = sanitizeChains(chainsInput);
    const resolved = resolveRpcUrl();
    if (resolved) {
      try {
        const result = await this.callJsonRpc<{ stats?: Array<Record<string, unknown>> }>('ankr_getBlockchainStats', {
          blockchain,
        });
        return {
          provider: 'Ankr Multichain RPC',
          networks: blockchain,
          stats: result?.stats ?? [],
          timestamp: new Date().toISOString(),
        };
      } catch (err) {
        if (!resolveAlchemyKey()) throw err;
      }
    }

    if (!resolveAlchemyKey()) {
      const err = new Error('BLOCKCHAIN_RPC_NOT_CONFIGURED');
      (err as Error & { statusCode?: number }).statusCode = 503;
      throw err;
    }

    const supported = blockchain.filter((c) => Boolean(ALCHEMY_HOSTS[c]));
    const targetChains = supported.length > 0 ? supported : (['eth', 'worldchain'] as MultichainNetwork[]);
    const stats = await Promise.all(
      targetChains.map(async (chain) => {
        const hexBlock = await this.callAlchemyRpc<string>(chain, 'eth_blockNumber', []);
        return {
          blockchain: chain,
          latestBlockNumber: Number.parseInt(hexBlock, 16),
          latestBlockHex: hexBlock,
          host: ALCHEMY_HOSTS[chain]?.host ?? null,
        };
      })
    );

    return {
      provider: 'Alchemy Multichain RPC',
      networks: targetChains,
      stats,
      timestamp: new Date().toISOString(),
    };
  }

  async getAccountBalances(walletAddress: string, chainsInput?: string | string[]) {
    const validAddress = validateEvmAddress(walletAddress);
    const blockchain = sanitizeChains(chainsInput);
    const resolved = resolveRpcUrl();
    if (resolved) {
      try {
        const result = await this.callJsonRpc<{
          totalBalanceUsd?: string;
          assets?: Array<Record<string, unknown>>;
        }>('ankr_getAccountBalance', {
          walletAddress: validAddress,
          blockchain,
          onlyWhitelisted: true,
          pageSize: 20,
        });

        return {
          walletAddress: validAddress,
          networks: blockchain,
          totalBalanceUsd: result?.totalBalanceUsd ?? '0',
          assets: result?.assets ?? [],
          timestamp: new Date().toISOString(),
        };
      } catch (err) {
        if (!resolveAlchemyKey()) throw err;
      }
    }

    if (!resolveAlchemyKey()) {
      const err = new Error('BLOCKCHAIN_RPC_NOT_CONFIGURED');
      (err as Error & { statusCode?: number }).statusCode = 503;
      throw err;
    }

    const supported = blockchain.filter((c) => Boolean(ALCHEMY_HOSTS[c]));
    const targetChains = supported.length > 0 ? supported : (['eth', 'worldchain'] as MultichainNetwork[]);
    const assets = await Promise.all(
      targetChains.map(async (chain) => {
        const hexWei = await this.callAlchemyRpc<string>(chain, 'eth_getBalance', [validAddress, 'latest']);
        const wei = BigInt(hexWei);
        const whole = wei / 10n ** 18n;
        const frac = (wei % 10n ** 18n).toString().padStart(18, '0').replace(/0+$/, '');
        return {
          blockchain: chain,
          tokenSymbol: ALCHEMY_HOSTS[chain]?.nativeSymbol ?? 'ETH',
          balance: frac ? `${whole}.${frac}` : whole.toString(),
          balanceRawWei: wei.toString(),
          tokenType: 'NATIVE',
        };
      })
    );

    return {
      walletAddress: validAddress,
      networks: targetChains,
      totalBalanceUsd: '0',
      assets,
      timestamp: new Date().toISOString(),
    };
  }

  async getTransactionsByAddress(walletAddress: string, chainsInput?: string | string[]) {
    const validAddress = validateEvmAddress(walletAddress);
    const blockchain = sanitizeChains(chainsInput);
    const resolved = resolveRpcUrl();
    if (resolved) {
      try {
        const result = await this.callJsonRpc<{
          transactions?: Array<Record<string, unknown>>;
        }>('ankr_getTransactionsByAddress', {
          address: validAddress,
          blockchain,
          pageSize: 10,
          descOrder: true,
        });

        return {
          walletAddress: validAddress,
          networks: blockchain,
          transactions: result?.transactions ?? [],
          timestamp: new Date().toISOString(),
        };
      } catch (err) {
        if (!resolveAlchemyKey()) throw err;
      }
    }

    if (!resolveAlchemyKey()) {
      const err = new Error('BLOCKCHAIN_RPC_NOT_CONFIGURED');
      (err as Error & { statusCode?: number }).statusCode = 503;
      throw err;
    }

    const primaryChain = blockchain.find((c) => Boolean(ALCHEMY_HOSTS[c])) ?? 'eth';
    const result = await this.callAlchemyRpc<{ transfers?: Array<Record<string, unknown>> }>(
      primaryChain,
      'alchemy_getAssetTransfers',
      [
        {
          fromBlock: '0x0',
          toBlock: 'latest',
          fromAddress: validAddress,
          category: ['external', 'erc20'],
          order: 'desc',
          maxCount: '0xa',
        },
      ]
    );

    return {
      walletAddress: validAddress,
      networks: [primaryChain],
      transactions: result?.transfers ?? [],
      timestamp: new Date().toISOString(),
    };
  }

  async getTokenHolders(chainInput: string, contractAddress: string) {
    const [blockchain] = sanitizeChains([chainInput]);
    const validContract = validateEvmAddress(contractAddress);
    const result = await this.callJsonRpc<{
      holders?: Array<Record<string, unknown>>;
      holdersCount?: number;
      tokenDecimals?: number;
    }>('ankr_getTokenHolders', {
      blockchain,
      contractAddress: validContract,
      pageSize: 10,
    });

    return {
      blockchain,
      contractAddress: validContract,
      holdersCount: result?.holdersCount ?? 0,
      tokenDecimals: result?.tokenDecimals ?? 18,
      holders: result?.holders ?? [],
      timestamp: new Date().toISOString(),
    };
  }
}

export const blockchainRpcService = new BlockchainRpcService();

