const { verifyEndpoint, shouldPay, listVerified } = require('../src/index');

async function main() {
  // Check a specific endpoint
  const result = await verifyEndpoint('https://164.92.190.225:4021');
  console.log('Verification result:', result);
  console.log('Trusted:', result.trusted);

  // Quick boolean check
  const safe = await shouldPay('https://164.92.190.225:4021');
  console.log('Should pay:', safe);

  // List all verified endpoints
  const all = await listVerified();
  console.log('Total verified:', all.total);
}

main().catch(console.error);
