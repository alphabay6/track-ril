import { z } from 'zod';
import { PASSWORD_REGEX } from './constants';

export const loginSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  password: z.string().min(1, 'Password is required'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().regex(
    PASSWORD_REGEX,
    'Password must be at least 8 characters with one uppercase, one lowercase, one number, and one special character.'
  ),
});

export const createSaleSchema = z.object({
  posNo: z.string().min(1, 'POS number is required'),
  billNo: z.string().min(1, 'Bill number is required'),
  primaryType: z.enum(['PHONE', 'ATTACH', 'RCP']),

  hasPhone: z.boolean().default(false),
  phoneBrand: z.string().nullable().optional(),
  phoneModel: z.string().trim().nullable().optional(),
  ean: z.string().nullable().optional(),
  imei: z.string().trim().nullable().optional(),
  manualImei: z.boolean().default(false),
  phoneAmount: z.number().nonnegative().default(0),

  hasAttach: z.boolean().default(false),
  attachType: z.enum(['SPK', 'BUDS', 'WATCH', 'OTHER']).nullable().optional(),
  attachAmount: z.number().nonnegative().default(0),

  hasRcp: z.boolean().default(false),
  rcpPlan: z.string().nullable().optional(),
  rcpAmount: z.number().nonnegative().default(0),
  rcpTenure: z.string().nullable().optional(),

  totalAmount: z.number().nonnegative().default(0),
  grValue: z.number().nonnegative().default(0),
  leadsCount: z.number().int().nonnegative().default(0),
  notes: z.string().nullable().optional(),
}).superRefine((data, context) => {
  if (data.hasPhone) {
    if (!data.phoneModel?.trim()) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Model name is required', path: ['phoneModel'] });
    }
    if (!data.imei) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'IMEI is required for phone sales', path: ['imei'] });
    } else if (!/^\d{15}$/.test(data.imei)) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'IMEI must be exactly 15 digits', path: ['imei'] });
    }
  }
  if (data.hasAttach && !data.attachType) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'Attach type is required for accessory sales', path: ['attachType'] });
  }
  if (data.hasRcp && !data.rcpPlan) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'RCP plan is required', path: ['rcpPlan'] });
  }
  if (data.hasRcp && !data.rcpTenure) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'RCP tenure is required', path: ['rcpTenure'] });
  }
});

export const createStaffSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  employeeId: z.string().min(1, 'Employee ID is required'),
  password: z.string().regex(PASSWORD_REGEX, 'Password does not meet complexity requirements'),
  role: z.enum(['ADMIN', 'STAFF']),
  storeId: z.number().int().positive().nullable().optional(),
  active: z.boolean().default(true),
  // Optional initial targets
  targets: z.object({
    value: z.number().nonnegative().optional(),
    phone: z.number().nonnegative().optional(),
    rcp: z.number().nonnegative().optional(),
    attach: z.number().nonnegative().optional(),
    gr: z.number().nonnegative().optional(),
    lead: z.number().nonnegative().optional(),
    nob: z.number().nonnegative().optional(),
  }).optional(),
});

export const updateStaffSchema = z.object({
  name: z.string().min(1).optional(),
  role: z.enum(['ADMIN', 'STAFF']).optional(),
  storeId: z.number().int().positive().nullable().optional(),
  active: z.boolean().optional(),
});

export const resetPasswordSchema = z.object({
  newPassword: z.string().regex(PASSWORD_REGEX, 'Password does not meet complexity requirements'),
});

export const createTargetSchema = z.object({
  userId: z.number().int().positive(),
  periodType: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']),
  targetType: z.enum(['VALUE', 'PHONE', 'RCP', 'ATTACH', 'GR', 'LEAD', 'NOB']),
  targetValue: z.number().nonnegative(),
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  effectiveTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});

export const updateTargetSchema = z.object({
  targetValue: z.number().nonnegative().optional(),
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  effectiveTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});

export const deleteSaleSchema = z.object({
  reason: z.string().min(1, 'Reason is required'),
  releaseImei: z.boolean().default(false),
});

export const restoreSaleSchema = z.object({
  reason: z.string().min(1, 'Reason is required'),
});

export const releaseImeiSchema = z.object({
  imei: z.string().min(1, 'IMEI is required'),
  reason: z.string().min(1, 'Reason is required'),
});

export const exportQuerySchema = z.object({
  staffId: z.string().optional(),
  storeId: z.string().optional(),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  includeDeleted: z.string().optional(),
  reportType: z.string().optional(),
});
