import {
  BREVO_API_BASE_URL,
  getBrevoConfig,
  getEmailConfigurationError,
  getMissingEmailVars,
  isEmailConfigured,
  logEmailEnvironment,
  logEmailRuntimeDiagnostics,
} from '../config/brevo.js';
import { buildWhatsAppLink } from '../utils/whatsapp.js';

const truncate = (text, max = 120) => {
  if (!text) return '';
  return text.length <= max ? text : `${text.slice(0, max)}...`;
};

export {
  isEmailConfigured,
  getMissingEmailVars,
  getEmailConfigurationError,
  logEmailEnvironment,
  logEmailRuntimeDiagnostics,
};

export const verifyEmailConnection = async () => {
  logEmailEnvironment();

  const configError = getEmailConfigurationError();
  if (configError) {
    console.warn('[email-service] Brevo API verification skipped — configuration incomplete.');
    return { configured: false, verified: false, missingVars: configError.missingVars };
  }

  const config = getBrevoConfig();
  try {
    const response = await fetch(`${BREVO_API_BASE_URL}/account`, {
      method: 'GET',
      headers: {
        accept: 'application/json',
        'api-key': config.apiKey,
      },
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      const message = errorBody.message || `Brevo API returned status ${response.status}`;
      console.error(`[email-service] Brevo API verification failed: ${message}`);
      return { configured: true, verified: false, error: message };
    }

    console.log('[email-service] Brevo Email API verified successfully.');
    return { configured: true, verified: true };
  } catch (error) {
    console.error(`[email-service] Brevo API verification failed: ${error.message}`);
    return { configured: true, verified: false, error: error.message };
  }
};

const getMailDefaults = () => {
  const config = getBrevoConfig();
  const fromEmail = config.senderEmail || 'noreply@saibatik.lk';
  const fromName = config.senderName || 'Sai Batik';
  const adminEmail = process.env.ADMIN_EMAIL?.trim() || fromEmail;
  return { fromEmail, fromName, adminEmail };
};

const sendMailSafe = async ({ fromEmail, fromName, to, subject, text, html }) => {
  const configError = getEmailConfigurationError();
  if (configError) {
    return {
      sent: false,
      simulated: true,
      missingVars: configError.missingVars,
      error: configError.message,
    };
  }

  const config = getBrevoConfig();
  const recipients = (Array.isArray(to) ? to : [to])
    .filter(Boolean)
    .map((email) => ({ email: String(email).trim() }));

  if (!recipients.length) {
    return {
      sent: false,
      simulated: false,
      error: 'Recipient email address is required',
    };
  }

  const payload = {
    sender: {
      name: fromName || config.senderName,
      email: fromEmail || config.senderEmail,
    },
    to: recipients,
    subject,
    ...(html ? { htmlContent: html } : {}),
    ...(text ? { textContent: text } : {}),
  };

  try {
    const response = await fetch(config.apiUrl, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': config.apiKey,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errorMessage = data.message || `Brevo API error (${response.status})`;
      console.error('[email-service] Failed to send email via Brevo API.');
      console.error(`[email-service]   To: ${recipients.map((r) => r.email).join(', ')}`);
      console.error(`[email-service]   Subject: ${subject}`);
      console.error(`[email-service]   Status: ${response.status} Message: ${errorMessage}`);
      return {
        sent: false,
        simulated: false,
        error: errorMessage,
        code: data.code || String(response.status),
      };
    }

    console.log(
      `[email-service] Email sent via Brevo API to ${recipients.map((r) => r.email).join(', ')} (messageId=${data.messageId || 'n/a'})`
    );
    return { sent: true, simulated: false, messageId: data.messageId };
  } catch (error) {
    console.error(`[email-service] Brevo API request error: ${error.message}`);
    return {
      sent: false,
      simulated: false,
      error: error.message,
      code: error.code,
    };
  }
};

const logSimulatedEmail = (label, details) => {
  if (process.env.NODE_ENV === 'production') {
    console.warn(`[email-service] ${label} — Brevo Email API unavailable, email not sent.`);
    return;
  }
  console.log(`[email-service] ${label} (simulated — Brevo Email API not configured)`);
  Object.entries(details).forEach(([key, value]) => {
    console.log(`[email-service] ${key}: ${value}`);
  });
};

export const sendEnquiryReplyEmail = async ({ to, customerName, subject, replyMessage }) => {
  const { fromEmail, fromName } = getMailDefaults();
  const mailSubject = subject?.startsWith('Re:') ? subject : `Re: ${subject || 'Your Enquiry'}`;
  const textBody = `Hi ${customerName || 'Customer'},\n\n${replyMessage}\n\n---\n${fromName}`;

  if (!isEmailConfigured()) {
    logSimulatedEmail('Enquiry reply', { To: to, Subject: mailSubject });
    return { sent: false, simulated: true };
  }

  return sendMailSafe({
    fromEmail,
    fromName,
    to,
    subject: mailSubject,
    text: textBody,
  });
};

export const sendPasswordResetEmail = async ({ to, resetUrl }) => {
  const { fromEmail, fromName } = getMailDefaults();
  const subject = 'Password Reset Request';
  const textBody = [
    'Hello,',
    '',
    'We received a request to reset your password for Sai Batik.',
    '',
    'Click the link below to reset your password:',
    '',
    resetUrl,
    '',
    'This link expires in 1 hour.',
    '',
    'If you did not request this, please ignore this email.',
    '',
    'Regards,',
    'Sai Batik',
  ].join('\n');

  console.log('[email-service] Preparing password reset email...');
  console.log(`[email-service]   Recipient: ${to}`);
  console.log(`[email-service]   Subject: ${subject}`);
  console.log(`[email-service]   Reset URL: ${resetUrl}`);
  logEmailRuntimeDiagnostics('sendPasswordResetEmail');

  if (!isEmailConfigured()) {
    const configError = getEmailConfigurationError();
    logSimulatedEmail('Password reset', { To: to, Subject: subject, 'Reset URL': resetUrl });
    return {
      sent: false,
      simulated: true,
      missingVars: configError?.missingVars || getMissingEmailVars(),
      error: configError?.message,
    };
  }

  return sendMailSafe({
    fromEmail,
    fromName,
    to,
    subject,
    text: textBody,
    html: `
      <p>Hello,</p>
      <p>We received a request to reset your password for Sai Batik.</p>
      <p>Click the link below to reset your password:</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>This link expires in 1 hour.</p>
      <p>If you did not request this, please ignore this email.</p>
      <p>Regards,<br/>Sai Batik</p>
    `,
  });
};

export const sendEmailChangeOtpEmail = async ({ to, otpCode }) => {
  const { fromEmail, fromName } = getMailDefaults();
  const subject = 'Verify Your New Email Address - Sai Batik';
  const textBody = [
    'Hello,',
    '',
    'You are receiving this email because you requested to change your account email address on Sai Batik.',
    '',
    'Please use the following One-Time Password (OTP) to complete the verification process:',
    '',
    `   ${otpCode}`,
    '',
    'This verification code is valid for 10 minutes.',
    '',
    'If you did not initiate this change, please ignore this email and ensure your account password remains secure.',
    '',
    'Regards,',
    'Sai Batik',
  ].join('\n');

  const htmlBody = `
    <p>Hello,</p>
    <p>You are receiving this email because you requested to change your account email address on Sai Batik.</p>
    <p>Please use the following One-Time Password (OTP) to complete the verification process:</p>
    <h2 style="font-size: 24px; letter-spacing: 4px; padding: 12px; background-color: #F8F5EF; display: inline-block; border-radius: 4px; color: #0e4765;">${otpCode}</h2>
    <p>This verification code is valid for <strong>10 minutes</strong>.</p>
    <p>If you did not initiate this change, please ignore this email and ensure your account password remains secure.</p>
    <p>Regards,<br/>Sai Batik</p>
  `;

  console.log('[email-service] Preparing email change OTP email...');
  console.log(`[email-service]   Recipient: ${to}`);
  console.log(`[email-service]   Subject: ${subject}`);
  logEmailRuntimeDiagnostics('sendEmailChangeOtpEmail');

  if (!isEmailConfigured()) {
    const configError = getEmailConfigurationError();
    logSimulatedEmail('Email change OTP', { To: to, Subject: subject, OTP: otpCode });
    return {
      sent: false,
      simulated: true,
      missingVars: configError?.missingVars || getMissingEmailVars(),
      error: configError?.message || 'Brevo Email API not configured',
    };
  }

  return sendMailSafe({
    fromEmail,
    fromName,
    to,
    subject,
    text: textBody,
    html: htmlBody,
  });
};

export { buildWhatsAppLink, truncate };
