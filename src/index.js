'use strict';

const DEFAULT_BASE_URL = 'https://api.smartflowproai.com/pqs';
const DEFAULT_TIMEOUT = 5000;

/**
 * Verify if an x402 endpoint is registered and trusted by PQS CA.
 *
 * @param {string} endpointUrl - The endpoint URL to verify
 * @param {Object} [options]
 * @param {string} [options.baseUrl] - PQS CA base URL
 * @param {number} [options.timeout] - Request timeout in ms
 * @returns {Promise<{trusted: boolean, cert: object|null, score: number|null, tier: string|null, eas_uid: string|null, raw: object}>}
 */
async function verifyEndpoint(endpointUrl, options = {}) {
  const baseUrl = options.baseUrl || DEFAULT_BASE_URL;
  const timeout = options.timeout || DEFAULT_TIMEOUT;

  const response = await fetch(
    `${baseUrl}/verify?endpoint=${encodeURIComponent(endpointUrl)}`,
    { signal: AbortSignal.timeout(timeout) }
  );

  if (!response.ok) {
    throw new Error(`PQS verify failed: HTTP ${response.status}`);
  }

  const data = await response.json();

  return {
    trusted: data.valid === true,
    cert: data.cert || null,
    score: data.pqs_score || null,
    tier: data.pqs_tier || null,
    eas_uid: data.eas_uid || null,
    raw: data
  };
}

/**
 * Quick check: should an agent pay this endpoint?
 *
 * @param {string} endpointUrl - The endpoint URL to check
 * @param {Object} [options]
 * @param {string} [options.baseUrl] - PQS CA base URL
 * @param {number} [options.timeout] - Request timeout in ms
 * @param {number} [options.minScore] - Minimum PQS score required (default: 0)
 * @returns {Promise<boolean>}
 */
async function shouldPay(endpointUrl, options = {}) {
  try {
    const result = await verifyEndpoint(endpointUrl, options);
    const minScore = options.minScore || 0;
    return result.trusted && (result.score === null || result.score >= minScore);
  } catch {
    return false;
  }
}

/**
 * List all verified endpoints from PQS CA.
 *
 * @param {Object} [options]
 * @param {string} [options.baseUrl] - PQS CA base URL
 * @param {number} [options.timeout] - Request timeout in ms
 * @returns {Promise<Object>} - { total, ca_public_key, certs: [...] }
 */
async function listVerified(options = {}) {
  const baseUrl = options.baseUrl || DEFAULT_BASE_URL;
  const timeout = options.timeout || DEFAULT_TIMEOUT;

  const response = await fetch(`${baseUrl}/certs`, {
    signal: AbortSignal.timeout(timeout)
  });

  if (!response.ok) {
    throw new Error(`PQS list failed: HTTP ${response.status}`);
  }

  return response.json();
}

/**
 * Check PQS CA health status.
 *
 * @param {Object} [options]
 * @param {string} [options.baseUrl] - PQS CA base URL
 * @param {number} [options.timeout] - Request timeout in ms
 * @returns {Promise<Object>}
 */
async function health(options = {}) {
  const baseUrl = options.baseUrl || DEFAULT_BASE_URL;
  const timeout = options.timeout || DEFAULT_TIMEOUT;

  const response = await fetch(`${baseUrl}/health`, {
    signal: AbortSignal.timeout(timeout)
  });

  return response.json();
}

/**
 * Get PQS CA statistics.
 *
 * @param {Object} [options]
 * @param {string} [options.baseUrl] - PQS CA base URL
 * @param {number} [options.timeout] - Request timeout in ms
 * @returns {Promise<Object>}
 */
async function stats(options = {}) {
  const baseUrl = options.baseUrl || DEFAULT_BASE_URL;
  const timeout = options.timeout || DEFAULT_TIMEOUT;

  const response = await fetch(`${baseUrl}/stats`, {
    signal: AbortSignal.timeout(timeout)
  });

  return response.json();
}

module.exports = { verifyEndpoint, shouldPay, listVerified, health, stats };
