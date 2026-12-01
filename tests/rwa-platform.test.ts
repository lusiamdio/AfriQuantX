import { strict as assert } from 'node:assert';
import { after, before, test } from 'node:test';
import express from 'express';
import type { Server } from 'node:http';
import routes from '../server/routes/index.js';
import { redisService } from '../server/services/redis.service.js';
import {
  calculateInvestmentBreakdown,
  calculateProRataDistributions,
  computeComplianceRiskScore,
  convertCurrencyMinorUnits,
  parseDecimalToScaled,
} from '../src/lib/financialMath.js';

let server: Server;
let base: string;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use('/api', routes);
  server = await new Promise<Server>((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  base = `http://127.0.0.1:${address.port}/api/v1`;
});

after(async () => {
  server?.close();
  await redisService.disconnect();
});

test('financialMath: deterministic fixed-point investment breakdown eliminates float rounding errors', () => {
  const breakdown = calculateInvestmentBreakdown({
    investmentMinorUnits: 123_456, // $1,234.56
    unitPriceMinorUnits: 7_500, // $75.00
    totalSupplyUnitsScaled: parseDecimalToScaled('100000', 6).toString(),
    feeRule: {
      fixedMinorUnits: 500,
      percentageBps: 75, // 0.75%
      minMinorUnits: 250,
      maxMinorUnits: 50_000,
    },
  });

  // 123,456 * 75 bps = 925.92 -> rounds half-up to 926 + 500 fixed = 1,426 minor units
  assert.equal(breakdown.feeMinorUnits, 1426);
  assert.equal(breakdown.totalChargeMinorUnits, 123_456 + 1426);
  // (123,456 * 10^6) / 7,500 = 16,460,800 -> 16.4608 units
  assert.equal(breakdown.unitsAllocatedScaled, '16460800');
  assert.equal(breakdown.unitsAllocatedDisplay, '16.4608');
});

test('financialMath: Hamilton largest-remainder pro-rata distribution conserves exact minor units', () => {
  const result = calculateProRataDistributions({
    totalDistributableMinorUnits: 100_001, // Odd cent pool split across 3 equal holders
    withholdingTaxBps: 1500, // 15%
    distributionFeeBps: 25, // 0.25%
    holders: [
      { investorId: 'inv-a', investorName: 'Holder A', unitsScaled: '100000000' },
      { investorId: 'inv-b', investorName: 'Holder B', unitsScaled: '100000000' },
      { investorId: 'inv-c', investorName: 'Holder C', unitsScaled: '100000000' },
    ],
  });

  assert.equal(result.totalGrossMinorUnits, 100_001);
  assert.equal(result.entitlements[0].grossEntitlementMinorUnits, 33_334);
  assert.equal(result.entitlements[1].grossEntitlementMinorUnits, 33_334);
  assert.equal(result.entitlements[2].grossEntitlementMinorUnits, 33_333);
  for (const row of result.entitlements) {
    assert.equal(
      row.netPayoutMinorUnits,
      row.grossEntitlementMinorUnits - row.withholdingTaxMinorUnits - row.feeMinorUnits
    );
  }
});

test('financialMath: FX conversion & compliance risk scoring bands', () => {
  const converted = convertCurrencyMinorUnits(100_000, 18_250_000n); // $1,000 * 18.25 ZAR
  assert.equal(converted, 1_825_000);

  const low = computeComplianceRiskScore({
    jurisdictionRisk: 5,
    sanctionsMatch: false,
    pepMatch: false,
    adverseMediaHits: 0,
    sourceOfFundsVerified: true,
    velocityAnomalyScore: 0,
    documentInconsistencyCount: 0,
  });
  assert.equal(low.band, 'LOW');

  const critical = computeComplianceRiskScore({
    jurisdictionRisk: 20,
    sanctionsMatch: true,
    pepMatch: true,
    adverseMediaHits: 2,
    sourceOfFundsVerified: false,
    velocityAnomalyScore: 15,
    documentInconsistencyCount: 1,
  });
  assert.equal(critical.band, 'CRITICAL');
  assert.ok(critical.score >= 80);
});

