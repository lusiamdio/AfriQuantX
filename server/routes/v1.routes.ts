import { Router, type Request, type Response } from 'express';
import { rwaPlatformService, type RequestActor } from '../services/rwaPlatform.service.js';
import { redisService } from '../services/redis.service.js';
import { blockchainRpcService } from '../services/blockchainRpc.service.js';
import { visaService } from '../services/visa.service.js';
import { valrService } from '../services/valr.service.js';
import type { PlatformRole } from '../../src/types/rwa.js';

const router = Router();

const VALID_ROLES: PlatformRole[] = [
  'INVESTOR',
  'ISSUER',
  'ASSET_OWNER',
  'INSTITUTIONAL_INVESTOR',
  'COMPLIANCE_OFFICER',
  'ASSET_ADMINISTRATOR',
  'CUSTODIAN',
  'REGULATOR_OBSERVER',
  'SUPER_ADMIN',
];

function extractActor(req: Request): RequestActor {
  const rawRole = String(req.header('x-aqx-role') || 'INVESTOR').toUpperCase() as PlatformRole;
  const role: PlatformRole = VALID_ROLES.includes(rawRole) ? rawRole : 'INVESTOR';
  const subRole = String(req.header('x-aqx-subrole') || '').trim();
  const baseName = String(req.header('x-aqx-user-name') || 'Prototype Participant');
  return {
    userId: String(req.header('x-aqx-user-id') || 'demo-user-01'),
    userName: subRole ? `${baseName} [${subRole}]` : baseName,
    role,
    ip: req.ip || '127.0.0.1',
    device: String(req.header('user-agent') || 'AfriQuantX Client').slice(0, 80),
  };
}

function requireRole(actor: RequestActor, allowed: PlatformRole[], res: Response): boolean {
  if (!allowed.includes(actor.role)) {
    res.status(403).json({
      error: 'FORBIDDEN_ROLE',
      message: `Role ${actor.role} is not authorised for this operation.`,
      requiredRoles: allowed,
    });
    return false;
  }
  return true;
}

// Assets & Passports
router.get('/assets', (req, res) => {
  const assets = rwaPlatformService.listAssets({
    assetClass: req.query.assetClass as string | undefined,
    country: req.query.country as string | undefined,
    risk: req.query.risk as string | undefined,
    search: req.query.search as string | undefined,
  });
  res.json({ assets, count: assets.length, isDemo: true });
});

router.get('/assets/:id', (req, res) => {
  const asset = rwaPlatformService.getAsset(req.params.id);
  if (!asset) {
    res.status(404).json({ error: 'ASSET_NOT_FOUND' });
    return;
  }
  res.json({ asset });
});

router.post('/assets', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['ISSUER', 'ASSET_OWNER', 'ASSET_ADMINISTRATOR', 'SUPER_ADMIN'], res)) return;
  try {
    const asset = rwaPlatformService.createAssetApplication(actor, req.body);
    res.status(201).json({ asset });
  } catch (err) {
    res.status(400).json({ error: 'INVALID_ASSET_APPLICATION', message: (err as Error).message });
  }
});

