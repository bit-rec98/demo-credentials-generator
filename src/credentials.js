import { randomInt } from 'node:crypto';

export const DEFAULT_ROLES = ['admin', 'user'];
export const DEFAULT_DOMAIN = 'example.com';
export const DEFAULT_LENGTH = 16;
export const MIN_LENGTH = 12;
// bcrypt ignores everything after 72 bytes, so stay below that.
export const MAX_LENGTH = 64;

// Look-alike characters (0/O, 1/l/I) are left out because visitors may type these by hand.
// "@" is the only symbol: common password rules accept it, and it needs no quoting in .env files.
const LETTERS = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
const ALPHABET = `${LETTERS}23456789@`;
const REQUIRED = [/^[a-zA-Z]/, /[a-z]/, /[A-Z]/, /[0-9]/, /@/];

const ROLE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const MAX_ROLE_LENGTH = 32;

// Names reserved by RFC 2606 and RFC 6761: they never belong to a real person's mailbox.
const RESERVED_DOMAIN =
  /^(?=.{1,180}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)*(example\.(com|net|org)|example|test|invalid|localhost)$/;

export function generatePassword(length = DEFAULT_LENGTH) {
  if (!Number.isInteger(length) || length < MIN_LENGTH || length > MAX_LENGTH) {
    throw new Error(`Password length must be a whole number from ${MIN_LENGTH} to ${MAX_LENGTH}.`);
  }

  // Retrying whole passwords, instead of patching characters in, keeps every valid one equally likely.
  for (;;) {
    const password = Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
    if (REQUIRED.every((rule) => rule.test(password))) return password;
  }
}

function normalizeRoles(roles) {
  if (roles.length === 0) throw new Error('At least one role is required.');

  const normalized = roles.map((role) => role.trim().toLowerCase());
  for (const role of normalized) {
    if (!ROLE.test(role) || role.length > MAX_ROLE_LENGTH) {
      throw new Error(
        `Invalid role "${role}". Use up to ${MAX_ROLE_LENGTH} letters, digits and single hyphens, starting with a letter.`,
      );
    }
  }
  const repeated = normalized.find((role, index) => normalized.indexOf(role) !== index);
  if (repeated) throw new Error(`Role "${repeated}" is repeated.`);
  return normalized;
}

/** Returns one `{ role, email, password }` account per role. */
export function generateCredentials({
  roles = DEFAULT_ROLES,
  domain = DEFAULT_DOMAIN,
  length = DEFAULT_LENGTH,
  samePassword = false,
} = {}) {
  const roleNames = normalizeRoles(roles);
  const host = domain.toLowerCase();
  if (!RESERVED_DOMAIN.test(host)) {
    throw new Error(
      `Domain "${domain}" is not reserved for examples. Use example.com, example.net, example.org, or a name ending in .test, .example, .invalid or .localhost.`,
    );
  }

  const shared = samePassword ? generatePassword(length) : undefined;
  return roleNames.map((role) => ({
    role,
    email: `${role}.demo@${host}`,
    password: shared ?? generatePassword(length),
  }));
}
