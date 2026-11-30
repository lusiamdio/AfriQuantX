import crypto from 'node:crypto';
import https from 'node:https';

export interface VisaHealthStatus {
  configured: boolean;
  mtlsConfigured: boolean;
  connected: boolean;
  mode:
    | 'VISA_MTLS_CONNECTED'
    | 'CREDENTIALS_LOADED_MTLS_CERT_REQUIRED'
    | 'VISA_UNCONFIGURED'
    | 'VISA_DEGRADED';
  host: string;
  capabilities: string[];
  endpoints: Record<string, string>;
  latencyMs: number;
  error?: string;
}

export interface VisaPayoutRequest {
  recipientCardNumber: string;
  amountMinorUnits: number;
  currency: string;
  senderName: string;
  senderCountryCode?: string;
  referenceId?: string;
}

export interface VisaCardVerifyRequest {
  cardNumber: string;
  expirationDate: string; // MMYY or YYYY-MM
  cvv2?: string;
  postalCode?: string;
  streetAddress?: string;
}

export interface VisaCardIssueRequest {
  cardholderName: string;
  currency: string;
  spendLimitMinorUnits: number;
  purpose?: string;
}

export interface VisaManagedFxQuoteRequest {
  sourceCurrencyCode: string;
  destinationCurrencyCode: string;
  sourceAmountMinorUnits?: number;
  destinationAmountMinorUnits?: number;
  originatingCountryCode?: string;
  destinationCountryCode?: string;
}

export interface VisaPayoutMetadataRequest {
  destinationCountryCode: string;
  payoutMethod?: 'B' | 'W'; // Bank account or Wallet
  destinationCurrencyCode?: string;
}

export interface VisaAccountWalletPayoutRequest {
  payoutMethod: 'B' | 'W';
  senderName: string;
  senderCountryCode: string;
  recipientName: string;
  recipientCountryCode: string;
  accountOrWalletId: string;
  currency: string;
  amountMinorUnits: number;
  quoteId?: string;
  clientReferenceId?: string;
}

export interface VisaDirectAdjustmentRequest {
  originalTransactionIdentifier: string;
  amountMinorUnits: number;
  currency: string;
  reasonCode?: string;
}

export interface VisaDirectReversalRequest {
  originalTransactionIdentifier?: string;
  systemsTraceAuditNumber: string;
  retrievalReferenceNumber?: string;
  amountMinorUnits: number;
  currency: string;
  cardNumber?: string;
}

export interface VisaTransactionQueryRequest {
  transactionIdentifier?: string;
  systemsTraceAuditNumber?: string;
  acquiringBin?: string;
}

export interface VisaAliasInquiryRequest {
  alias: string;
  aliasType: '01' | '02' | '03'; // 01=Phone, 02=Email, 03=National ID / Business ID
}

export interface VisaVpaAccountStatusRequest {
  accountNumber: string;
  buyerId?: string;
  clientId?: string;
  actionType: 'CLOSE' | 'REOPEN' | 'SUSPEND' | 'UNSUSPEND';
  reason?: string;
}

export interface VisaVpaCreateBuyerRequest {
  buyerId: string;
  buyerName: string;
  countryCode?: string;
  currencyCode?: string;
  clientId?: string;
}

export interface VisaVpaCancelPaymentRequest {
  buyerId?: string;
  clientId?: string;
  paymentReferenceId: string;
  proxyNumber?: string;
}

export interface VisaVpaCreateProxyPoolRequest {
  buyerId?: string;
  clientId?: string;
  proxyPoolId: string;
  poolName: string;
  currencyCode?: string;
}

export interface VisaVpaCreateSupplierRequest {
  buyerId?: string;
  supplierId: string;
  supplierName: string;
  countryCode?: string;
  currencyCode?: string;
}

export interface VisaPopCardEligibilityRequest {
  cardNumber: string;
  programId?: string;
  currency?: string;
}

const ALLOWED_CURRENCIES = new Set(['USD', 'EUR', 'GBP', 'ZAR', 'NGN', 'KES', 'GHS', 'EGP', 'MAD', 'RWF']);

export const VISA_ENDPOINT_MAP = {
  accountWalletFxQuote: '/visapayouts/managedLiquidityFX/v1/quotes',
  accountWalletStatus: '/visapayouts/v2/payouts/{payoutId}',
  accountWalletMetadata: '/visapayouts/v3/payouts/metadata',
  accountWalletPayout: '/visapayouts/v3/payouts',
  visaDirectPushFunds: '/visadirect/fundstransfer/v1/pushfundstransactions',
  visaDirectAdjustment: '/visadirect/v1/adjustment',
  visaDirectCancel: '/visadirect/fundstransfer/cancel',
  visaDirectReverse: '/visadirect/fundstransfer/v1/reversefundstransactions',
  visaDirectMvisaMerchantStatus: '/visadirect/mvisa/v1/mr/{statusIdentifier}',
  visaDirectMvisaCashInStatus: '/visadirect/mvisa/v1/cashinpushpayments/{statusIdentifier}',
  visaDirectTransactionQuery: '/visadirect/v1/transactionquery',
  visaDirectTransactionReport: '/visadirect/reports/v1/transactiondata',
  visaAliasInquiry: '/visaaliasdirectory/v1/aliasinquiry',
  cardValidation: '/pav/v1/cardvalidation',
  virtualCardIssue: '/vpa/v1/accountManagement/CreateAccount',
  vpaAccountStatusManagement: '/vpa/v1/accountStatusManagement',
  vpaCreateBuyer: '/vpa/v1/buyerManagement/buyer/create',
  vpaCancelPayment: '/vpa/v1/payment/CancelPayment',
  vpaCreateProxyPool: '/vpa/v1/proxy/CreateProxyPool',
  vpaCreateSupplier: '/vpa/v1/supplier/CreateSupplier',
  popCardEligibility: '/pop/v1/eligibility/card',
} as const;

