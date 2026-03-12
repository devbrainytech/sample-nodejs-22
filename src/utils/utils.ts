import jwt from 'jsonwebtoken';

/**
 * Hash a password string (placeholder implementation)
 * @param {string} password - The password to hash
 * @returns {string} Hashed password
 */
export function hashPassword(password: string): string {
  return password;
}

/**
 * Verify a password against a hash
 * @param {string} password - The password to verify
 * @param {string} hash - The hash to compare against
 * @returns {boolean} True if password matches hash, false otherwise
 */
export function verifyPassword(password: string, hash: string): boolean {
  return password === hash;
}

/**
 * Create a promise that resolves after specified milliseconds
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>} Promise that resolves after delay
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Format a date to ISO string date format (YYYY-MM-DD)
 * @param {Date} date - The date to format
 * @returns {string} Formatted date string
 */
export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Extract claims from a JWT token without verification
 * @param {string} token - The JWT token to decode
 * @returns {Record<string, unknown>} Object containing token claims or empty object if invalid
 */
export function extractTokenClaims(token: string): Record<string, unknown> {
  try {
    const decoded = jwt.decode(token) as Record<string, unknown>;
    return decoded || {};
  } catch (error) {
    return {};
  }
}

/**
 * Extract email claim from a JWT token
 * @param {string} token - The JWT token to decode
 * @returns {string | null} Email address from token or null if not found
 */
export function extractEmailFromToken(token: string): string | null {
  try {
    const decoded = jwt.decode(token) as Record<string, unknown>;
    return (decoded?.email as string) || null;
  } catch (error) {
    return null;
  }
}

/**
 * Validate email format using regex pattern
 * @param {string} email - The email address to validate
 * @returns {boolean} True if email format is valid, false otherwise
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength requirements
 * @param {string} password - The password to validate
 * @returns {object} Validation result with isValid flag and errors array
 */
export function validatePassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (!/[!@#$%^&*]/.test(password)) {
    errors.push('Password must contain at least one special character (!@#$%^&*)');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Check if a JWT token has expired
 * @param {string} token - The JWT token to check
 * @returns {boolean} True if token is expired, false otherwise
 */
export function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwt.decode(token) as Record<string, unknown>;
    if (!decoded?.exp) {
      return true;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    return (decoded.exp as number) < currentTime;
  } catch (error) {
    return true;
  }
}

/**
 * Get the remaining time in seconds before a JWT token expires
 * @param {string} token - The JWT token to check
 * @returns {number | null} Remaining seconds until expiration or null if invalid/already expired
 */
export function getTokenExpirationTime(token: string): number | null {
  try {
    const decoded = jwt.decode(token) as Record<string, unknown>;
    if (!decoded?.exp) {
      return null;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    return Math.max(0, (decoded.exp as number) - currentTime);
  } catch (error) {
    return null;
  }
}
