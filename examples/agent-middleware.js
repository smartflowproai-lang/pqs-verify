const { shouldPay } = require('../src/index');

/**
 * Middleware for AI agents: automatically check PQS before any x402 request.
 * Drop-in for any agent framework that makes HTTP calls.
 */
function createPqsMiddleware(options = {}) {
  const minScore = options.minScore || 0;

  return async function pqsCheck(requestUrl) {
    const trusted = await shouldPay(requestUrl, { minScore });

    if (!trusted) {
      throw new Error(`PQS: endpoint ${requestUrl} is not verified. Payment blocked.`);
    }

    return true;
  };
}

// Example: agent that checks every endpoint before paying
async function main() {
  const checkBeforePay = createPqsMiddleware({ minScore: 0 });

  const endpoints = [
    'https://164.92.190.225:4021',
    'https://unknown-api.example.com/data',
  ];

  for (const url of endpoints) {
    try {
      await checkBeforePay(url);
      console.log(`OK: ${url} -> proceeding with payment`);
    } catch (err) {
      console.log(`BLOCKED: ${err.message}`);
    }
  }
}

main().catch(console.error);
