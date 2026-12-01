import crypto from 'node:crypto';
import { redisService } from './redis.service.js';

export interface ValrHealthStatus {
  configured: boolean;
  connected: boolean;
  mode: 'VALR_CONNECTED' | 'VALR_UNCONFIGURED' | 'VALR_DEGRADED';
  host: string;
  keyLabel: string | null;
  permissions: string[];
  latencyMs: number;
  error?: string;
}

export interface ValrMarketSummary {
  currencyPair: string;
  askPrice: string;
  bidPrice: string;
  lastTradedPrice: string;
  previousClosePrice: string;
  baseVolume: string;
  highPrice: string;
  lowPrice: string;
  changeFromPrevious: string;
  markPrice?: string;
  created: string;
}

export interface ValrBalanceEntry {
  currency: string;
  available: string;
  reserved: string;
  total: string;
  totalInReference?: string;
  referenceCurrency?: string;
}

export interface ValrSubaccount {
  id: string;
  label: string;
}

export interface ValrMarketOrderInput {
  pair: string;
  side: 'BUY' | 'SELL';
  baseAmount?: string;
  quoteAmount?: string;
  customerOrderId?: string;
}

export interface ValrLimitOrderInput {
  pair: string;
  side: 'BUY' | 'SELL';
  quantity: string;
  price: string;
  postOnly?: boolean;
  timeInForce?: 'GTC' | 'FOK' | 'IOC';
  customerOrderId?: string;
}

export interface ValrInternalTransferInput {
  fromId: string;
  toId: string;
  currencyCode: string;
  amount: string;
  allowBorrow?: boolean;
}

function resolveValrConfig() {
  const apiKey = (process.env.VALR_API_KEY || '').trim();
  const apiSecret = (process.env.VALR_API_SECRET || '').trim();
  const keyName = (process.env.VALR_API_KEY_NAME || 'AfriQuantX').trim();
  const rawBaseUrl = (process.env.VALR_BASE_URL || 'https://api.valr.com').trim();

  let parsedBase: URL;
  try {
    parsedBase = new URL(rawBaseUrl);
  } catch {
    parsedBase = new URL('https://api.valr.com');
  }

  const host = parsedBase.hostname.toLowerCase();
  const isAllowedHost =
    parsedBase.protocol === 'https:' &&
    (host === 'api.valr.com' || host.endsWith('.valr.com'));

  if (!isAllowedHost) {
    throw new Error('INVALID_VALR_BASE_URL');
  }

  return {
    apiKey,
    apiSecret,
    keyName,
    baseUrl: `${parsedBase.protocol}//${parsedBase.host}`,
    host: parsedBase.host,
    configured: Boolean(apiKey && apiSecret),
  };
}

function validatePair(raw: string): string {
  const cleaned = String(raw || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{4,14}$/.test(cleaned)) {
    throw new Error('INVALID_PAIR');
  }
  return cleaned;
}

function validateSide(raw: string): 'BUY' | 'SELL' {
  const side = String(raw || '').trim().toUpperCase();
  if (side !== 'BUY' && side !== 'SELL') {
    throw new Error('INVALID_ORDER_SIDE');
  }
  return side;
}

function validatePositiveDecimal(raw: string | undefined, errCode: string): string {
  const cleaned = String(raw || '').trim();
  if (!/^\d+(\.\d{1,12})?$/.test(cleaned)) {
    throw new Error(errCode);
  }
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error(errCode);
  }
  return cleaned;
}

function validateCurrencyCode(raw: string): string {
  const cleaned = String(raw || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{2,10}$/.test(cleaned)) {
    throw new Error('INVALID_CURRENCY');
  }
  return cleaned;
}

function validateAccountId(raw: string): string {
  const cleaned = String(raw || '').trim();
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(cleaned)) {
    throw new Error('INVALID_ACCOUNT_ID');
  }
  return cleaned;
}

function validateOptionalIdentifier(raw: string | undefined, errCode: string): string | undefined {
  if (!raw || !raw.trim()) return undefined;
  const cleaned = raw.trim();
  if (!/^[a-zA-Z0-9._-]{1,64}$/.test(cleaned)) {
    throw new Error(errCode);
  }
  return cleaned;
}