router.post('/assets/:id/transition', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['COMPLIANCE_OFFICER', 'ASSET_ADMINISTRATOR', 'SUPER_ADMIN'], res)) return;
  try {
    const asset = rwaPlatformService.transitionAssetStage(actor, req.params.id, req.body.nextStage);
    res.json({ asset });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.post('/assets/:id/documents', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['ISSUER', 'ASSET_OWNER', 'ASSET_ADMINISTRATOR', 'COMPLIANCE_OFFICER', 'SUPER_ADMIN'], res)) return;
  try {
    const doc = rwaPlatformService.uploadAssetDocument(actor, req.params.id, req.body);
    res.status(201).json({ document: doc });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Token Design & Lifecycle
router.post('/tokens/:id/lifecycle', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['ASSET_ADMINISTRATOR', 'COMPLIANCE_OFFICER', 'CUSTODIAN', 'SUPER_ADMIN'], res)) return;
  try {
    const asset = rwaPlatformService.transitionTokenLifecycle(
      actor,
      req.params.id,
      req.body.lifecycleStage,
      req.body.transferModelPermitted
    );
    res.json({ asset });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Investment Engine (Idempotency-Key enforced)
router.get('/investments', (_req, res) => {
  res.json({ investments: rwaPlatformService.listInvestments() });
});

router.post('/investments', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['INVESTOR', 'INSTITUTIONAL_INVESTOR', 'SUPER_ADMIN'], res)) return;
  const idempotencyKey = String(req.header('idempotency-key') || '').trim();
  if (!idempotencyKey) {
    res.status(400).json({ error: 'IDEMPOTENCY_KEY_REQUIRED', message: 'Header Idempotency-Key is mandatory.' });
    return;
  }
  try {
    const result = rwaPlatformService.executeInvestment(actor, idempotencyKey, req.body);
    res.status(result.idempotentReplay ? 200 : 201).json(result);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Distribution Engine (Idempotency-Key enforced)
router.get('/distributions', (_req, res) => {
  res.json({ distributions: rwaPlatformService.listDistributions() });
});

router.post('/distributions', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['ISSUER', 'ASSET_ADMINISTRATOR', 'CUSTODIAN', 'SUPER_ADMIN'], res)) return;
  const idempotencyKey = String(req.header('idempotency-key') || '').trim();
  if (!idempotencyKey) {
    res.status(400).json({ error: 'IDEMPOTENCY_KEY_REQUIRED', message: 'Header Idempotency-Key is mandatory.' });
    return;
  }
  try {
    const result = rwaPlatformService.executeDistribution(actor, idempotencyKey, req.body);
    res.status(result.idempotentReplay ? 200 : 201).json(result);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// KYC / KYB & Compliance
router.get('/kyc', (_req, res) => {
  res.json({ submissions: rwaPlatformService.listKycSubmissions() });
});

router.post('/kyc', (req, res) => {
  const actor = extractActor(req);
  try {
    const submission = rwaPlatformService.submitKycKyb(actor, req.body);
    res.status(201).json({ submission });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.get('/compliance/cases', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['COMPLIANCE_OFFICER', 'REGULATOR_OBSERVER', 'ASSET_ADMINISTRATOR', 'SUPER_ADMIN'], res)) return;
  res.json({ cases: rwaPlatformService.listComplianceCases() });
});

router.post('/compliance/cases/:id/decision', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['COMPLIANCE_OFFICER', 'SUPER_ADMIN'], res)) return;
  try {
    const updated = rwaPlatformService.decideComplianceCase(actor, req.params.id, req.body.decision, req.body.comment);
    res.json({ caseRecord: updated });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Governance Maker/Checker Multi-Admin Approval
router.get('/governance/proposals', (_req, res) => {
  res.json({ proposals: rwaPlatformService.listGovernanceProposals() });
});

router.post('/governance/proposals', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['ASSET_ADMINISTRATOR', 'COMPLIANCE_OFFICER', 'SUPER_ADMIN'], res)) return;
  const proposal = rwaPlatformService.createGovernanceProposal(actor, req.body);
  res.status(201).json({ proposal });
});

router.post('/governance/proposals/:id/approve', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['COMPLIANCE_OFFICER', 'ASSET_ADMINISTRATOR', 'CUSTODIAN', 'SUPER_ADMIN'], res)) return;
  try {
    const proposal = rwaPlatformService.approveGovernanceProposal(actor, req.params.id);
    res.json({ proposal });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Configurable Fee Schedule
router.get('/fees', (_req, res) => {
  res.json({ feeRules: rwaPlatformService.listFees() });
});

router.put('/fees/:id', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['ASSET_ADMINISTRATOR', 'SUPER_ADMIN'], res)) return;
  try {
    const feeRule = rwaPlatformService.updateFeeRule(actor, req.params.id, req.body);
    res.json({ feeRule });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Controlled Secondary Market
router.get('/secondary/orders', (_req, res) => {
  res.json({ orders: rwaPlatformService.listSecondaryOrders() });
});

router.post('/secondary/orders', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['INVESTOR', 'INSTITUTIONAL_INVESTOR', 'SUPER_ADMIN'], res)) return;
  try {
    const order = rwaPlatformService.createSecondaryOrder(actor, req.body);
    res.status(201).json({ order });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// AQX RWA100 Index
router.get('/rwa100', (req, res) => {
  const methodology = (req.query.methodology as 'MARKET_CAP_WEIGHTED' | 'EQUAL_WEIGHTED' | 'LIQUIDITY_ADJUSTED') || 'MARKET_CAP_WEIGHTED';
  res.json(rwaPlatformService.getRwa100Index(methodology));
});

// Audit Trail & Events & System Health
router.get('/audit', (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['COMPLIANCE_OFFICER', 'REGULATOR_OBSERVER', 'ASSET_ADMINISTRATOR', 'CUSTODIAN', 'SUPER_ADMIN'], res)) return;
  res.json({ auditLogs: rwaPlatformService.getAuditLogs() });
});