test('API v1: GET /assets returns seeded DEMO assets and enforces RBAC on POST /assets', async () => {
  const listRes = await fetch(`${base}/assets`);
  assert.equal(listRes.status, 200);
  const listJson = await listRes.json();
  assert.ok(Array.isArray(listJson.assets) && listJson.assets.length >= 5);

  const forbiddenRes = await fetch(`${base}/assets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-aqx-role': 'INVESTOR' },
    body: JSON.stringify({ name: 'Unauthorized Asset' }),
  });
  assert.equal(forbiddenRes.status, 403);
  assert.equal((await forbiddenRes.json()).error, 'FORBIDDEN_ROLE');

  const issuerRes = await fetch(`${base}/assets`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-aqx-role': 'ISSUER',
      'x-aqx-user-id': 'issuer-test-01',
      'x-aqx-user-name': 'Test Issuer SPV',
    },
    body: JSON.stringify({
      name: 'Nairobi Clean Water Trust',
      shortSummary: 'Ring-fenced municipal water desalination note in Nairobi.',
      assetClass: 'Infrastructure',
      sector: 'Water Infrastructure',
      country: 'Kenya',
      jurisdiction: 'Kenya (CMA Sandbox)',
      currency: 'USD',
      issuer: 'Nairobi Water SPV Ltd',
      assetOwner: 'East Africa Utilities Holdings',
      valuationMinorUnits: 500_000_000,
      targetRaiseMinorUnits: 200_000_000,
      unitValueMinorUnits: 10_000,
      legalStructure: 'Kenya SPV Revenue Note',
      regulatoryStatus: 'SUBMITTED — Pending legal & regulatory sign-off',
      tokenName: 'Nairobi Water Unit',
      tokenSymbol: 'AQX-NAIW',
      tokenStandard: 'ERC-3643',
      blockchainNetworkId: 'adapter-polygon',
      transferModelPermitted: 'ALLOWLIST_P2P',
    }),
  });
  assert.equal(issuerRes.status, 201);
  const created = await issuerRes.json();
  assert.equal(created.asset.token.lifecycleStage, 'DRAFT');
  assert.ok(created.asset.passport.passportId.startsWith('AQX-'));
});

test('API v1: POST /investments requires Idempotency-Key and replays deterministic receipt', async () => {
  const missingKeyRes = await fetch(`${base}/investments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-aqx-role': 'INVESTOR',
      'x-aqx-user-id': 'inv-test-01',
    },
    body: JSON.stringify({
      assetId: 'asset-cape-urban-re',
      amountMinorUnits: 200_000,
      disclosuresAccepted: true,
    }),
  });
  assert.equal(missingKeyRes.status, 400);
  assert.equal((await missingKeyRes.json()).error, 'IDEMPOTENCY_KEY_REQUIRED');

  const idempotencyKey = `test-idem-${Date.now()}`;
  const firstRes = await fetch(`${base}/investments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-aqx-role': 'INVESTOR',
      'x-aqx-user-id': 'inv-test-01',
      'x-aqx-user-name': 'Kagiso Allocator',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({
      assetId: 'asset-cape-urban-re',
      amountMinorUnits: 200_000, // R 2,000.00 >= R 1,500 min
      disclosuresAccepted: true,
    }),
  });
  assert.equal(firstRes.status, 201);
  const firstJson = await firstRes.json();
  assert.equal(firstJson.idempotentReplay, false);

  const replayRes = await fetch(`${base}/investments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-aqx-role': 'INVESTOR',
      'x-aqx-user-id': 'inv-test-01',
      'x-aqx-user-name': 'Kagiso Allocator',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({
      assetId: 'asset-cape-urban-re',
      amountMinorUnits: 200_000,
      disclosuresAccepted: true,
    }),
  });
  assert.equal(replayRes.status, 200);
  const replayJson = await replayRes.json();
  assert.equal(replayJson.idempotentReplay, true);
  assert.equal(replayJson.order.id, firstJson.order.id);
});