class ValrService {
  private signRequest(
    apiSecret: string,
    timestamp: string,
    verb: string,
    path: string,
    bodyString = ''
  ): string {
    const payload = `${timestamp}${verb.toUpperCase()}${path}${bodyString}`;
    return crypto.createHmac('sha512', apiSecret).update(payload).digest('hex');
  }

  private async requestValr<T = unknown>(
    verb: 'GET' | 'POST' | 'DELETE',
    path: string,
    options?: {
      authenticated?: boolean;
      body?: Record<string, unknown>;
    }
  ): Promise<{ status: number; data: T }> {
    const cfg = resolveValrConfig();
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const authenticated = options?.authenticated ?? true;

    if (authenticated && !cfg.configured) {
      const err = new Error('VALR_CREDENTIALS_NOT_CONFIGURED');
      (err as Error & { statusCode?: number }).statusCode = 503;
      throw err;
    }

    const bodyString = options?.body ? JSON.stringify(options.body) : '';
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };

    if (authenticated) {
      const timestamp = Date.now().toString();
      headers['X-VALR-API-KEY'] = cfg.apiKey;
      headers['X-VALR-TIMESTAMP'] = timestamp;
      headers['X-VALR-SIGNATURE'] = this.signRequest(cfg.apiSecret, timestamp, verb, cleanPath, bodyString);
    }

    if (bodyString) {
      headers['Content-Type'] = 'application/json';
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch(`${cfg.baseUrl}${cleanPath}`, {
        method: verb,
        headers,
        body: bodyString || undefined,
        signal: controller.signal,
      });

      const rawText = await res.text();
      let parsed: unknown = {};
      if (rawText) {
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = { raw: rawText.slice(0, 200) };
        }
      }

      if (!res.ok) {
        const msg =
          (parsed as { message?: string; error?: string })?.message ||
          (parsed as { error?: string })?.error ||
          `VALR_HTTP_${res.status}`;
        const err = new Error(msg);
        (err as Error & { statusCode?: number }).statusCode = res.status >= 400 ? res.status : 502;
        throw err;
      }