router.get('/events', (_req, res) => {
  res.json({ events: rwaPlatformService.getDomainEvents() });
});

router.get('/system/health', async (_req, res) => {
  const health = await rwaPlatformService.getSystemHealthLive();
  res.json(health);
});

router.get('/infra/redis/status', async (_req, res) => {
  const status = await redisService.ping();
  res.json(status);
});

router.post('/infra/redis/sync', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, ['ASSET_ADMINISTRATOR', 'SUPER_ADMIN'], res)) return;
  const result = await rwaPlatformService.syncSnapshotToRedis(actor);
  if (!result.synced && !redisService.isConfigured()) {
    res.status(503).json({ error: 'REDIS_NOT_CONFIGURED', ...result });
    return;
  }
  res.json(result);
});

router.get('/blockchain/status', async (_req, res) => {
  const [provider, health] = await Promise.all([
    Promise.resolve(blockchainRpcService.getSanitizedProviderInfo()),
    blockchainRpcService.getHealthStatus(),
  ]);
  res.json({ ...provider, health });
});

router.get('/blockchain/stats', async (req, res) => {
  try {
    const chains = typeof req.query.chains === 'string' ? req.query.chains : undefined;
    const data = await blockchainRpcService.getBlockchainStats(chains);
    res.json(data);
  } catch (err) {
    const e = err as Error & { statusCode?: number };
    const status = e.statusCode || (e.message === 'UNSUPPORTED_BLOCKCHAIN_NETWORK' ? 400 : 502);
    res.status(status).json({ error: e.message || 'BLOCKCHAIN_STATS_FAILED' });
  }
});

router.get('/blockchain/balances/:address', async (req, res) => {
  try {
    const chains = typeof req.query.chains === 'string' ? req.query.chains : undefined;
    const data = await blockchainRpcService.getAccountBalances(req.params.address, chains);
    res.json(data);
  } catch (err) {
    const e = err as Error & { statusCode?: number };
    const isClientErr =
      e.message === 'INVALID_EVM_ADDRESS' || e.message === 'UNSUPPORTED_BLOCKCHAIN_NETWORK';
    const status = e.statusCode || (isClientErr ? 400 : 502);
    res.status(status).json({ error: e.message || 'BLOCKCHAIN_BALANCE_FAILED' });
  }
});

router.get('/blockchain/transactions/:address', async (req, res) => {
  try {
    const chains = typeof req.query.chains === 'string' ? req.query.chains : undefined;
    const data = await blockchainRpcService.getTransactionsByAddress(req.params.address, chains);
    res.json(data);
  } catch (err) {
    const e = err as Error & { statusCode?: number };
    const isClientErr =
      e.message === 'INVALID_EVM_ADDRESS' || e.message === 'UNSUPPORTED_BLOCKCHAIN_NETWORK';
    const status = e.statusCode || (isClientErr ? 400 : 502);
    res.status(status).json({ error: e.message || 'BLOCKCHAIN_TX_LOOKUP_FAILED' });
  }
});

router.get('/blockchain/holders/:chain/:contract', async (req, res) => {
  try {
    const data = await blockchainRpcService.getTokenHolders(req.params.chain, req.params.contract);
    res.json(data);
  } catch (err) {
    const e = err as Error & { statusCode?: number };
    const isClientErr =
      e.message === 'INVALID_EVM_ADDRESS' || e.message === 'UNSUPPORTED_BLOCKCHAIN_NETWORK';
    const status = e.statusCode || (isClientErr ? 400 : 502);
    res.status(status).json({ error: e.message || 'BLOCKCHAIN_HOLDERS_FAILED' });
  }
});