test('API v1: Governance maker!=checker enforcement and distribution + audit logging', async () => {
  // Maker creates proposal
  const propRes = await fetch(`${base}/governance/proposals`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-aqx-role': 'ASSET_ADMINISTRATOR',
      'x-aqx-user-id': 'maker-admin-1',
      'x-aqx-user-name': 'Admin Maker',
    },
    body: JSON.stringify({
      title: 'Adjust primary subscription fee cap',
      category: 'FEE_RULE_UPDATE',
      description: 'Update cap bounds for institutional allocation tiers.',
    }),
  });
  assert.equal(propRes.status, 201);
  const { proposal } = await propRes.json();

  // Same maker attempts self-approval -> rejected
  const selfApprove = await fetch(`${base}/governance/proposals/${proposal.id}/approve`, {
    method: 'POST',
    headers: {
      'x-aqx-role': 'ASSET_ADMINISTRATOR',
      'x-aqx-user-id': 'maker-admin-1',
    },
  });
  assert.equal(selfApprove.status, 400);

  // Different compliance officer co-signs -> approved & executed
  const checkerApprove = await fetch(`${base}/governance/proposals/${proposal.id}/approve`, {
    method: 'POST',
    headers: {
      'x-aqx-role': 'COMPLIANCE_OFFICER',
      'x-aqx-user-id': 'checker-mlro-2',
      'x-aqx-user-name': 'Compliance Checker',
    },
  });
  assert.equal(checkerApprove.status, 200);
  const approvedJson = await checkerApprove.json();
  assert.equal(approvedJson.proposal.status, 'APPROVED_EXECUTED');

  // Execute pro-rata distribution
  const distRes = await fetch(`${base}/distributions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-aqx-role': 'ISSUER',
      'x-aqx-user-id': 'issuer-cape-01',
      'Idempotency-Key': `dist-${Date.now()}`,
    },
    body: JSON.stringify({
      assetId: 'asset-cape-urban-re',
      distributionType: 'RENTAL_INCOME',
      totalDeclaredMinorUnits: 250_000,
      withholdingTaxBps: 1000,
    }),
  });
  assert.equal(distRes.status, 201);
  const distJson = await distRes.json();
  assert.equal(distJson.batch.totalDeclaredMinorUnits, 250_000);
  assert.ok(distJson.batch.entitlements.length >= 1);

  // Verify immutable audit log & RWA100 index endpoint
  const [auditRes, rwa100Res] = await Promise.all([
    fetch(`${base}/audit`, { headers: { 'x-aqx-role': 'REGULATOR_OBSERVER' } }),
    fetch(`${base}/rwa100?methodology=EQUAL_WEIGHTED`),
  ]);
  assert.equal(auditRes.status, 200);
  const auditJson = await auditRes.json();
  assert.ok(auditJson.auditLogs.length >= 3);

  assert.equal(rwa100Res.status, 200);
  const rwa100Json = await rwa100Res.json();
  assert.equal(rwa100Json.methodology, 'EQUAL_WEIGHTED');
  assert.ok(Array.isArray(rwa100Json.constituents) && rwa100Json.constituents.length > 0);
});

test('roleAccess: strict Investor vs Company separation & required sub-role definitions', async () => {
  const {
    INVESTOR_IDENTITIES,
    COMPANY_POSITIONS,
    canRoleAccessTab,
  } = await import('../src/lib/roleAccess.js');

  assert.deepEqual(
    INVESTOR_IDENTITIES.map((i) => i.label),
    ['Equity Funder', 'Venture Capital', 'Private Investor']
  );
  assert.deepEqual(
    COMPANY_POSITIONS.map((c) => c.label),
    ['Startup', 'Hedge Fund']
  );

  // Investors see investor workflows only, never issuer/tokenisation/admin consoles
  assert.equal(canRoleAccessTab('investor', 'marketplace'), true);
  assert.equal(canRoleAccessTab('investor', 'portfolio'), true);
  assert.equal(canRoleAccessTab('investor', 'issuer-dashboard'), false);
  assert.equal(canRoleAccessTab('investor', 'tokenisation-hub'), false);
  assert.equal(canRoleAccessTab('investor', 'ipo-launch'), false);
  assert.equal(canRoleAccessTab('investor', 'admin'), false);

  // Companies see company/issuer workflows only, never investor marketplace/personal trading
  assert.equal(canRoleAccessTab('company', 'issuer-dashboard'), true);
  assert.equal(canRoleAccessTab('company', 'tokenisation-hub'), true);
  assert.equal(canRoleAccessTab('company', 'ipo-launch'), true);
  assert.equal(canRoleAccessTab('company', 'marketplace'), false);
  assert.equal(canRoleAccessTab('company', 'portfolio'), false);
  assert.equal(canRoleAccessTab('company', 'trade'), false);
  assert.equal(canRoleAccessTab('company', 'market-secondary'), false);
  assert.equal(canRoleAccessTab('company', 'admin'), false);
});

test('API v1: infrastructure health, Redis status, and Multichain RPC fail-closed + validation', async () => {
  const [healthRes, redisRes, bcStatusRes] = await Promise.all([
    fetch(`${base}/system/health`),
    fetch(`${base}/infra/redis/status`),
    fetch(`${base}/blockchain/status`),
  ]);

  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.ok(Array.isArray(healthJson.services));
  assert.ok(healthJson.infra?.redis);
  assert.ok(healthJson.infra?.multichainRpc);

  assert.equal(redisRes.status, 200);
  const redisJson = await redisRes.json();
  assert.equal(typeof redisJson.configured, 'boolean');
  assert.equal(typeof redisJson.mode, 'string');
  // Never expose credentials in serialized payloads
  assert.equal(JSON.stringify(redisJson).includes('redis://default:'), false);

  assert.equal(bcStatusRes.status, 200);
  const bcStatusJson = await bcStatusRes.json();
  assert.equal(typeof bcStatusJson.configured, 'boolean');

  // Invalid EVM address must be rejected cleanly
  const badAddrRes = await fetch(`${base}/blockchain/balances/not-an-address`);
  assert.equal(badAddrRes.status, 400);
  const badAddrJson = await badAddrRes.json();
  assert.equal(badAddrJson.error, 'INVALID_EVM_ADDRESS');

  // When RPC env vars are unset in test runtime, stats endpoint fails closed with 503
  if (!process.env.ANKR_MULTICHAIN_RPC_URL && !process.env.BLOCKCHAIN_RPC_URL && !process.env.ALCHEMY_API_KEY) {
    const statsRes = await fetch(`${base}/blockchain/stats`);
    assert.equal(statsRes.status, 503);
    assert.equal((await statsRes.json()).error, 'BLOCKCHAIN_RPC_NOT_CONFIGURED');
  }

  // Redis snapshot sync enforces RBAC and fails closed when unconfigured
  const forbiddenSync = await fetch(`${base}/infra/redis/sync`, {
    method: 'POST',
    headers: { 'x-aqx-role': 'INVESTOR' },
  });
  assert.equal(forbiddenSync.status, 403);

  if (!process.env.REDIS_URL && !process.env.REDIS_HOST) {
    const unconfiguredSync = await fetch(`${base}/infra/redis/sync`, {
      method: 'POST',
      headers: { 'x-aqx-role': 'SUPER_ADMIN' },
    });
    assert.equal(unconfiguredSync.status, 503);
    assert.equal((await unconfiguredSync.json()).error, 'REDIS_NOT_CONFIGURED');
  }
});

test('API v1: Visa status, Account & Wallet, Visa Direct, Alias, and Card Validation security', async () => {
  const statusRes = await fetch(`${base}/visa/status`);
  assert.equal(statusRes.status, 200);
  const statusJson = await statusRes.json();
  assert.equal(typeof statusJson.configured, 'boolean');
  assert.equal(typeof statusJson.mtlsConfigured, 'boolean');
  assert.equal(statusJson.host, 'sandbox.api.visa.com');
  assert.equal('apiToken' in statusJson, false);
  assert.equal(statusJson.endpoints?.accountWalletFxQuote, '/visapayouts/managedLiquidityFX/v1/quotes');
  assert.equal(statusJson.endpoints?.accountWalletPayout, '/visapayouts/v3/payouts');
  assert.equal(statusJson.endpoints?.cardValidation, '/pav/v1/cardvalidation');
  assert.equal(statusJson.endpoints?.visaAliasInquiry, '/visaaliasdirectory/v1/aliasinquiry');
  assert.equal(statusJson.endpoints?.vpaAccountStatusManagement, '/vpa/v1/accountStatusManagement');
  assert.equal(statusJson.endpoints?.vpaCreateBuyer, '/vpa/v1/buyerManagement/buyer/create');
  assert.equal(statusJson.endpoints?.vpaCancelPayment, '/vpa/v1/payment/CancelPayment');
  assert.equal(statusJson.endpoints?.vpaCreateProxyPool, '/vpa/v1/proxy/CreateProxyPool');
  assert.equal(statusJson.endpoints?.vpaCreateSupplier, '/vpa/v1/supplier/CreateSupplier');
  assert.equal(statusJson.endpoints?.popCardEligibility, '/pop/v1/eligibility/card');

  // Card validation & POP eligibility reject invalid PAN
  const [badVerify, badEligibility] = await Promise.all([
    fetch(`${base}/visa/cards/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardNumber: '1234', expirationDate: '12/28' }),
    }),
    fetch(`${base}/visa/pop/eligibility/card`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardNumber: '999' }),
    }),
  ]);
  assert.equal(badVerify.status, 400);
  assert.equal((await badVerify.json()).error, 'INVALID_CARD_PAN');
  assert.equal(badEligibility.status, 400);
  assert.equal((await badEligibility.json()).error, 'INVALID_CARD_PAN');

  // VPA account status rejects invalid actionType
  const badVpaStatus = await fetch(`${base}/visa/vpa/account-status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accountNumber: 'VPA-1001', actionType: 'DESTROY' }),
  });
  assert.equal(badVpaStatus.status, 400);
  assert.equal((await badVpaStatus.json()).error, 'INVALID_ACCOUNT_STATUS_ACTION');

  // FX Quote rejects invalid amount
  const badQuote = await fetch(`${base}/visa/payouts/fx-quotes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sourceCurrencyCode: 'USD', destinationCurrencyCode: 'ZAR', sourceAmountMinorUnits: -10 }),
  });
  assert.equal(badQuote.status, 400);
  assert.equal((await badQuote.json()).error, 'INVALID_QUOTE_AMOUNT');

  // Payout status path rejects traversal/invalid characters
  const badPayoutStatus = await fetch(`${base}/visa/payouts/bad$id!`);
  assert.equal(badPayoutStatus.status, 400);
  assert.equal((await badPayoutStatus.json()).error, 'INVALID_PAYOUT_ID');

  // Alias inquiry rejects short/empty alias
  const badAlias = await fetch(`${base}/visa/alias/inquiry`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ alias: 'x', aliasType: '01' }),
  });
  assert.equal(badAlias.status, 400);
  assert.equal((await badAlias.json()).error, 'INVALID_ALIAS');

  // Transaction query requires identifier
  const badQuery = await fetch(`${base}/visa/direct/transaction-query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(badQuery.status, 400);
  assert.equal((await badQuery.json()).error, 'MISSING_QUERY_IDENTIFIER');

  // Push funds rejects negative amount
  const badPayout = await fetch(`${base}/visa/payouts/push`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      recipientCardNumber: '4111111111111111',
      amountMinorUnits: -50,
      currency: 'USD',
      senderName: 'Test Sender',
    }),
  });
  assert.equal(badPayout.status, 400);
  assert.equal((await badPayout.json()).error, 'INVALID_PAYOUT_AMOUNT');

  // When mTLS PEM cert/key are unset, all Visa endpoints fail closed cleanly with 503
  if (!process.env.VISA_MTLS_CERT_PEM || !process.env.VISA_MTLS_KEY_PEM) {
    const [
      issueRes,
      metadataRes,
      awPayoutRes,
      adjustRes,
      cancelRes,
      reverseRes,
      mrRes,
      cashInRes,
      reportRes,
      vpaStatusRes,
      vpaBuyerRes,
      vpaCancelRes,
      vpaPoolRes,
      vpaSupplierRes,
      popEligRes,
    ] = await Promise.all([
      fetch(`${base}/visa/cards/issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardholderName: 'Alex Thompson', currency: 'USD', spendLimitMinorUnits: 250000 }),
      }),
      fetch(`${base}/visa/payouts/metadata`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destinationCountryCode: 'ZAF', payoutMethod: 'W' }),
      }),
      fetch(`${base}/visa/payouts/account-wallet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payoutMethod: 'W',
          senderName: 'Sender Corp',
          senderCountryCode: 'ZAF',
          recipientName: 'Recipient Co',
          recipientCountryCode: 'ZAF',
          accountOrWalletId: 'WALLET12345',
          currency: 'USD',
          amountMinorUnits: 12500,
        }),
      }),
      fetch(`${base}/visa/direct/adjustment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalTransactionIdentifier: 'TX123456789',
          amountMinorUnits: 5000,
          currency: 'USD',
        }),
      }),
      fetch(`${base}/visa/direct/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemsTraceAuditNumber: '123456', amountMinorUnits: 5000, currency: 'USD' }),
      }),
      fetch(`${base}/visa/direct/reverse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemsTraceAuditNumber: '123456', amountMinorUnits: 5000, currency: 'USD' }),
      }),
      fetch(`${base}/visa/direct/mvisa/mr/STAT12345`),
      fetch(`${base}/visa/direct/mvisa/cashin/STAT12345`),
      fetch(`${base}/visa/direct/reports/transactions?fromDate=2026-11-01&toDate=2026-11-30`),
      fetch(`${base}/visa/vpa/account-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountNumber: 'VPA10001', actionType: 'SUSPEND' }),
      }),
      fetch(`${base}/visa/vpa/buyers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyerId: 'BUYER-01', buyerName: 'AfriQuantX Capital' }),
      }),
      fetch(`${base}/visa/vpa/payments/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentReferenceId: 'PAYREF-1001' }),
      }),
      fetch(`${base}/visa/vpa/proxy-pools`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proxyPoolId: 'POOL-01', poolName: 'Treasury Pool' }),
      }),
      fetch(`${base}/visa/vpa/suppliers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ supplierId: 'SUP-01', supplierName: 'Clearing Supplier' }),
      }),
      fetch(`${base}/visa/pop/eligibility/card`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardNumber: '4111111111111111', currency: 'USD' }),
      }),
    ]);

    for (const r of [
      issueRes,
      metadataRes,
      awPayoutRes,
      adjustRes,
      cancelRes,
      reverseRes,
      mrRes,
      cashInRes,
      reportRes,
      vpaStatusRes,
      vpaBuyerRes,
      vpaCancelRes,
      vpaPoolRes,
      vpaSupplierRes,
      popEligRes,
    ]) {
      assert.equal(r.status, 503);
    }
  }
});

