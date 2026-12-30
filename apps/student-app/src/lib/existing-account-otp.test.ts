import { describe, expect, it } from 'vitest';
import { existingAccountOtpRequest, existingAccountOtpVerification } from './existing-account-otp';

describe('existing-account email sign-in', () => {
  it('never requests creation of a new account and fixes the callback to the current origin', () => {
    expect(existingAccountOtpRequest(' learner@example.test ', 'https://student.example.test')).toEqual({
      email: 'learner@example.test',
      options: { shouldCreateUser: false, emailRedirectTo: 'https://student.example.test/auth/callback' },
    });
    expect(existingAccountOtpRequest('', 'https://student.example.test')).toBeNull();
    expect(existingAccountOtpRequest('learner@example.test', 'javascript:alert(1)')).toBeNull();
    expect(existingAccountOtpRequest('learner@example.test', 'https://student.example.test/other')).toBeNull();
  });
  it('builds a code-verification request only for supplied bounded input', () => {
    expect(existingAccountOtpVerification(' learner@example.test ', ' 123456 ')).toEqual({ email: 'learner@example.test', token: '123456', type: 'email' });
    expect(existingAccountOtpVerification('', '123456')).toBeNull();
    expect(existingAccountOtpVerification('learner@example.test', '')).toBeNull();
    expect(existingAccountOtpVerification('learner@example.test', 'x'.repeat(129))).toBeNull();
  });
});