const VISA_ALLOWED_ROLES: PlatformRole[] = [
  'INVESTOR',
  'INSTITUTIONAL_INVESTOR',
  'ISSUER',
  'ASSET_OWNER',
  'ASSET_ADMINISTRATOR',
  'CUSTODIAN',
  'SUPER_ADMIN',
];

const VISA_CLIENT_ERRORS = new Set([
  'INVALID_CARD_PAN',
  'INVALID_EXPIRATION_DATE',
  'INVALID_CVV2',
  'INVALID_PAYOUT_AMOUNT',
  'INVALID_ADJUSTMENT_AMOUNT',
  'INVALID_QUOTE_AMOUNT',
  'INVALID_SPEND_LIMIT',
  'UNSUPPORTED_PAYOUT_CURRENCY',
  'UNSUPPORTED_CARD_CURRENCY',
  'INVALID_SOURCE_CURRENCY',
  'INVALID_DESTINATION_CURRENCY',
  'INVALID_COUNTRY_CODE',
  'INVALID_SENDER_NAME',
  'INVALID_RECIPIENT_NAME',
  'INVALID_CARDHOLDER_NAME',
  'INVALID_ACCOUNT_OR_WALLET_ID',
  'INVALID_PAYOUT_ID',
  'INVALID_QUOTE_ID',
  'INVALID_REFERENCE_ID',
  'INVALID_TRANSACTION_IDENTIFIER',
  'INVALID_STATUS_IDENTIFIER',
  'INVALID_STAN',
  'INVALID_RRN',
  'INVALID_REASON_CODE',
  'INVALID_BIN',
  'INVALID_ALIAS',
  'INVALID_FROM_DATE',
  'INVALID_TO_DATE',
  'MISSING_QUERY_IDENTIFIER',
  'INVALID_ACCOUNT_NUMBER',
  'INVALID_ACCOUNT_STATUS_ACTION',
  'INVALID_BUYER_ID',
  'INVALID_BUYER_NAME',
  'INVALID_CLIENT_ID',
  'INVALID_PAYMENT_REFERENCE_ID',
  'INVALID_PROXY_NUMBER',
  'INVALID_PROXY_POOL_ID',
  'INVALID_PROXY_POOL_NAME',
  'INVALID_SUPPLIER_ID',
  'INVALID_SUPPLIER_NAME',
  'INVALID_PROGRAM_ID',
]);

function handleVisaError(res: Response, err: unknown, fallbackCode: string) {
  const e = err as Error & { statusCode?: number };
  const status = e.statusCode || (VISA_CLIENT_ERRORS.has(e.message) ? 400 : 502);
  res.status(status).json({ error: e.message || fallbackCode });
}

router.get('/visa/status', async (_req, res) => {
  const status = await visaService.getHealthStatus();
  res.json(status);
});

// Visa Direct Account & Wallet (/visapayouts/*)
router.post('/visa/payouts/fx-quotes', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.getManagedLiquidityFxQuote({
      sourceCurrencyCode: String(req.body?.sourceCurrencyCode || 'USD'),
      destinationCurrencyCode: String(req.body?.destinationCurrencyCode || 'ZAR'),
      sourceAmountMinorUnits:
        req.body?.sourceAmountMinorUnits !== undefined ? Number(req.body.sourceAmountMinorUnits) : undefined,
      destinationAmountMinorUnits:
        req.body?.destinationAmountMinorUnits !== undefined
          ? Number(req.body.destinationAmountMinorUnits)
          : undefined,
      originatingCountryCode:
        typeof req.body?.originatingCountryCode === 'string' ? req.body.originatingCountryCode : 'USA',
      destinationCountryCode:
        typeof req.body?.destinationCountryCode === 'string' ? req.body.destinationCountryCode : 'ZAF',
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_FX_QUOTE_FAILED');
  }
});

router.post('/visa/payouts/metadata', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.getPayoutsMetadata({
      destinationCountryCode: String(req.body?.destinationCountryCode || 'ZAF'),
      payoutMethod: req.body?.payoutMethod === 'W' ? 'W' : 'B',
      destinationCurrencyCode:
        typeof req.body?.destinationCurrencyCode === 'string' ? req.body.destinationCurrencyCode : undefined,
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_PAYOUT_METADATA_FAILED');
  }
});

