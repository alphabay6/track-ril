import bcrypt from 'bcryptjs';
import { BCRYPT_ROUNDS, PASSWORD_REGEX } from './constants';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function validatePasswordStrength(password: string): { valid: boolean; message: string } {
  if (!PASSWORD_REGEX.test(password)) {
    return {
      valid: false,
      message: 'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.',
    };
  }
  return { valid: true, message: 'Valid' };
}
