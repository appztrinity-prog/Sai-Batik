import './loadEnv.js';

export const BREVO_API_BASE_URL = 'https://api.brevo.com/v3';
export const REQUIRED_EMAIL_VARS = ['BREVO_API_KEY', 'BREVO_SENDER_EMAIL'];
export const OPTIONAL_EMAIL_VARS = ['BREVO_SENDER_NAME', 'ADMIN_EMAIL', 'STORE_NAME'];

const trim = (value) => (value == null ? '' : String(value).trim());

export const getMissingEmailVars = () =>
  REQUIRED_EMAIL_VARS.filter((key) => !trim(process.env[key]));

export const isEmailConfigured = () => getMissingEmailVars().length === 0;

export const getBrevoConfig = () => {
  const apiKey = trim(process.env.BREVO_API_KEY);
  const senderEmail = trim(process.env.BREVO_SENDER_EMAIL);
  const senderName = trim(process.env.BREVO_SENDER_NAME) || trim(process.env.STORE_NAME) || 'Sai Batik';

  return {
    apiKey,
    senderEmail,
    senderName,
    apiUrl: `${BREVO_API_BASE_URL}/smtp/email`,
    configured: Boolean(apiKey && senderEmail),
  };
};

export const getEmailConfigurationError = () => {
  const missing = getMissingEmailVars();
  if (!missing.length) {
    return null;
  }

  return {
    message: `Brevo Email API is not configured. Set ${missing.join(', ')} in backend/.env and restart the server.`,
    missingVars: missing,
  };
};

export const logEmailEnvironment = () => {
  logEmailRuntimeDiagnostics('startup');
};

/** Safe runtime Brevo diagnostics — never logs API keys. */
export const logEmailRuntimeDiagnostics = (context = 'runtime') => {
  const config = getBrevoConfig();
  const missing = getMissingEmailVars();

  console.log(`[brevo] Diagnostics (${context}):`);
  console.log(`[brevo]   BREVO_API_KEY=${config.apiKey ? 'set' : 'MISSING'}`);
  console.log(`[brevo]   BREVO_SENDER_EMAIL=${config.senderEmail || 'MISSING'}`);
  console.log(`[brevo]   BREVO_SENDER_NAME=${config.senderName}`);
  console.log(`[brevo]   configured=${isEmailConfigured()}`);

  if (missing.length) {
    console.warn(`[brevo]   missing variables: ${missing.join(', ')}`);
  }
};