router.post('/visa/payouts/account-wallet', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.createAccountWalletPayout({
      payoutMethod: req.body?.payoutMethod === 'W' ? 'W' : 'B',
      senderName: String(req.body?.senderName || actor.userName || 'AfriQuantX'),
      senderCountryCode: String(req.body?.senderCountryCode || 'ZAF'),
      recipientName: String(req.body?.recipientName || ''),
      recipientCountryCode: String(req.body?.recipientCountryCode || 'ZAF'),
      accountOrWalletId: String(req.body?.accountOrWalletId || ''),
      currency: String(req.body?.currency || 'USD'),
      amountMinorUnits: Number(req.body?.amountMinorUnits),
      quoteId: typeof req.body?.quoteId === 'string' ? req.body.quoteId : undefined,
      clientReferenceId: typeof req.body?.clientReferenceId === 'string' ? req.body.clientReferenceId : undefined,
    });
    res.status(201).json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_ACCOUNT_WALLET_PAYOUT_FAILED');
  }
});

router.get('/visa/payouts/:payoutId', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.getAccountWalletPayoutStatus(req.params.payoutId);
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_PAYOUT_STATUS_FAILED');
  }
});

// Visa Direct Push, Adjustments, Cancels, Reversals, mVisa, Query, Reports & Alias
router.post('/visa/payouts/push', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.pushFundsPayout({
      recipientCardNumber: String(req.body?.recipientCardNumber || ''),
      amountMinorUnits: Number(req.body?.amountMinorUnits),
      currency: String(req.body?.currency || 'USD'),
      senderName: String(req.body?.senderName || actor.userName || 'AfriQuantX'),
      senderCountryCode: typeof req.body?.senderCountryCode === 'string' ? req.body.senderCountryCode : 'ZAF',
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_PAYOUT_FAILED');
  }
});

router.post('/visa/direct/adjustment', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.createAdjustment({
      originalTransactionIdentifier: String(req.body?.originalTransactionIdentifier || ''),
      amountMinorUnits: Number(req.body?.amountMinorUnits),
      currency: String(req.body?.currency || 'USD'),
      reasonCode: typeof req.body?.reasonCode === 'string' ? req.body.reasonCode : undefined,
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_ADJUSTMENT_FAILED');
  }
});

router.post('/visa/direct/cancel', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.cancelFundsTransfer({
      originalTransactionIdentifier:
        typeof req.body?.originalTransactionIdentifier === 'string'
          ? req.body.originalTransactionIdentifier
          : undefined,
      systemsTraceAuditNumber: String(req.body?.systemsTraceAuditNumber || ''),
      amountMinorUnits: Number(req.body?.amountMinorUnits),
      currency: String(req.body?.currency || 'USD'),
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_CANCEL_FAILED');
  }
});

router.post('/visa/direct/reverse', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.reverseFundsTransaction({
      originalTransactionIdentifier:
        typeof req.body?.originalTransactionIdentifier === 'string'
          ? req.body.originalTransactionIdentifier
          : undefined,
      systemsTraceAuditNumber: String(req.body?.systemsTraceAuditNumber || ''),
      retrievalReferenceNumber:
        typeof req.body?.retrievalReferenceNumber === 'string' ? req.body.retrievalReferenceNumber : undefined,
      amountMinorUnits: Number(req.body?.amountMinorUnits),
      currency: String(req.body?.currency || 'USD'),
      cardNumber: typeof req.body?.cardNumber === 'string' ? req.body.cardNumber : undefined,
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_REVERSE_FAILED');
  }
});

router.get('/visa/direct/mvisa/mr/:statusIdentifier', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.getMerchantPushPaymentStatus(req.params.statusIdentifier);
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_MVISA_MR_STATUS_FAILED');
  }
});

router.get('/visa/direct/mvisa/cashin/:statusIdentifier', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.getCashInPushPaymentStatus(req.params.statusIdentifier);
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_MVISA_CASHIN_STATUS_FAILED');
  }
});