      return { status: res.status, data: parsed as T };
    } catch (err) {
      const e = err as Error & { name?: string; statusCode?: number };
      if (e.name === 'AbortError') {
        const timeoutErr = new Error('VALR_REQUEST_TIMEOUT');
        (timeoutErr as Error & { statusCode?: number }).statusCode = 504;
        throw timeoutErr;
      }
      throw e;
    } finally {
      clearTimeout(timer);
    }
  }

  async getHealthStatus(): Promise<ValrHealthStatus> {
    let cfg: ReturnType<typeof resolveValrConfig>;
    try {
      cfg = resolveValrConfig();
    } catch {
      return {
        configured: false,
        connected: false,
        mode: 'VALR_DEGRADED',
        host: 'invalid-host',
        keyLabel: null,
        permissions: [],
        latencyMs: 0,
        error: 'Invalid VALR_BASE_URL configuration.',
      };
    }

    if (!cfg.configured) {
      return {
        configured: false,
        connected: false,
        mode: 'VALR_UNCONFIGURED',
        host: cfg.host,
        keyLabel: null,
        permissions: [],
        latencyMs: 0,
      };
    }

    const start = Date.now();
    try {
      const { data } = await this.requestValr<{ label?: string; permissions?: string[] }>(
        'GET',
        '/v1/account/api-keys/current',
        { authenticated: true }
      );
      return {
        configured: true,
        connected: true,
        mode: 'VALR_CONNECTED',
        host: cfg.host,
        keyLabel: data?.label || cfg.keyName,
        permissions: Array.isArray(data?.permissions) ? data.permissions : [],
        latencyMs: Math.max(1, Date.now() - start),
      };
    } catch (err) {
      return {
        configured: true,
        connected: false,
        mode: 'VALR_DEGRADED',
        host: cfg.host,
        keyLabel: cfg.keyName,
        permissions: [],
        latencyMs: Date.now() - start,
        error: (err as Error).message || 'VALR live health probe failed.',
      };
    }
  }

  async getMarketSummaries(pairFilter?: string): Promise<ValrMarketSummary[]> {
    const cacheKey = `valr:markets:${pairFilter ? pairFilter.toUpperCase() : 'featured'}`;
    if (redisService.isConfigured()) {
      const cached = await redisService.getJson<ValrMarketSummary[]>(cacheKey);
      if (Array.isArray(cached) && cached.length > 0) return cached;
    }

    const { data } = await this.requestValr<ValrMarketSummary[]>(
      'GET',
      '/v1/public/marketsummary',
      { authenticated: false }
    );
    const list = Array.isArray(data) ? data : [];
    let result: ValrMarketSummary[];
    if (pairFilter) {
      const allowed = new Set(
        pairFilter
          .split(',')
          .map((p) => p.trim().toUpperCase())
          .filter((p) => /^[A-Z0-9]{4,14}$/.test(p))
      );
      if (allowed.size > 0) {
        result = list.filter((m) => allowed.has(m.currencyPair));
        if (redisService.isConfigured() && result.length > 0) {
          void redisService.setJson(cacheKey, result, 10);
        }
        return result;
      }
    }
    const priority = new Set(['BTCZAR', 'ETHZAR', 'SOLZAR', 'USDTZAR', 'USDCZAR', 'XRPZAR', 'BTCUSDC', 'ETHUSDC']);
    const featured = list.filter((m) => priority.has(m.currencyPair));
    result = featured.length > 0 ? featured : list.slice(0, 12);
    if (redisService.isConfigured() && result.length > 0) {
      void redisService.setJson(cacheKey, result, 10);
    }
    return result;
  }

  async getOrderBook(pair: string) {
    const safePair = validatePair(pair);
    const cacheKey = `valr:orderbook:${safePair}`;
    if (redisService.isConfigured()) {
      const cached = await redisService.getJson<{ pair: string; asks: unknown[]; bids: unknown[]; lastChange: string | null }>(cacheKey);
      if (cached) return cached;
    }
    const { data } = await this.requestValr<{ Asks?: unknown[]; Bids?: unknown[]; LastChange?: string }>(
      'GET',
      `/v1/marketdata/${encodeURIComponent(safePair)}/orderbook`,
      { authenticated: false }
    );
    const book = {
      pair: safePair,
      asks: Array.isArray(data?.Asks) ? data.Asks.slice(0, 12) : [],
      bids: Array.isArray(data?.Bids) ? data.Bids.slice(0, 12) : [],
      lastChange: data?.LastChange ?? null,
    };
    if (redisService.isConfigured()) {
      void redisService.setJson(cacheKey, book, 5);
    }
    return book;
  }

  async getBalances(includeZero = false): Promise<ValrBalanceEntry[]> {
    const { data } = await this.requestValr<ValrBalanceEntry[]>('GET', '/v1/account/balances');
    const entries = Array.isArray(data) ? data : [];
    if (includeZero) return entries;
    const priorityCurrencies = new Set(['ZAR', 'USD', 'USDC', 'USDT', 'BTC', 'ETH', 'SOL']);
    return entries.filter((b) => Number(b.total) > 0 || priorityCurrencies.has(b.currency));
  }

  async getSubaccounts(): Promise<ValrSubaccount[]> {
    const { data } = await this.requestValr<ValrSubaccount[]>('GET', '/v1/account/subaccounts');
    return Array.isArray(data) ? data : [];
  }

  async getOpenOrders() {
    const { data } = await this.requestValr<unknown[]>('GET', '/v1/orders/open');
    return Array.isArray(data) ? data : [];
  }

  async getOrderHistory() {
    const { data } = await this.requestValr<unknown[]>('GET', '/v1/orders/history');
    return Array.isArray(data) ? data : [];
  }

  async placeMarketOrder(input: ValrMarketOrderInput) {
    const pair = validatePair(input.pair);
    const side = validateSide(input.side);
    const baseAmount = input.baseAmount ? validatePositiveDecimal(input.baseAmount, 'INVALID_QUANTITY') : undefined;
    const quoteAmount = input.quoteAmount ? validatePositiveDecimal(input.quoteAmount, 'INVALID_AMOUNT') : undefined;
    if (!baseAmount && !quoteAmount) {
      throw new Error('MISSING_ORDER_AMOUNT');
    }
    const customerOrderId =
      validateOptionalIdentifier(input.customerOrderId, 'INVALID_CUSTOMER_ORDER_ID') ||
      `AQX-MKT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const body: Record<string, unknown> = {
      pair,
      side,
      customerOrderId,
      ...(baseAmount ? { baseAmount } : {}),
      ...(quoteAmount ? { quoteAmount } : {}),
    };

    const { data } = await this.requestValr<Record<string, unknown>>('POST', '/v1/orders/market', { body });
    return {
      provider: 'VALR',
      orderType: 'MARKET',
      pair,
      side,
      customerOrderId,
      id: data?.id ?? null,
      response: data,
      timestamp: new Date().toISOString(),
    };
  }

  async placeLimitOrder(input: ValrLimitOrderInput) {
    const pair = validatePair(input.pair);
    const side = validateSide(input.side);
    const quantity = validatePositiveDecimal(input.quantity, 'INVALID_QUANTITY');
    const price = validatePositiveDecimal(input.price, 'INVALID_PRICE');
    const allowedTif = new Set(['GTC', 'FOK', 'IOC']);
    const timeInForce = input.timeInForce && allowedTif.has(input.timeInForce) ? input.timeInForce : 'GTC';
    const customerOrderId =
      validateOptionalIdentifier(input.customerOrderId, 'INVALID_CUSTOMER_ORDER_ID') ||
      `AQX-LMT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const body: Record<string, unknown> = {
      pair,
      side,
      quantity,
      price,
      postOnly: Boolean(input.postOnly),
      timeInForce,
      customerOrderId,
    };

    const { data } = await this.requestValr<Record<string, unknown>>('POST', '/v1/orders/limit', { body });
    return {
      provider: 'VALR',
      orderType: 'LIMIT',
      pair,
      side,
      quantity,
      price,
      customerOrderId,
      id: data?.id ?? null,
      response: data,
      timestamp: new Date().toISOString(),
    };
  }

  async cancelOrder(orderId: string, pair: string) {
    const safeOrderId = validateOptionalIdentifier(orderId, 'INVALID_ORDER_ID');
    if (!safeOrderId) {
      throw new Error('INVALID_ORDER_ID');
    }
    const safePair = validatePair(pair);
    const { data } = await this.requestValr<Record<string, unknown>>('DELETE', '/v1/orders/order', {
      body: { orderId: safeOrderId, pair: safePair },
    });
    return {
      provider: 'VALR',
      cancelled: true,
      orderId: safeOrderId,
      pair: safePair,
      response: data,
      timestamp: new Date().toISOString(),
    };
  }

  async internalSubaccountTransfer(input: ValrInternalTransferInput) {
    const fromId = validateAccountId(input.fromId);
    const toId = validateAccountId(input.toId);
    if (fromId === toId) {
      throw new Error('INVALID_TRANSFER_ACCOUNTS');
    }
    const currencyCode = validateCurrencyCode(input.currencyCode);
    const amount = validatePositiveDecimal(input.amount, 'INVALID_AMOUNT');

    const body: Record<string, unknown> = {
      fromId,
      toId,
      currencyCode,
      amount,
      ...(input.allowBorrow !== undefined ? { allowBorrow: Boolean(input.allowBorrow) } : {}),
    };

    const { data } = await this.requestValr<Record<string, unknown>>(
      'POST',
      '/v1/account/subaccounts/transfer',
      { body }
    );
    return {
      provider: 'VALR',
      fromId,
      toId,
      currencyCode,
      amount,
      status: 'TRANSFERRED',
      response: data,
      timestamp: new Date().toISOString(),
    };
  }
}

export const valrService = new ValrService();
