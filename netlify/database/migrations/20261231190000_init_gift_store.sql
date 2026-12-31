-- Initial schema and seed data for Gift Store (Netlify Database / Postgres)

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL DEFAULT '',
  name_de TEXT NOT NULL DEFAULT '',
  desc_ar TEXT NOT NULL DEFAULT '',
  desc_en TEXT NOT NULL DEFAULT '',
  desc_de TEXT NOT NULL DEFAULT '',
  price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  category TEXT NOT NULL DEFAULT 'custom',
  image_url TEXT NOT NULL,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS store_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  store_name TEXT NOT NULL DEFAULT 'دار الهدايا',
  whatsapp_number TEXT NOT NULL DEFAULT '',
  currency TEXT NOT NULL DEFAULT '€',
  instagram_url TEXT NOT NULL DEFAULT '',
  delivery_areas TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO store_settings (id, store_name, whatsapp_number, currency, instagram_url, delivery_areas)
VALUES (
  1,
  'دار الهدايا',
  '',
  '€',
  'https://instagram.com',
  'يتوفر التوصيل السريع داخل المدينة وشحن آمن لجميع المناطق.'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO products (name_ar, name_en, name_de, desc_ar, desc_en, desc_de, price, category, image_url, available)
SELECT * FROM (
  VALUES
    (
      'صينية راتنج لؤلؤية بالخط العربي',
      'Pearl Rose Resin Calligraphy Tray',
      'Perlrosa Harz-Tablett mit Kalligrafie',
      'صينية راتنج يدوية بتموجات وردية ورقائق ذهب فاخرة قابلة للتخصيص بالاسم.',
      'Handmade blush-marble resin tray with delicate gold leaf flakes, customizable with names.',
      'Handgefertigtes Harz-Tablett in Rosa-Marmoroptik mit Blattgold, personalisierbar.',
      42.00::NUMERIC(10,2),
      'resin',
      'products/resin-tray.jpg',
      TRUE
    ),
    (
      'باقة بيوني وورد جوري وردي',
      'Blush Peony & Pink Rose Bouquet',
      'Blush Pfingstrosen & Rosenstrauß',
      'باقة ورود طبيعية ناعمة بتغليف كريمي فاخر وشريط ساتان وردي وبطاقة إهداء.',
      'Fresh blush peonies and roses wrapped in matte cream paper with a silk rose ribbon.',
      'Frische Pfingstrosen und Rosen in cremefarbenem Papier mit rosafarbenem Satinband.',
      55.00::NUMERIC(10,2),
      'bouquets',
      'products/bouquet.jpg',
      TRUE
    ),
    (
      'لوحة شكر جبسية مقوّسة بالروز قولد',
      'Arched Blush Gypsum Thank You Plaque',
      'Bogenförmige Gips-Dankestafel Roségold',
      'لوحة جبس فنية مع قاعدة أنيقة وورد مجفف وتخصيص العبارة حسب مناسبتك.',
      'Minimalist arched gypsum plaque on a stand with dried baby''s breath and rose-gold lettering.',
      'Elegante Gips-Tafel mit Standfuß, Trockenblumen und personalisierbarer Schrift.',
      29.00::NUMERIC(10,2),
      'plaques',
      'products/plaque.jpg',
      TRUE
    ),
    (
      'بوكس الإهداء البناتي الفاخر',
      'Luxury Blush Keepsake Gift Box',
      'Luxuriöse Blush-Geschenkbox',
      'تنسيق خاص يضم وروداً وردية، شمعة جبسية معطرة، وكوستر راتنج بلمسة ذهبية.',
      'Curated pastel box with pink roses, ribbed gypsum scented candle, and a pearl resin coaster.',
      'Liebevoll zusammengestellte Box mit Rosen, Duftkerze aus Gips und Harz-Untersetzer.',
      68.00::NUMERIC(10,2),
      'custom',
      'products/custom-box.jpg',
      TRUE
    )
) AS seed(name_ar, name_en, name_de, desc_ar, desc_en, desc_de, price, category, image_url, available)
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1);