router.post('/visa/direct/transaction-query', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.queryTransaction({
      transactionIdentifier:
        typeof req.body?.transactionIdentifier === 'string' ? req.body.transactionIdentifier : undefined,
      systemsTraceAuditNumber:
        typeof req.body?.systemsTraceAuditNumber === 'string' ? req.body.systemsTraceAuditNumber : undefined,
      acquiringBin: typeof req.body?.acquiringBin === 'string' ? req.body.acquiringBin : undefined,
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_TX_QUERY_FAILED');
  }
});

router.get('/visa/direct/reports/transactions', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.getTransactionReportData({
      fromDate: typeof req.query.fromDate === 'string' ? req.query.fromDate : undefined,
      toDate: typeof req.query.toDate === 'string' ? req.query.toDate : undefined,
      startIndex: typeof req.query.startIndex === 'string' ? req.query.startIndex : undefined,
      endIndex: typeof req.query.endIndex === 'string' ? req.query.endIndex : undefined,
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_TX_REPORT_FAILED');
  }
});

router.post('/visa/alias/inquiry', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.inquireAlias({
      alias: String(req.body?.alias || ''),
      aliasType: req.body?.aliasType === '02' || req.body?.aliasType === '03' ? req.body.aliasType : '01',
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_ALIAS_INQUIRY_FAILED');
  }
});

// Card Validation (/pav/v1/cardvalidation) & Virtual Issuing
router.post('/visa/cards/verify', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.verifyCard({
      cardNumber: String(req.body?.cardNumber || ''),
      expirationDate: String(req.body?.expirationDate || ''),
      cvv2: typeof req.body?.cvv2 === 'string' ? req.body.cvv2 : undefined,
      postalCode: typeof req.body?.postalCode === 'string' ? req.body.postalCode : undefined,
      streetAddress: typeof req.body?.streetAddress === 'string' ? req.body.streetAddress : undefined,
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_CARD_VERIFY_FAILED');
  }
});

router.post('/visa/cards/issue', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.issueVirtualCard({
      cardholderName: String(req.body?.cardholderName || actor.userName || ''),
      currency: String(req.body?.currency || 'USD'),
      spendLimitMinorUnits: Number(req.body?.spendLimitMinorUnits),
      purpose: typeof req.body?.purpose === 'string' ? req.body.purpose : undefined,
    });
    res.status(201).json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_CARD_ISSUE_FAILED');
  }
});

// VPA Lifecycle & POP Card Eligibility
router.post('/visa/vpa/account-status', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.updateVirtualAccountStatus({
      accountNumber: String(req.body?.accountNumber || ''),
      buyerId: typeof req.body?.buyerId === 'string' ? req.body.buyerId : undefined,
      clientId: typeof req.body?.clientId === 'string' ? req.body.clientId : undefined,
      actionType: String(req.body?.actionType || '').toUpperCase() as 'CLOSE' | 'REOPEN' | 'SUSPEND' | 'UNSUSPEND',
      reason: typeof req.body?.reason === 'string' ? req.body.reason : undefined,
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_VPA_ACCOUNT_STATUS_FAILED');
  }
});

router.post('/visa/vpa/buyers', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.createVpaBuyer({
      buyerId: String(req.body?.buyerId || ''),
      buyerName: String(req.body?.buyerName || ''),
      countryCode: typeof req.body?.countryCode === 'string' ? req.body.countryCode : undefined,
      currencyCode: typeof req.body?.currencyCode === 'string' ? req.body.currencyCode : undefined,
      clientId: typeof req.body?.clientId === 'string' ? req.body.clientId : undefined,
    });
    res.status(201).json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_VPA_CREATE_BUYER_FAILED');
  }
});

router.post('/visa/vpa/payments/cancel', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.cancelVpaPayment({
      buyerId: typeof req.body?.buyerId === 'string' ? req.body.buyerId : undefined,
      clientId: typeof req.body?.clientId === 'string' ? req.body.clientId : undefined,
      paymentReferenceId: String(req.body?.paymentReferenceId || ''),
      proxyNumber: typeof req.body?.proxyNumber === 'string' ? req.body.proxyNumber : undefined,
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_VPA_CANCEL_PAYMENT_FAILED');
  }
});

