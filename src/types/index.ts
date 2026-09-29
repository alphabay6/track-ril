export type UserRole = 'ADMIN' | 'STAFF';
export type SaleStatus = 'ACTIVE' | 'DELETED';
export type PrimaryType = 'PHONE' | 'ATTACH' | 'RCP';
export type AttachType = 'SPK' | 'BUDS' | 'WATCH' | 'OTHER';
export type PeriodType = 'DAILY' | 'WEEKLY' | 'MONTHLY';
export type TargetType = 'VALUE' | 'PHONE' | 'RCP' | 'ATTACH' | 'GR' | 'LEAD' | 'NOB';
export type ImeiStatus = 'ACTIVE' | 'RELEASED';

export interface User {
  id: number;
  employee_id: string;
  name: string;
  password_hash: string;
  role: UserRole;
  store_id: number | null;
  active: number; // SQLite uses 0/1
  must_change_password: number;
  created_by: number | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  store_name?: string;
}

export interface Store {
  id: number;
  store_code: string;
  store_name: string;
  active: number;
  created_at: string;
  updated_at: string;
}

export interface PhoneModel {
  id: number;
  brand: string;
  model_name: string;
  active: number;
  created_at: string;
}

export interface RcpPlan {
  id: number;
  plan_name: string;
  default_amount: number | null;
  tenure: string | null;
  active: number;
  created_at: string;
}

export interface Target {
  id: number;
  user_id: number;
  period_type: PeriodType;
  target_type: TargetType;
  target_value: number;
  effective_from: string;
  effective_to: string | null;
  created_by: number | null;
  created_at: string;
  updated_at: string;
  // Joined
  employee_id?: string;
  user_name?: string;
}

export interface SaleEntry {
  id: number;
  transaction_id: string;
  user_id: number;
  store_id: number | null;
  sale_date: string;
  pos_no: string;
  bill_no: string;
  primary_type: PrimaryType;

  has_phone: number;
  phone_brand: string | null;
  phone_model: string | null;
  ean: string | null;
  imei: string | null;
  manual_imei: number;
  phone_amount: number;

  has_attach: number;
  attach_type: AttachType | null;
  attach_amount: number;

  has_rcp: number;
  rcp_plan: string | null;
  rcp_amount: number;
  rcp_tenure: string | null;

  total_amount: number;
  gr_value: number;
  leads_count: number;
  notes: string | null;

  status: SaleStatus;
  deleted_at: string | null;
  deleted_by: number | null;
  delete_reason: string | null;

  created_at: string;
  updated_at: string;

  // Joined fields
  employee_id?: string;
  staff_name?: string;
  store_name?: string;
}

export interface ImeiRegistryEntry {
  imei: string;
  first_user_id: number;
  first_transaction_id: string;
  status: ImeiStatus;
  released_by: number | null;
  released_at: string | null;
  release_reason: string | null;
  created_at: string;
}

export interface AuditLog {
  id: number;
  actor_id: number;
  action: string;
  entity_type: string;
  entity_id: string;
  transaction_id: string | null;
  imei: string | null;
  before_json: string | null;
  after_json: string | null;
  reason: string | null;
  ip_address: string | null;
  created_at: string;
  // Joined
  actor_name?: string;
}

export interface LoginLog {
  id: number;
  employee_id: string;
  user_id: number | null;
  success: number;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface SessionPayload {
  userId: number;
  employeeId: string;
  role: UserRole;
  name: string;
  storeId: number | null;
  mustChangePassword?: boolean;
}

export interface DashboardMetric {
  target: number;
  achieved: number;
  percentage: number | null;
}

export interface DashboardSummary {
  value: DashboardMetric;
  phone: DashboardMetric;
  rcp: DashboardMetric;
  attach: DashboardMetric;
  gr: DashboardMetric;
  lead: DashboardMetric;
  nob: DashboardMetric;
}

export interface StaffDashboardData {
  user: {
    name: string;
    employeeId: string;
    storeName: string | null;
  };
  currentDate: string;
  currentDay: string;
  today: DashboardSummary;
  thisWeek: DashboardSummary;
  thisMonth: DashboardSummary;
  recentSales: SaleEntry[];
}

export interface StaffPerformance {
  employeeId: string;
  name: string;
  storeName: string | null;
  value: DashboardMetric;
  phone: DashboardMetric;
  rcp: DashboardMetric;
  attach: DashboardMetric;
  gr: DashboardMetric;
  lead: DashboardMetric;
  nob: DashboardMetric;
}

export interface ExportParams {
  staffId?: number;
  storeId?: number;
  dateFrom: string;
  dateTo: string;
  includeDeleted?: boolean;
  reportType?: string;
}
