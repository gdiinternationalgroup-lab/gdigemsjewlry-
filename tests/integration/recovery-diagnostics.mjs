// Never return an upstream message, URL, identity, token, or arbitrary code.
const authCodes = new Set([
  'invalid_credentials', 'email_not_confirmed', 'user_not_found',
  'over_request_rate_limit', 'over_email_send_rate_limit',
  'mfa_factor_not_found', 'mfa_challenge_expired', 'mfa_verification_failed',
  'mfa_verification_rejected', 'mfa_factor_name_conflict',
  'insufficient_aal', 'unexpected_failure',
  'P0001', '22P02', '0A000', '40P01', '42P01', '42P10', '42P17', '55P03', '57P01', 'XX000',
]);
export function safeErrorCode(error) {
  const code = error?.code;
  if (typeof code === 'string' && (/^[0-9]{5}$/.test(code) || /^PGRST[0-9]{3}$/.test(code) || authCodes.has(code))) return code;
  return 'withheld';
}
export function safeStatus(error) {
  const n = Number(error?.status ?? error?.statusCode);
  return Number.isInteger(n) && n >= 100 && n <= 599 ? String(n) : 'unknown';
}
export class RecoveryOperationError extends Error {
  constructor(label, error) {
    super('Recovery operation failed');
    this.label = label;
    this.safeCode = safeErrorCode(error);
    this.safeStatus = safeStatus(error);
  }
}