router.post('/visa/vpa/proxy-pools', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.createVpaProxyPool({
      buyerId: typeof req.body?.buyerId === 'string' ? req.body.buyerId : undefined,
      clientId: typeof req.body?.clientId === 'string' ? req.body.clientId : undefined,
      proxyPoolId: String(req.body?.proxyPoolId || ''),
      poolName: String(req.body?.poolName || ''),
      currencyCode: typeof req.body?.currencyCode === 'string' ? req.body.currencyCode : undefined,
    });
    res.status(201).json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_VPA_CREATE_PROXY_POOL_FAILED');
  }
});

router.post('/visa/vpa/suppliers', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.createVpaSupplier({
      buyerId: typeof req.body?.buyerId === 'string' ? req.body.buyerId : undefined,
      supplierId: String(req.body?.supplierId || ''),
      supplierName: String(req.body?.supplierName || ''),
      countryCode: typeof req.body?.countryCode === 'string' ? req.body.countryCode : undefined,
      currencyCode: typeof req.body?.currencyCode === 'string' ? req.body.currencyCode : undefined,
    });
    res.status(201).json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_VPA_CREATE_SUPPLIER_FAILED');
  }
});

router.post('/visa/pop/eligibility/card', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VISA_ALLOWED_ROLES, res)) return;
  try {
    const result = await visaService.checkCardEligibility({
      cardNumber: String(req.body?.cardNumber || ''),
      programId: typeof req.body?.programId === 'string' ? req.body.programId : undefined,
      currency: typeof req.body?.currency === 'string' ? req.body.currency : undefined,
    });
    res.json(result);
  } catch (err) {
    handleVisaError(res, err, 'VISA_POP_CARD_ELIGIBILITY_FAILED');
  }
});

// VALR Exchange Integration (View access, Trade, Internal Transfer)
const VALR_VIEW_ROLES: PlatformRole[] = [
  'INVESTOR',
  'INSTITUTIONAL_INVESTOR',
  'ASSET_ADMINISTRATOR',
  'CUSTODIAN',
  'COMPLIANCE_OFFICER',
  'SUPER_ADMIN',
];

const VALR_TRADE_ROLES: PlatformRole[] = [
  'INVESTOR',
  'INSTITUTIONAL_INVESTOR',
  'ASSET_ADMINISTRATOR',
  'CUSTODIAN',
  'SUPER_ADMIN',
];

const VALR_TRANSFER_ROLES: PlatformRole[] = [
  'INSTITUTIONAL_INVESTOR',
  'ASSET_ADMINISTRATOR',
  'CUSTODIAN',
  'SUPER_ADMIN',
];

const VALR_CLIENT_ERRORS = new Set([
  'INVALID_PAIR',
  'INVALID_ORDER_SIDE',
  'INVALID_AMOUNT',
  'INVALID_QUANTITY',
  'INVALID_PRICE',
  'MISSING_ORDER_AMOUNT',
  'INVALID_CURRENCY',
  'INVALID_ACCOUNT_ID',
  'INVALID_TRANSFER_ACCOUNTS',
  'INVALID_ORDER_ID',
  'INVALID_CUSTOMER_ORDER_ID',
]);

function handleValrError(res: Response, err: unknown, fallbackCode: string) {
  const e = err as Error & { statusCode?: number };
  const status = e.statusCode || (VALR_CLIENT_ERRORS.has(e.message) ? 400 : 502);
  res.status(status).json({ error: e.message || fallbackCode });
}

router.get('/valr/status', async (_req, res) => {
  const status = await valrService.getHealthStatus();
  res.json(status);
});

router.get('/valr/markets', async (req, res) => {
  try {
    const pairs = typeof req.query.pairs === 'string' ? req.query.pairs : undefined;
    const markets = await valrService.getMarketSummaries(pairs);
    res.json({ provider: 'VALR', markets });
  } catch (err) {
    handleValrError(res, err, 'VALR_MARKETS_FAILED');
  }
});

router.get('/valr/orderbook/:pair', async (req, res) => {
  try {
    const book = await valrService.getOrderBook(req.params.pair);
    res.json({ provider: 'VALR', ...book });
  } catch (err) {
    handleValrError(res, err, 'VALR_ORDERBOOK_FAILED');
  }
});