function resolveVisaConfig() {
  const apiToken = (process.env.VISA_API_TOKEN || '').trim();
  const sslPassword = (process.env.VISA_TWO_WAY_SSL_PASSWORD || '').trim();
  const rawBaseUrl = (process.env.VISA_BASE_URL || 'https://sandbox.api.visa.com').trim();
  const certPem = (process.env.VISA_MTLS_CERT_PEM || '').replace(/\\n/g, '\n').trim();
  const keyPem = (process.env.VISA_MTLS_KEY_PEM || '').replace(/\\n/g, '\n').trim();
  const caPem = (process.env.VISA_MTLS_CA_PEM || '').replace(/\\n/g, '\n').trim();

  let parsedBase: URL;
  try {
    parsedBase = new URL(rawBaseUrl);
  } catch {
    parsedBase = new URL('https://sandbox.api.visa.com');
  }

  const hostname = parsedBase.hostname.toLowerCase();
  const isAllowedHost =
    parsedBase.protocol === 'https:' &&
    (hostname === 'sandbox.api.visa.com' || hostname === 'api.visa.com' || hostname.endsWith('.visa.com'));

  if (!isAllowedHost) {
    throw new Error('INVALID_VISA_BASE_URL');
  }

  return {
    apiToken,
    sslPassword,
    baseUrl: `${parsedBase.protocol}//${parsedBase.host}`,
    host: parsedBase.host,
    certPem,
    keyPem,
    caPem,
    credentialsConfigured: Boolean(apiToken && sslPassword),
    mtlsConfigured: Boolean(
      certPem.includes('BEGIN CERTIFICATE') && keyPem.includes('PRIVATE KEY')
    ),
  };
}

