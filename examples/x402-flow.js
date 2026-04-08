const { verifyEndpoint } = require('../src/index');

/**
 * x402 payment flow with PQS verification.
 * Check trust BEFORE sending payment.
 */
async function payIfTrusted(endpointUrl, paymentFn) {
  // Step 1: Verify the endpoint with PQS
  const check = await verifyEndpoint(endpointUrl);

  if (!check.trusted) {
    console.log(`BLOCKED: ${endpointUrl} is not PQS-verified`);
    console.log('Reason:', check.raw.reason || 'unknown');
    return null;
  }

  console.log(`TRUSTED: ${endpointUrl}`);
  if (check.eas_uid) {
    console.log(`On-chain attestation: ${check.eas_uid}`);
  }

  // Step 2: Proceed with x402 payment
  const result = await paymentFn(endpointUrl);
  return result;
}

// Example usage
async function main() {
  const endpoint = 'https://164.92.190.225:4021';

  await payIfTrusted(endpoint, async (url) => {
    // Your x402 payment logic here
    console.log(`Paying ${url} via x402...`);
    return { status: 'paid' };
  });

  // Try an unverified endpoint
  await payIfTrusted('https://scam-api.example.com/fake', async (url) => {
    console.log(`Paying ${url}...`);
    return { status: 'paid' };
  });
}

main().catch(console.error);