router.get('/valr/balances', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VALR_VIEW_ROLES, res)) return;
  try {
    const includeZero = req.query.includeZero === 'true';
    const balances = await valrService.getBalances(includeZero);
    res.json({ provider: 'VALR', balances });
  } catch (err) {
    handleValrError(res, err, 'VALR_BALANCES_FAILED');
  }
});

router.get('/valr/subaccounts', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VALR_VIEW_ROLES, res)) return;
  try {
    const subaccounts = await valrService.getSubaccounts();
    res.json({ provider: 'VALR', subaccounts });
  } catch (err) {
    handleValrError(res, err, 'VALR_SUBACCOUNTS_FAILED');
  }
});

router.get('/valr/orders/open', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VALR_VIEW_ROLES, res)) return;
  try {
    const orders = await valrService.getOpenOrders();
    res.json({ provider: 'VALR', orders });
  } catch (err) {
    handleValrError(res, err, 'VALR_OPEN_ORDERS_FAILED');
  }
});

router.get('/valr/orders/history', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VALR_VIEW_ROLES, res)) return;
  try {
    const orders = await valrService.getOrderHistory();
    res.json({ provider: 'VALR', orders });
  } catch (err) {
    handleValrError(res, err, 'VALR_ORDER_HISTORY_FAILED');
  }
});

router.post('/valr/orders/market', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VALR_TRADE_ROLES, res)) return;
  try {
    const result = await valrService.placeMarketOrder({
      pair: String(req.body?.pair || ''),
      side: String(req.body?.side || '').toUpperCase() as 'BUY' | 'SELL',
      baseAmount: typeof req.body?.baseAmount === 'string' || typeof req.body?.baseAmount === 'number'
        ? String(req.body.baseAmount)
        : undefined,
      quoteAmount: typeof req.body?.quoteAmount === 'string' || typeof req.body?.quoteAmount === 'number'
        ? String(req.body.quoteAmount)
        : undefined,
      customerOrderId: typeof req.body?.customerOrderId === 'string' ? req.body.customerOrderId : undefined,
    });
    res.status(201).json(result);
  } catch (err) {
    handleValrError(res, err, 'VALR_MARKET_ORDER_FAILED');
  }
});

router.post('/valr/orders/limit', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VALR_TRADE_ROLES, res)) return;
  try {
    const result = await valrService.placeLimitOrder({
      pair: String(req.body?.pair || ''),
      side: String(req.body?.side || '').toUpperCase() as 'BUY' | 'SELL',
      quantity: String(req.body?.quantity || ''),
      price: String(req.body?.price || ''),
      postOnly: Boolean(req.body?.postOnly),
      timeInForce:
        req.body?.timeInForce === 'FOK' || req.body?.timeInForce === 'IOC' ? req.body.timeInForce : 'GTC',
      customerOrderId: typeof req.body?.customerOrderId === 'string' ? req.body.customerOrderId : undefined,
    });
    res.status(201).json(result);
  } catch (err) {
    handleValrError(res, err, 'VALR_LIMIT_ORDER_FAILED');
  }
});

router.delete('/valr/orders/order', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VALR_TRADE_ROLES, res)) return;
  try {
    const result = await valrService.cancelOrder(
      String(req.body?.orderId || ''),
      String(req.body?.pair || '')
    );
    res.json(result);
  } catch (err) {
    handleValrError(res, err, 'VALR_CANCEL_ORDER_FAILED');
  }
});

router.post('/valr/transfers/internal', async (req, res) => {
  const actor = extractActor(req);
  if (!requireRole(actor, VALR_TRANSFER_ROLES, res)) return;
  try {
    const result = await valrService.internalSubaccountTransfer({
      fromId: String(req.body?.fromId ?? '0'),
      toId: String(req.body?.toId ?? ''),
      currencyCode: String(req.body?.currencyCode || ''),
      amount: String(req.body?.amount || ''),
      allowBorrow: typeof req.body?.allowBorrow === 'boolean' ? req.body.allowBorrow : undefined,
    });
    res.status(201).json(result);
  } catch (err) {
    handleValrError(res, err, 'VALR_INTERNAL_TRANSFER_FAILED');
  }
});

export default router;