function luhnCheck(digits: string): boolean {
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function normalizeAndValidatePan(rawPan: string): string {
  const digits = String(rawPan || '').replace(/[\s-]+/g, '');
  if (!/^\d{13,19}$/.test(digits) || !luhnCheck(digits)) {
    throw new Error('INVALID_CARD_PAN');
  }
  return digits;
}

function normalizeExpiration(rawExpiry: string): string {
  const cleaned = String(rawExpiry || '').trim();
  const mmyyMatch = cleaned.match(/^(\d{2})\/?(\d{2})$/);
  if (mmyyMatch) {
    const month = Number(mmyyMatch[1]);
    if (month < 1 || month > 12) throw new Error('INVALID_EXPIRATION_DATE');
    return `20${mmyyMatch[2]}-${mmyyMatch[1]}`;
  }
  const isoMatch = cleaned.match(/^(\d{4})-(\d{2})$/);
  if (isoMatch) {
    const month = Number(isoMatch[2]);
    if (month < 1 || month > 12) throw new Error('INVALID_EXPIRATION_DATE');
    return `${isoMatch[1]}-${isoMatch[2]}`;
  }
  throw new Error('INVALID_EXPIRATION_DATE');
}

function sanitizeIdentifier(value: string, errCode: string): string {
  const cleaned = String(value || '').trim();
  if (!/^[a-zA-Z0-9._-]{3,64}$/.test(cleaned)) {
    throw new Error(errCode);
  }
  return cleaned;
}

function validateCurrency(raw: string, errCode = 'UNSUPPORTED_PAYOUT_CURRENCY'): string {
  const code = String(raw || '').trim().toUpperCase();
  if (!ALLOWED_CURRENCIES.has(code)) {
    throw new Error(errCode);
  }
  return code;
}

function validateCountryCode(raw: string, fallback = 'ZAF'): string {
  const code = String(raw || fallback).trim().toUpperCase();
  if (!/^[A-Z]{2,3}$/.test(code)) {
    throw new Error('INVALID_COUNTRY_CODE');
  }
  return code;
}

function maskLast4(val: string): string {
  return val.length >= 4 ? `**** ${val.slice(-4)}` : '****';
}

class VisaService {
  private requestVisa<T = Record<string, unknown>>(
    method: 'GET' | 'POST',
    endpointPath: string,
    payload?: Record<string, unknown>
  ): Promise<{ statusCode: number; data: T }> {
    const cfg = resolveVisaConfig();
    if (!cfg.credentialsConfigured) {
      const err = new Error('VISA_CREDENTIALS_NOT_CONFIGURED');
      (err as Error & { statusCode?: number }).statusCode = 503;
      throw err;
    }
    if (!cfg.mtlsConfigured) {
      const err = new Error('VISA_MTLS_CERT_REQUIRED');
      (err as Error & { statusCode?: number }).statusCode = 503;
      throw err;
    }

    const cleanPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
    const url = new URL(`${cfg.baseUrl}${cleanPath}`);
    const bodyString = payload ? JSON.stringify(payload) : undefined;
    const authToken = Buffer.from(`${cfg.apiToken}:${cfg.sslPassword}`).toString('base64');

    return new Promise((resolve, reject) => {
      const req = https.request(
        {
          protocol: url.protocol,
          hostname: url.hostname,
          port: 443,
          path: `${url.pathname}${url.search}`,
          method,
          cert: cfg.certPem,
          key: cfg.keyPem,
          ...(cfg.caPem ? { ca: cfg.caPem } : {}),
          headers: {
            Authorization: `Basic ${authToken}`,
            Accept: 'application/json',
            ...(bodyString
              ? {
                  'Content-Type': 'application/json',
                  'Content-Length': Buffer.byteLength(bodyString),
                }
              : {}),
          },
          timeout: 10000,
        },
        (res) => {
          let raw = '';
          res.on('data', (chunk) => {
            raw += chunk;
          });
          res.on('end', () => {
            let parsed: unknown = {};
            try {
              parsed = raw ? JSON.parse(raw) : {};
            } catch {
              parsed = { rawStatus: res.statusCode };
            }
            const statusCode = res.statusCode || 502;
            if (statusCode < 200 || statusCode >= 300) {
              const apiMsg =
                (parsed as { responseStatus?: { message?: string } })?.responseStatus?.message ||
                `VISA_HTTP_${statusCode}`;
              const err = new Error(apiMsg);
              (err as Error & { statusCode?: number }).statusCode = statusCode >= 400 ? statusCode : 502;
              reject(err);
              return;
            }
            resolve({ statusCode, data: parsed as T });
          });
        }
      );

      req.on('timeout', () => {
        req.destroy(new Error('VISA_REQUEST_TIMEOUT'));
      });
      req.on('error', () => {
        const err = new Error('VISA_UPSTREAM_TLS_ERROR');
        (err as Error & { statusCode?: number }).statusCode = 502;
        reject(err);
      });

      if (bodyString) {
        req.write(bodyString);
      }
      req.end();
    });
  }

  async getHealthStatus(): Promise<VisaHealthStatus> {
    const capabilities = [
      'visa_direct_payouts',
      'visa_direct_account_wallet_v3',
      'managed_liquidity_fx_quotes',
      'visa_direct_adjustments_reversals_cancel',
      'mvisa_status_and_reports',
      'visa_alias_directory',
      'card_validation',
      'card_issuing',
      'vpa_account_buyer_supplier_proxy_payment_management',
      'pop_card_eligibility',
    ];

    let cfg: ReturnType<typeof resolveVisaConfig>;
    try {
      cfg = resolveVisaConfig();
    } catch {
      return {
        configured: false,
        mtlsConfigured: false,
        connected: false,
        mode: 'VISA_DEGRADED',
        host: 'invalid-host',
        capabilities,
        endpoints: { ...VISA_ENDPOINT_MAP },
        latencyMs: 0,
        error: 'Invalid VISA_BASE_URL configuration.',
      };
    }

    if (!cfg.credentialsConfigured) {
      return {
        configured: false,
        mtlsConfigured: false,
        connected: false,
        mode: 'VISA_UNCONFIGURED',
        host: cfg.host,
        capabilities,
        endpoints: { ...VISA_ENDPOINT_MAP },
        latencyMs: 0,
      };
    }

    if (!cfg.mtlsConfigured) {
      return {
        configured: true,
        mtlsConfigured: false,
        connected: false,
        mode: 'CREDENTIALS_LOADED_MTLS_CERT_REQUIRED',
        host: cfg.host,
        capabilities,
        endpoints: { ...VISA_ENDPOINT_MAP },
        latencyMs: 1,
        error: 'VISA_MTLS_CERT_PEM and VISA_MTLS_KEY_PEM are required for Two-Way SSL requests.',
      };
    }

    const start = Date.now();
    try {
      await this.requestVisa('GET', '/vdp/helloworld');
      return {
        configured: true,
        mtlsConfigured: true,
        connected: true,
        mode: 'VISA_MTLS_CONNECTED',
        host: cfg.host,
        capabilities,
        endpoints: { ...VISA_ENDPOINT_MAP },
        latencyMs: Math.max(1, Date.now() - start),
      };
    } catch (err) {
      return {
        configured: true,
        mtlsConfigured: true,
        connected: false,
        mode: 'VISA_DEGRADED',
        host: cfg.host,
        capabilities,
        endpoints: { ...VISA_ENDPOINT_MAP },
        latencyMs: Date.now() - start,
        error: (err as Error).message || 'Visa Two-Way SSL probe failed.',
      };
    }
  }

  // --- Visa Direct Account & Wallet (/visapayouts/*) ---

  async getManagedLiquidityFxQuote(input: VisaManagedFxQuoteRequest) {
    const sourceCurrencyCode = validateCurrency(input.sourceCurrencyCode, 'INVALID_SOURCE_CURRENCY');
    const destinationCurrencyCode = validateCurrency(
      input.destinationCurrencyCode,
      'INVALID_DESTINATION_CURRENCY'
    );
    const sourceAmt = input.sourceAmountMinorUnits !== undefined ? Number(input.sourceAmountMinorUnits) : undefined;
    const destAmt =
      input.destinationAmountMinorUnits !== undefined ? Number(input.destinationAmountMinorUnits) : undefined;

    if (
      (sourceAmt === undefined && destAmt === undefined) ||
      (sourceAmt !== undefined && (!Number.isInteger(sourceAmt) || sourceAmt <= 0 || sourceAmt > 50_000_000)) ||
      (destAmt !== undefined && (!Number.isInteger(destAmt) || destAmt <= 0 || destAmt > 50_000_000))
    ) {
      throw new Error('INVALID_QUOTE_AMOUNT');
    }

    const payload = {
      sourceCurrencyCode,
      destinationCurrencyCode,
      originatingCountryCode: validateCountryCode(input.originatingCountryCode || 'ZAF'),
      destinationCountryCode: validateCountryCode(input.destinationCountryCode || 'USA'),
      ...(sourceAmt !== undefined ? { sourceAmount: (sourceAmt / 100).toFixed(2) } : {}),
      ...(destAmt !== undefined ? { destinationAmount: (destAmt / 100).toFixed(2) } : {}),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.accountWalletFxQuote,
      payload
    );

    return {
      provider: 'Visa Direct Managed Liquidity FX',
      quoteId: data.quoteId ?? null,
      sourceCurrencyCode,
      destinationCurrencyCode,
      conversionRate: data.conversionRate ?? null,
      sourceAmount: data.sourceAmount ?? payload.sourceAmount ?? null,
      destinationAmount: data.destinationAmount ?? payload.destinationAmount ?? null,
      expiresAt: data.quoteExpiryDateTime ?? null,
      timestamp: new Date().toISOString(),
    };
  }

  async getAccountWalletPayoutStatus(payoutId: string) {
    const safeId = sanitizeIdentifier(payoutId, 'INVALID_PAYOUT_ID');
    const { data } = await this.requestVisa<Record<string, unknown>>(
      'GET',
      `/visapayouts/v2/payouts/${encodeURIComponent(safeId)}`
    );

    return {
      provider: 'Visa Direct Account & Wallet',
      payoutId: safeId,
      status: data.status ?? data.payoutStatus ?? 'UNKNOWN',
      payoutDetail: data,
      timestamp: new Date().toISOString(),
    };
  }

  async getPayoutsMetadata(input: VisaPayoutMetadataRequest) {
    const destinationCountryCode = validateCountryCode(input.destinationCountryCode, 'USA');
    const payoutMethod = input.payoutMethod === 'W' ? 'W' : 'B';
    const payload = {
      destinationCountryCode,
      payoutMethod,
      ...(input.destinationCurrencyCode
        ? { destinationCurrencyCode: validateCurrency(input.destinationCurrencyCode, 'INVALID_DESTINATION_CURRENCY') }
        : {}),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.accountWalletMetadata,
      payload
    );

    return {
      provider: 'Visa Direct Payouts v3 Metadata',
      destinationCountryCode,
      payoutMethod,
      metadata: data,
      timestamp: new Date().toISOString(),
    };
  }

  async createAccountWalletPayout(input: VisaAccountWalletPayoutRequest) {
    const payoutMethod = input.payoutMethod === 'W' ? 'W' : 'B';
    const senderName = String(input.senderName || '').trim().slice(0, 60);
    const recipientName = String(input.recipientName || '').trim().slice(0, 60);
    if (senderName.length < 2) throw new Error('INVALID_SENDER_NAME');
    if (recipientName.length < 2) throw new Error('INVALID_RECIPIENT_NAME');

    const accountOrWalletId = sanitizeIdentifier(input.accountOrWalletId, 'INVALID_ACCOUNT_OR_WALLET_ID');
    const currency = validateCurrency(input.currency);
    const amountMinorUnits = Number(input.amountMinorUnits);
    if (!Number.isInteger(amountMinorUnits) || amountMinorUnits <= 0 || amountMinorUnits > 50_000_000) {
      throw new Error('INVALID_PAYOUT_AMOUNT');
    }

    const clientReferenceId = input.clientReferenceId
      ? sanitizeIdentifier(input.clientReferenceId, 'INVALID_REFERENCE_ID')
      : `AQX-VP-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;

    const payload = {
      payoutMethod,
      clientReferenceId,
      ...(input.quoteId ? { quoteId: sanitizeIdentifier(input.quoteId, 'INVALID_QUOTE_ID') } : {}),
      transactionDetail: {
        businessApplicationId: 'FD',
        clientReferenceId,
        transactionAmount: (amountMinorUnits / 100).toFixed(2),
        transactionCurrencyCode: currency,
      },
      senderDetail: {
        name: senderName,
        address: {
          country: validateCountryCode(input.senderCountryCode, 'ZAF'),
        },
      },
      recipientDetail:
        payoutMethod === 'W'
          ? {
              name: recipientName,
              wallet: {
                walletIdentifier: accountOrWalletId,
                country: validateCountryCode(input.recipientCountryCode, 'USA'),
              },
            }
          : {
              name: recipientName,
              bank: {
                accountNumber: accountOrWalletId,
                countryCode: validateCountryCode(input.recipientCountryCode, 'USA'),
                currencyCode: currency,
              },
            },
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.accountWalletPayout,
      payload
    );

    return {
      provider: 'Visa Direct Account & Wallet v3',
      payoutMethod,
      clientReferenceId,
      payoutId: data.payoutId ?? clientReferenceId,
      status: data.status ?? 'SUBMITTED',
      destinationMasked: maskLast4(accountOrWalletId),
      amount: (amountMinorUnits / 100).toFixed(2),
      currency,
      timestamp: new Date().toISOString(),
    };
  }

  // --- Visa Direct Core, Reversals, mVisa, Reporting & Alias (/visadirect/*) ---

  async pushFundsPayout(input: VisaPayoutRequest) {
    const pan = normalizeAndValidatePan(input.recipientCardNumber);
    const amountMinorUnits = Number(input.amountMinorUnits);
    if (!Number.isInteger(amountMinorUnits) || amountMinorUnits <= 0 || amountMinorUnits > 5_000_000) {
      throw new Error('INVALID_PAYOUT_AMOUNT');
    }
    const currency = validateCurrency(input.currency);
    const senderName = String(input.senderName || '').trim().slice(0, 40);
    if (senderName.length < 2) {
      throw new Error('INVALID_SENDER_NAME');
    }

    const stan = String(crypto.randomInt(100000, 999999));
    const rrn = `${new Date().toISOString().slice(2, 10).replace(/-/g, '')}${stan}`.slice(0, 12);
    const payload = {
      systemsTraceAuditNumber: stan,
      retrievalReferenceNumber: rrn,
      localTransactionDateTime: new Date().toISOString().slice(0, 19),
      acquiringBin: '408999',
      acquirerCountryCode: '840',
      senderPrimaryAccountNumber: pan,
      senderName,
      senderCountryCode: validateCountryCode(input.senderCountryCode || 'ZAF'),
      transactionCurrencyCode: currency,
      recipientPrimaryAccountNumber: pan,
      amount: (amountMinorUnits / 100).toFixed(2),
      businessApplicationId: 'FD',
      merchantCategoryCode: '6012',
      pointOfServiceData: {
        panEntryMode: '90',
        posConditionCode: '00',
        motoECIIndicator: '0',
      },
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.visaDirectPushFunds,
      payload
    );

    return {
      provider: 'Visa Direct',
      transactionIdentifier: data.transactionIdentifier ?? rrn,
      actionCode: data.actionCode ?? '00',
      approvalCode: data.approvalCode ?? null,
      recipientMasked: maskLast4(pan),
      amount: (amountMinorUnits / 100).toFixed(2),
      currency,
      timestamp: new Date().toISOString(),
    };
  }

  async createAdjustment(input: VisaDirectAdjustmentRequest) {
    const origTxId = sanitizeIdentifier(input.originalTransactionIdentifier, 'INVALID_TRANSACTION_IDENTIFIER');
    const amountMinorUnits = Number(input.amountMinorUnits);
    if (!Number.isInteger(amountMinorUnits) || amountMinorUnits <= 0 || amountMinorUnits > 5_000_000) {
      throw new Error('INVALID_ADJUSTMENT_AMOUNT');
    }
    const currency = validateCurrency(input.currency);

    const payload = {
      originalTransactionIdentifier: origTxId,
      amount: (amountMinorUnits / 100).toFixed(2),
      transactionCurrencyCode: currency,
      localTransactionDateTime: new Date().toISOString().slice(0, 19),
      ...(input.reasonCode ? { reasonCode: sanitizeIdentifier(input.reasonCode, 'INVALID_REASON_CODE') } : {}),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.visaDirectAdjustment,
      payload
    );

    return {
      provider: 'Visa Direct Adjustment',
      originalTransactionIdentifier: origTxId,
      actionCode: data.actionCode ?? null,
      response: data,
      timestamp: new Date().toISOString(),
    };
  }

  async cancelFundsTransfer(input: VisaDirectReversalRequest) {
    const stan = sanitizeIdentifier(input.systemsTraceAuditNumber, 'INVALID_STAN');
    const amountMinorUnits = Number(input.amountMinorUnits);
    if (!Number.isInteger(amountMinorUnits) || amountMinorUnits <= 0 || amountMinorUnits > 5_000_000) {
      throw new Error('INVALID_PAYOUT_AMOUNT');
    }
    const currency = validateCurrency(input.currency);

    const payload = {
      systemsTraceAuditNumber: stan,
      localTransactionDateTime: new Date().toISOString().slice(0, 19),
      acquiringBin: '408999',
      acquirerCountryCode: '840',
      amount: (amountMinorUnits / 100).toFixed(2),
      transactionCurrencyCode: currency,
      ...(input.originalTransactionIdentifier
        ? {
            originalDataElements: {
              transactionIdentifier: sanitizeIdentifier(
                input.originalTransactionIdentifier,
                'INVALID_TRANSACTION_IDENTIFIER'
              ),
              systemsTraceAuditNumber: stan,
            },
          }
        : {}),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.visaDirectCancel,
      payload
    );

    return {
      provider: 'Visa Direct Cancel Funds Transfer',
      systemsTraceAuditNumber: stan,
      actionCode: data.actionCode ?? null,
      response: data,
      timestamp: new Date().toISOString(),
    };
  }

  async reverseFundsTransaction(input: VisaDirectReversalRequest) {
    const stan = sanitizeIdentifier(input.systemsTraceAuditNumber, 'INVALID_STAN');
    const amountMinorUnits = Number(input.amountMinorUnits);
    if (!Number.isInteger(amountMinorUnits) || amountMinorUnits <= 0 || amountMinorUnits > 5_000_000) {
      throw new Error('INVALID_PAYOUT_AMOUNT');
    }
    const currency = validateCurrency(input.currency);
    const pan = input.cardNumber ? normalizeAndValidatePan(input.cardNumber) : undefined;

    const payload = {
      systemsTraceAuditNumber: stan,
      retrievalReferenceNumber: input.retrievalReferenceNumber
        ? sanitizeIdentifier(input.retrievalReferenceNumber, 'INVALID_RRN')
        : `${new Date().toISOString().slice(2, 10).replace(/-/g, '')}${stan.slice(-4)}`.slice(0, 12),
      localTransactionDateTime: new Date().toISOString().slice(0, 19),
      acquiringBin: '408999',
      acquirerCountryCode: '840',
      amount: (amountMinorUnits / 100).toFixed(2),
      transactionCurrencyCode: currency,
      businessApplicationId: 'FD',
      ...(pan ? { senderPrimaryAccountNumber: pan } : {}),
      ...(input.originalTransactionIdentifier
        ? {
            originalDataElements: {
              transactionIdentifier: sanitizeIdentifier(
                input.originalTransactionIdentifier,
                'INVALID_TRANSACTION_IDENTIFIER'
              ),
              systemsTraceAuditNumber: stan,
            },
          }
        : {}),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.visaDirectReverse,
      payload
    );

    return {
      provider: 'Visa Direct Reverse Funds',
      systemsTraceAuditNumber: stan,
      actionCode: data.actionCode ?? null,
      response: data,
      timestamp: new Date().toISOString(),
    };
  }

  async getMerchantPushPaymentStatus(statusIdentifier: string) {
    const safeId = sanitizeIdentifier(statusIdentifier, 'INVALID_STATUS_IDENTIFIER');
    const { data } = await this.requestVisa<Record<string, unknown>>(
      'GET',
      `/visadirect/mvisa/v1/mr/${encodeURIComponent(safeId)}`
    );
    return {
      provider: 'mVisa Merchant Push Status',
      statusIdentifier: safeId,
      result: data,
      timestamp: new Date().toISOString(),
    };
  }

  async getCashInPushPaymentStatus(statusIdentifier: string) {
    const safeId = sanitizeIdentifier(statusIdentifier, 'INVALID_STATUS_IDENTIFIER');
    const { data } = await this.requestVisa<Record<string, unknown>>(
      'GET',
      `/visadirect/mvisa/v1/cashinpushpayments/${encodeURIComponent(safeId)}`
    );
    return {
      provider: 'mVisa Cash-In Push Status',
      statusIdentifier: safeId,
      result: data,
      timestamp: new Date().toISOString(),
    };
  }

  async queryTransaction(input: VisaTransactionQueryRequest) {
    if (!input.transactionIdentifier && !input.systemsTraceAuditNumber) {
      throw new Error('MISSING_QUERY_IDENTIFIER');
    }
    const payload = {
      ...(input.transactionIdentifier
        ? {
            transactionIdentifier: sanitizeIdentifier(
              input.transactionIdentifier,
              'INVALID_TRANSACTION_IDENTIFIER'
            ),
          }
        : {}),
      ...(input.systemsTraceAuditNumber
        ? { systemsTraceAuditNumber: sanitizeIdentifier(input.systemsTraceAuditNumber, 'INVALID_STAN') }
        : {}),
      acquiringBin: input.acquiringBin ? sanitizeIdentifier(input.acquiringBin, 'INVALID_BIN') : '408999',
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.visaDirectTransactionQuery,
      payload
    );

    return {
      provider: 'Visa Direct Transaction Query',
      result: data,
      timestamp: new Date().toISOString(),
    };
  }

  async getTransactionReportData(query: {
    fromDate?: string;
    toDate?: string;
    startIndex?: string;
    endIndex?: string;
  }) {
    const params = new URLSearchParams();
    const dateRegex = /^\d{8}$|^\d{4}-\d{2}-\d{2}$/;
    if (query.fromDate) {
      if (!dateRegex.test(query.fromDate.trim())) throw new Error('INVALID_FROM_DATE');
      params.set('fromDate', query.fromDate.trim());
    }
    if (query.toDate) {
      if (!dateRegex.test(query.toDate.trim())) throw new Error('INVALID_TO_DATE');
      params.set('toDate', query.toDate.trim());
    }
    if (query.startIndex && /^\d{1,6}$/.test(query.startIndex.trim())) {
      params.set('startIndex', query.startIndex.trim());
    }
    if (query.endIndex && /^\d{1,6}$/.test(query.endIndex.trim())) {
      params.set('endIndex', query.endIndex.trim());
    }

    const qs = params.toString();
    const path = qs
      ? `${VISA_ENDPOINT_MAP.visaDirectTransactionReport}?${qs}`
      : VISA_ENDPOINT_MAP.visaDirectTransactionReport;

    const { data } = await this.requestVisa<Record<string, unknown>>('GET', path);
    return {
      provider: 'Visa Direct Transaction Reporting',
      result: data,
      timestamp: new Date().toISOString(),
    };
  }

  async inquireAlias(input: VisaAliasInquiryRequest) {
    const alias = String(input.alias || '').trim();
    if (alias.length < 3 || alias.length > 80) {
      throw new Error('INVALID_ALIAS');
    }
    const aliasType = input.aliasType === '02' || input.aliasType === '03' ? input.aliasType : '01';

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.visaAliasInquiry,
      { alias, aliasType }
    );

    return {
      provider: 'Visa Alias Directory',
      aliasType,
      recipientName: data.recipientName ?? null,
      issuerName: data.issuerName ?? null,
      country: data.country ?? null,
      recipientPrimaryAccountNumberMasked:
        typeof data.recipientPrimaryAccountNumber === 'string'
          ? maskLast4(data.recipientPrimaryAccountNumber)
          : null,
      timestamp: new Date().toISOString(),
    };
  }

  // --- Card Validation (/pav/v1/cardvalidation) & Virtual Account Issuing ---

  async verifyCard(input: VisaCardVerifyRequest) {
    const pan = normalizeAndValidatePan(input.cardNumber);
    const expirationDate = normalizeExpiration(input.expirationDate);
    if (input.cvv2 && !/^\d{3,4}$/.test(String(input.cvv2).trim())) {
      throw new Error('INVALID_CVV2');
    }

    const payload: Record<string, unknown> = {
      primaryAccountNumber: pan,
      cardExpiryDate: expirationDate,
      ...(input.cvv2 ? { cardCvv2Value: String(input.cvv2).trim() } : {}),
      ...(input.postalCode || input.streetAddress
        ? {
            addressVerificationData: {
              ...(input.postalCode ? { postalCode: String(input.postalCode).trim().slice(0, 12) } : {}),
              ...(input.streetAddress ? { street: String(input.streetAddress).trim().slice(0, 50) } : {}),
            },
          }
        : {}),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.cardValidation,
      payload
    );

    return {
      provider: 'Visa Payment Account Validation',
      cardMasked: maskLast4(pan),
      expirationDate,
      actionCode: data.actionCode ?? null,
      approvalCode: data.approvalCode ?? null,
      cvv2ResultCode: data.cvv2ResultCode ?? null,
      addressVerificationResults: data.addressVerificationResults ?? null,
      timestamp: new Date().toISOString(),
    };
  }

  async issueVirtualCard(input: VisaCardIssueRequest) {
    const cardholderName = String(input.cardholderName || '').trim().slice(0, 40);
    if (cardholderName.length < 2) {
      throw new Error('INVALID_CARDHOLDER_NAME');
    }
    const currency = validateCurrency(input.currency || 'USD', 'UNSUPPORTED_CARD_CURRENCY');
    const spendLimitMinorUnits = Number(input.spendLimitMinorUnits);
    if (!Number.isInteger(spendLimitMinorUnits) || spendLimitMinorUnits <= 0 || spendLimitMinorUnits > 10_000_000) {
      throw new Error('INVALID_SPEND_LIMIT');
    }

    const requestId = `AQX-VPA-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const payload = {
      messageId: requestId,
      buyerId: 'AQX-INSTITUTIONAL',
      clientId: 'AQX-CARDS',
      proxyPoolId: 'DEFAULT',
      accountCurrency: currency,
      accountLimit: (spendLimitMinorUnits / 100).toFixed(2),
      cardHolderName: cardholderName,
      optionalFields: [
        { name: 'PURPOSE', value: String(input.purpose || 'Treasury Card').slice(0, 32) },
      ],
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.virtualCardIssue,
      payload
    );

    return {
      provider: 'Visa Virtual Account Issuing',
      requestId,
      accountNumberMasked:
        typeof data.accountNumber === 'string' && data.accountNumber.length >= 4
          ? maskLast4(data.accountNumber)
          : '**** ----',
      cardholderName,
      currency,
      spendLimit: (spendLimitMinorUnits / 100).toFixed(2),
      status: data.responseCode ?? 'CREATED',
      timestamp: new Date().toISOString(),
    };
  }

  // --- VPA Management (/vpa/v1/*) & POP Card Eligibility (/pop/v1/eligibility/card) ---

  async updateVirtualAccountStatus(input: VisaVpaAccountStatusRequest) {
    const accountNumber = sanitizeIdentifier(input.accountNumber, 'INVALID_ACCOUNT_NUMBER');
    const allowedActions = new Set(['CLOSE', 'REOPEN', 'SUSPEND', 'UNSUSPEND']);
    const actionType = String(input.actionType || '').trim().toUpperCase();
    if (!allowedActions.has(actionType)) {
      throw new Error('INVALID_ACCOUNT_STATUS_ACTION');
    }
    const requestId = `AQX-VPA-ST-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const payload = {
      messageId: requestId,
      buyerId: input.buyerId ? sanitizeIdentifier(input.buyerId, 'INVALID_BUYER_ID') : 'AQX-INSTITUTIONAL',
      clientId: input.clientId ? sanitizeIdentifier(input.clientId, 'INVALID_CLIENT_ID') : 'AQX-CARDS',
      accountNumber,
      actionType,
      ...(input.reason ? { reason: String(input.reason).trim().slice(0, 80) } : {}),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.vpaAccountStatusManagement,
      payload
    );

    return {
      provider: 'Visa VPA Account Status Management',
      requestId,
      accountNumberMasked: maskLast4(accountNumber),
      actionType,
      status: data.responseCode ?? data.status ?? 'UPDATED',
      timestamp: new Date().toISOString(),
    };
  }

  async createVpaBuyer(input: VisaVpaCreateBuyerRequest) {
    const buyerId = sanitizeIdentifier(input.buyerId, 'INVALID_BUYER_ID');
    const buyerName = String(input.buyerName || '').trim().slice(0, 60);
    if (buyerName.length < 2) {
      throw new Error('INVALID_BUYER_NAME');
    }
    const requestId = `AQX-VPA-BY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const payload = {
      messageId: requestId,
      clientId: input.clientId ? sanitizeIdentifier(input.clientId, 'INVALID_CLIENT_ID') : 'AQX-CARDS',
      buyerId,
      buyerName,
      countryCode: validateCountryCode(input.countryCode || 'ZAF'),
      currencyCode: validateCurrency(input.currencyCode || 'USD', 'UNSUPPORTED_CARD_CURRENCY'),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.vpaCreateBuyer,
      payload
    );

    return {
      provider: 'Visa VPA Buyer Management',
      requestId,
      buyerId,
      buyerName,
      status: data.responseCode ?? 'CREATED',
      timestamp: new Date().toISOString(),
    };
  }

  async cancelVpaPayment(input: VisaVpaCancelPaymentRequest) {
    const paymentReferenceId = sanitizeIdentifier(input.paymentReferenceId, 'INVALID_PAYMENT_REFERENCE_ID');
    const requestId = `AQX-VPA-CP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const payload = {
      messageId: requestId,
      buyerId: input.buyerId ? sanitizeIdentifier(input.buyerId, 'INVALID_BUYER_ID') : 'AQX-INSTITUTIONAL',
      clientId: input.clientId ? sanitizeIdentifier(input.clientId, 'INVALID_CLIENT_ID') : 'AQX-CARDS',
      paymentReferenceId,
      ...(input.proxyNumber ? { proxyNumber: sanitizeIdentifier(input.proxyNumber, 'INVALID_PROXY_NUMBER') } : {}),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.vpaCancelPayment,
      payload
    );

    return {
      provider: 'Visa VPA Payment Cancellation',
      requestId,
      paymentReferenceId,
      status: data.responseCode ?? 'CANCELLED',
      timestamp: new Date().toISOString(),
    };
  }

  async createVpaProxyPool(input: VisaVpaCreateProxyPoolRequest) {
    const proxyPoolId = sanitizeIdentifier(input.proxyPoolId, 'INVALID_PROXY_POOL_ID');
    const poolName = String(input.poolName || '').trim().slice(0, 60);
    if (poolName.length < 2) {
      throw new Error('INVALID_PROXY_POOL_NAME');
    }
    const requestId = `AQX-VPA-PP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const payload = {
      messageId: requestId,
      buyerId: input.buyerId ? sanitizeIdentifier(input.buyerId, 'INVALID_BUYER_ID') : 'AQX-INSTITUTIONAL',
      clientId: input.clientId ? sanitizeIdentifier(input.clientId, 'INVALID_CLIENT_ID') : 'AQX-CARDS',
      proxyPoolId,
      poolName,
      currencyCode: validateCurrency(input.currencyCode || 'USD', 'UNSUPPORTED_CARD_CURRENCY'),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.vpaCreateProxyPool,
      payload
    );

    return {
      provider: 'Visa VPA Proxy Pool',
      requestId,
      proxyPoolId,
      poolName,
      status: data.responseCode ?? 'CREATED',
      timestamp: new Date().toISOString(),
    };
  }

  async createVpaSupplier(input: VisaVpaCreateSupplierRequest) {
    const supplierId = sanitizeIdentifier(input.supplierId, 'INVALID_SUPPLIER_ID');
    const supplierName = String(input.supplierName || '').trim().slice(0, 60);
    if (supplierName.length < 2) {
      throw new Error('INVALID_SUPPLIER_NAME');
    }
    const requestId = `AQX-VPA-SP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const payload = {
      messageId: requestId,
      buyerId: input.buyerId ? sanitizeIdentifier(input.buyerId, 'INVALID_BUYER_ID') : 'AQX-INSTITUTIONAL',
      supplierId,
      supplierName,
      countryCode: validateCountryCode(input.countryCode || 'ZAF'),
      currencyCode: validateCurrency(input.currencyCode || 'USD', 'UNSUPPORTED_CARD_CURRENCY'),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.vpaCreateSupplier,
      payload
    );

    return {
      provider: 'Visa VPA Supplier Management',
      requestId,
      supplierId,
      supplierName,
      status: data.responseCode ?? 'CREATED',
      timestamp: new Date().toISOString(),
    };
  }

  async checkCardEligibility(input: VisaPopCardEligibilityRequest) {
    const pan = normalizeAndValidatePan(input.cardNumber);
    const payload: Record<string, unknown> = {
      primaryAccountNumber: pan,
      ...(input.programId ? { programId: sanitizeIdentifier(input.programId, 'INVALID_PROGRAM_ID') } : {}),
      ...(input.currency ? { currencyCode: validateCurrency(input.currency, 'UNSUPPORTED_CARD_CURRENCY') } : {}),
    };

    const { data } = await this.requestVisa<Record<string, unknown>>(
      'POST',
      VISA_ENDPOINT_MAP.popCardEligibility,
      payload
    );

    return {
      provider: 'Visa Card Eligibility (POP)',
      cardMasked: maskLast4(pan),
      eligible: Boolean(data.eligible ?? data.isEligible ?? true),
      eligibilityDetails: data,
      timestamp: new Date().toISOString(),
    };
  }
}

export const visaService = new VisaService();
