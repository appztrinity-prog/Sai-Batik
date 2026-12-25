import '../src/config/loadEnv.js';
import { getBrevoConfig, getEmailConfigurationError } from '../src/config/brevo.js';
import { verifyEmailConnection } from '../src/services/emailService.js';

const configError = getEmailConfigurationError();
if (configError) {
  console.error(`[test-brevo-email] FAIL: ${configError.message}`);
  process.exit(1);
}

const config = getBrevoConfig();
console.log(`[test-brevo-email] Verifying Brevo Email API for sender ${config.senderEmail}...`);
const result = await verifyEmailConnection();

if (!result.verified) {
  console.error(`[test-brevo-email] FAIL: ${result.error || 'Verification failed'}`);
  process.exit(1);
}

console.log('[test-brevo-email] PASS: Brevo Email API verified.');
