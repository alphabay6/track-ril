export const USER_ROLES = {
  ADMIN: 'ADMIN',
  STAFF: 'STAFF'
} as const;

export const SALE_STATUSES = {
  ACTIVE: 'ACTIVE',
  DELETED: 'DELETED'
} as const;

export const PRIMARY_TYPES = {
  PHONE: 'PHONE',
  ATTACH: 'ATTACH',
  RCP: 'RCP'
} as const;

export const ATTACH_TYPES = {
  SPK: 'SPK',
  BUDS: 'BUDS',
  WATCH: 'WATCH',
  OTHER: 'OTHER'
} as const;

export const PERIOD_TYPES = {
  DAILY: 'DAILY',
  WEEKLY: 'WEEKLY',
  MONTHLY: 'MONTHLY'
} as const;

export const TARGET_TYPES = {
  VALUE: 'VALUE',
  PHONE: 'PHONE',
  RCP: 'RCP',
  ATTACH: 'ATTACH',
  GR: 'GR',
  LEAD: 'LEAD',
  NOB: 'NOB'
} as const;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
export const BCRYPT_ROUNDS = 12;

export const SESSION_COOKIE_NAME = 'session';
export const SESSION_EXPIRY = '24h';

export const RATE_LIMIT_MAX = 5;
export const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes

export const ITEMS_PER_PAGE = 20;

export const TIMEZONE = 'Asia/Kolkata';
export const DATE_FORMAT = 'dd-MMM-yyyy';
export const DAY_FORMAT = 'EEE';
