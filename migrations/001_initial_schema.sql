-- Reliance Digital Staff Sales Tracker — Database Schema
-- Turso/libSQL (SQLite compatible)

CREATE TABLE IF NOT EXISTS stores (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('ACTIVE', 'INACTIVE')) DEFAULT 'ACTIVE',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('ADMIN', 'STAFF')),
    store_id TEXT REFERENCES stores(id),
    status TEXT NOT NULL CHECK(status IN ('ACTIVE', 'INACTIVE')) DEFAULT 'ACTIVE',
    must_change_password INTEGER NOT NULL DEFAULT 1,
    created_by INTEGER REFERENCES users(id),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS phone_models (
    id TEXT PRIMARY KEY,
    brand TEXT NOT NULL,
    name TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('ACTIVE', 'INACTIVE')) DEFAULT 'ACTIVE',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(brand, name)
);

CREATE TABLE IF NOT EXISTS rcp_plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    amount REAL NOT NULL,
    tenure_months INTEGER NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('ACTIVE', 'INACTIVE')) DEFAULT 'ACTIVE',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS targets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    period_type TEXT NOT NULL CHECK(period_type IN ('DAILY', 'WEEKLY', 'MONTHLY')),
    target_type TEXT NOT NULL CHECK(target_type IN ('VALUE', 'PHONE', 'RCP', 'ATTACH', 'GR', 'LEAD', 'NOB')),
    target_value REAL NOT NULL,
    effective_from TEXT NOT NULL,
    effective_to TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sales_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transaction_id TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL REFERENCES users(id),
    store_id TEXT REFERENCES stores(id),
    sale_date TEXT NOT NULL,
    pos_no TEXT NOT NULL,
    bill_no TEXT NOT NULL,
    primary_type TEXT NOT NULL CHECK(primary_type IN ('PHONE', 'ATTACH', 'RCP')),

    has_phone INTEGER NOT NULL DEFAULT 0,
    phone_brand TEXT,
    phone_model TEXT,
    ean TEXT,
    imei TEXT,
    manual_imei INTEGER NOT NULL DEFAULT 0,
    phone_amount REAL DEFAULT 0,

    has_attach INTEGER NOT NULL DEFAULT 0,
    attach_type TEXT CHECK(attach_type IN ('SPK', 'BUDS', 'WATCH', 'OTHER') OR attach_type IS NULL),
    attach_amount REAL DEFAULT 0,

    has_rcp INTEGER NOT NULL DEFAULT 0,
    rcp_plan TEXT,
    rcp_amount REAL DEFAULT 0,
    rcp_tenure TEXT,

    total_amount REAL NOT NULL DEFAULT 0,
    gr_value REAL NOT NULL DEFAULT 0,
    leads_count INTEGER NOT NULL DEFAULT 0,
    notes TEXT,

    status TEXT NOT NULL CHECK(status IN ('ACTIVE', 'DELETED')) DEFAULT 'ACTIVE',
    deleted_at TEXT,
    deleted_by INTEGER REFERENCES users(id),
    delete_reason TEXT,

    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS imei_registry (
    imei TEXT PRIMARY KEY,
    first_user_id INTEGER NOT NULL REFERENCES users(id),
    first_transaction_id TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('ACTIVE', 'SOLD', 'RELEASED')) DEFAULT 'ACTIVE',
    released_by INTEGER REFERENCES users(id),
    released_at TEXT,
    release_reason TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_id INTEGER NOT NULL REFERENCES users(id),
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    transaction_id TEXT,
    imei TEXT,
    before_json TEXT,
    after_json TEXT,
    reason TEXT,
    ip_address TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS login_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id TEXT NOT NULL,
    user_id INTEGER,
    success INTEGER NOT NULL DEFAULT 0,
    ip_address TEXT,
    user_agent TEXT,
    created_at TEXT NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sales_user_date ON sales_entries(user_id, sale_date);
CREATE INDEX IF NOT EXISTS idx_sales_status ON sales_entries(status);
CREATE INDEX IF NOT EXISTS idx_sales_store_date ON sales_entries(store_id, sale_date);
CREATE INDEX IF NOT EXISTS idx_sales_pos_bill ON sales_entries(pos_no, bill_no);
CREATE INDEX IF NOT EXISTS idx_sales_transaction_id ON sales_entries(transaction_id);
CREATE INDEX IF NOT EXISTS idx_targets_user ON targets(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_login_employee ON login_logs(employee_id);

-- Partial unique index: one active IMEI per sales_entries
CREATE UNIQUE INDEX IF NOT EXISTS idx_sales_active_imei
ON sales_entries(imei)
WHERE imei IS NOT NULL AND status = 'ACTIVE';
