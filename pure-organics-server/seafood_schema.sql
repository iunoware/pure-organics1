-- ============================================================================
-- Valam Seafood — Verified MySQL Schema & Idempotent Seed Script
-- Matches the live `seafood_*` tables in `pure_organics` without touching
-- existing Pure Organics tables. No stock/inventory tables are created.
-- ============================================================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS seafood_roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role_key VARCHAR(50) NOT NULL UNIQUE,
  role_name VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seafood_permissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  perm_key VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seafood_role_permissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role_id INT NOT NULL,
  permission_id INT NOT NULL,
  UNIQUE KEY uniq_seafood_rp (role_id, permission_id),
  CONSTRAINT fk_seafood_rp_role FOREIGN KEY (role_id) REFERENCES seafood_roles(id) ON DELETE CASCADE,
  CONSTRAINT fk_seafood_rp_perm FOREIGN KEY (permission_id) REFERENCES seafood_permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seafood_admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role_id INT NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seafood_store_settings (
  id INT PRIMARY KEY,
  config_json JSON NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seafood_delivery_settings (
  id INT PRIMARY KEY,
  config_json JSON NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Seafood Roles (if missing)
INSERT IGNORE INTO seafood_roles (id, role_key, role_name) VALUES
(1, 'SUPER_ADMIN', 'Seafood Super Admin'),
(2, 'ADMIN05', 'Seafood Admin'),
(3, 'STORE_MANAGER03', 'Store Manager'),
(4, 'DISPATCHER001', 'Sunday Dispatcher');

-- Seed Seafood Permissions (NO stock/inventory permissions)
INSERT IGNORE INTO seafood_permissions (perm_key, description) VALUES
('seafood.dashboard.view', 'View Seafood overview KPIs and daily sales'),
('seafood.products.view', 'View Seafood catalog, weights, and cutting options'),
('seafood.products.manage', 'Add, edit, toggle availability, and manage Seafood categories'),
('seafood.orders.view', 'View Seafood customer orders, weights, and cut preferences'),
('seafood.orders.status_update', 'Update Seafood order lifecycle status and dispatch notes'),
('seafood.customers.view', 'View Seafood customer directory and order history'),
('seafood.delivery.manage', 'Manage 7-day ordering toggle, delivery days, and serviceable pincodes'),
('seafood.offers.manage', 'Manage Seafood coupons and discount leads'),
('seafood.cms.manage', 'Manage Seafood storefront CMS banners and announcements'),
('seafood.settings.manage', 'Manage Seafood store/payment settings, roles, and staff accounts');

-- Map Role Permissions
INSERT IGNORE INTO seafood_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM seafood_roles r CROSS JOIN seafood_permissions p
WHERE r.role_key = 'SUPER_ADMIN';

INSERT IGNORE INTO seafood_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM seafood_roles r JOIN seafood_permissions p
ON p.perm_key IN (
  'seafood.dashboard.view', 'seafood.products.view', 'seafood.products.manage',
  'seafood.orders.view', 'seafood.orders.status_update', 'seafood.customers.view',
  'seafood.delivery.manage', 'seafood.offers.manage', 'seafood.cms.manage'
)
WHERE r.role_key = 'ADMIN05';

INSERT IGNORE INTO seafood_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM seafood_roles r JOIN seafood_permissions p
ON p.perm_key IN (
  'seafood.dashboard.view', 'seafood.products.view', 'seafood.products.manage',
  'seafood.orders.view', 'seafood.orders.status_update'
)
WHERE r.role_key = 'STORE_MANAGER03';

INSERT IGNORE INTO seafood_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM seafood_roles r JOIN seafood_permissions p
ON p.perm_key IN ('seafood.orders.view', 'seafood.orders.status_update', 'seafood.delivery.manage')
WHERE r.role_key = 'DISPATCHER001';

-- Seed Default Store & Delivery Settings (id = 1, all 7 days enabled)
INSERT IGNORE INTO seafood_store_settings (id, config_json) VALUES (
  1,
  JSON_OBJECT('brand_name', 'Valam Seafood', 'cod_enabled', true, 'online_payment_enabled', true)
);

INSERT IGNORE INTO seafood_delivery_settings (id, config_json) VALUES (
  1,
  JSON_OBJECT(
    'delivery_day', 'SUNDAY',
    'closed_message', 'Seafood ordering is currently paused by the store admin.',
    'enabled_order_days', JSON_ARRAY('SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'),
    'is_ordering_enabled', true
  )
);

-- Seed Sample Coupons & CMS Content
INSERT IGNORE INTO seafood_coupons (code, discount_type, discount_value, min_order_amount, is_active) VALUES
('CATCH10', 'percentage', 10.00, 499.00, 1),
('HARBOUR50', 'flat', 50.00, 699.00, 1);

INSERT IGNORE INTO seafood_cms_content (content_key, content_json) VALUES
('announcement', JSON_OBJECT(
  'bannerText', 'Fresh Harbour Catch • Cleaned & Ice-Packed on Order',
  'couponCode', 'CATCH10',
  'freeShippingThreshold', 799
)),
('hero', JSON_OBJECT(
  'title', 'Wild-Caught Coastal Seafood',
  'subtitle', 'Cleaned, custom-cut & ice-packed straight from the harbour to your kitchen.',
  'image', '/uploads/seafood/hero-catch.jpg'
));
