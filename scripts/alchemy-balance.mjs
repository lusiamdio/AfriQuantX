import 'dotenv/config';

const apiKey = process.env.ALCHEMY_API_KEY?.trim();
if (!apiKey) {
  console.error('Missing ALCHEMY_API_KEY in .env');
  process.exit(1);
}

const address = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
const endpoint = `https://eth-mainnet.g.alchemy.com/v2/${apiKey}`;

const response = await fetch(endpoint, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'eth_getBalance',
    params: [address, 'latest'],
  }),
});

if (!response.ok) {
  const errBody = await response.text();
  console.error(`Alchemy request failed with HTTP ${response.status}: ${errBody}`);
  process.exit(1);
}

const payload = await response.json();
if (payload.error) {
  console.error(`Alchemy JSON-RPC error (${payload.error.code}): ${payload.error.message}`);
  process.exit(1);
}

const wei = BigInt(payload.result);
const wholeEth = wei / 10n ** 18n;
const fracEth = (wei % 10n ** 18n).toString().padStart(18, '0').replace(/0+$/, '') || '0';

console.log(`Address: ${address} (vitalik.eth)`);
console.log(`Raw hex: ${payload.result}`);
console.log(`Wei: ${wei.toString()}`);
console.log(`Balance: ${wholeEth}.${fracEth} ETH`);
