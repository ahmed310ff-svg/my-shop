-- هذا الملف لتنصيب جديد بالكامل (D1 فاضية). لو عندك قاعدة شغالة فعلاً، استخدم migration_admin.sql بدل كده.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  pass_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  is_admin INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS attempts (
  key TEXT NOT NULL,
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attempts_key_ts ON attempts(key, ts);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER NOT NULL,
  discount INTEGER NOT NULL DEFAULT 0,
  emoji TEXT NOT NULL DEFAULT '🛍️',
  bg_color TEXT NOT NULL DEFAULT '#e8e1d8',
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  shipping INTEGER NOT NULL,
  total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  product_id INTEGER,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  qty INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- منتجات افتراضية (احذف السطر ده لو مش عايزها)
INSERT INTO products (name_ar,name_en,category,price,discount,emoji,bg_color,active,created_at) VALUES
('تيشيرت قطن','Cotton T-shirt','clothes',250,20,'👕','#bbf7d0',1,strftime('%s','now')*1000),
('جاكيت شتوي','Winter jacket','clothes',780,15,'🧥','#fde68a',1,strftime('%s','now')*1000),
('حذاء رياضي','Sneakers','clothes',650,10,'👟','#bfdbfe',1,strftime('%s','now')*1000),
('سماعة بلوتوث','Bluetooth headphones','electronics',420,22,'🎧','#bfdbfe',1,strftime('%s','now')*1000),
('شاحن سريع','Fast charger','electronics',180,12,'🔌','#bbf7d0',1,strftime('%s','now')*1000),
('ساعة ذكية','Smartwatch','electronics',1200,23,'⌚','#fde68a',1,strftime('%s','now')*1000),
('طقم أكواب','Cup set','home',320,18,'☕','#fecaca',1,strftime('%s','now')*1000),
('مصباح مكتب','Desk lamp','home',290,15,'💡','#fde68a',1,strftime('%s','now')*1000),
('مخدة طبية','Medical pillow','home',210,10,'🛏️','#bfdbfe',1,strftime('%s','now')*1000),
('حقيبة ظهر','Backpack','acc',480,20,'🎒','#bbf7d0',1,strftime('%s','now')*1000),
('نظارة شمس','Sunglasses','acc',350,19,'🕶️','#fecaca',1,strftime('%s','now')*1000),
('محفظة جلد','Leather wallet','acc',300,25,'👛','#fecaca',1,strftime('%s','now')*1000);
