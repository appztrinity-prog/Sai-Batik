import '../src/config/loadEnv.js';
import { getEmailConfigurationError, logEmailRuntimeDiagnostics } from '../src/config/brevo.js';

logEmailRuntimeDiagnostics('check-email-env');

const error = getEmailConfigurationError();
if (error) {
  console.error(`[check-email-env] FAIL: ${error.message}`);
  process.exit(1);
}

console.log('[check-email-env] OK: All required Brevo Email API environment variables are set.');