test('API v1: VALR exchange status, RBAC enforcement, validation, and fail-closed behavior', async () => {
  const statusRes = await fetch(`${base}/valr/status`);
  assert.equal(statusRes.status, 200);
  const statusJson = await statusRes.json();
  assert.equal(statusJson.host, 'api.valr.com');
  assert.ok(Array.isArray(statusJson.permissions));

  // Regulator cannot query authenticated balances or trade
  const forbiddenBal = await fetch(`${base}/valr/balances`, {
    headers: { 'x-aqx-role': 'REGULATOR_OBSERVER' },
  });
  assert.equal(forbiddenBal.status, 403);

  // Investor cannot execute subaccount internal transfers
  const forbiddenTransfer = await fetch(`${base}/valr/transfers/internal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-aqx-role': 'INVESTOR' },
    body: JSON.stringify({ fromId: '0', toId: 'sub-1', currencyCode: 'ZAR', amount: '100' }),
  });
  assert.equal(forbiddenTransfer.status, 403);

  // Invalid pair returns 400
  const badOrderBook = await fetch(`${base}/valr/orderbook/bad!pair`);
  assert.equal(badOrderBook.status, 400);
  assert.equal((await badOrderBook.json()).error, 'INVALID_PAIR');

  if (!process.env.VALR_API_KEY || !process.env.VALR_API_SECRET) {
    const [balRes, mktOrderRes, lmtOrderRes, transferRes] = await Promise.all([
      fetch(`${base}/valr/balances`, { headers: { 'x-aqx-role': 'INSTITUTIONAL_INVESTOR' } }),
      fetch(`${base}/valr/orders/market`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-aqx-role': 'INSTITUTIONAL_INVESTOR' },
        body: JSON.stringify({ pair: 'BTCZAR', side: 'BUY', quoteAmount: '500' }),
      }),
      fetch(`${base}/valr/orders/limit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-aqx-role': 'INSTITUTIONAL_INVESTOR' },
        body: JSON.stringify({ pair: 'BTCZAR', side: 'BUY', quantity: '0.001', price: '1000000' }),
      }),
      fetch(`${base}/valr/transfers/internal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-aqx-role': 'SUPER_ADMIN' },
        body: JSON.stringify({ fromId: '0', toId: 'sub-1', currencyCode: 'ZAR', amount: '100' }),
      }),
    ]);
    for (const r of [balRes, mktOrderRes, lmtOrderRes, transferRes]) {
      assert.equal(r.status, 503);
    }
  }
});





