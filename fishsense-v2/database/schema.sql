-- ============================================================
-- FishSense AI v2.0 — Complete Database Schema
-- Paste this ENTIRE file into Supabase SQL Editor and click Run
-- ============================================================

DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS catches CASCADE;
DROP TABLE IF EXISTS spots CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- USERS
CREATE TABLE users (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  phone       VARCHAR(15)  UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,
  language    VARCHAR(20)  DEFAULT 'hindi',
  state       VARCHAR(50),
  district    VARCHAR(50),
  avatar_url  VARCHAR(255),
  created_at  TIMESTAMP DEFAULT NOW()
);

-- SPOTS (community-submitted fishing spots)
CREATE TABLE spots (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      UUID REFERENCES users(id) ON DELETE SET NULL,
  name         VARCHAR(150) NOT NULL,
  latitude     DECIMAL(10,8) NOT NULL,
  longitude    DECIMAL(11,8) NOT NULL,
  water_type   VARCHAR(30),
  fish_species TEXT[]  DEFAULT '{}',
  best_time    VARCHAR(100),
  best_bait    VARCHAR(150),
  state        VARCHAR(50),
  district     VARCHAR(50),
  description  TEXT,
  upvotes      INTEGER DEFAULT 0,
  is_verified  BOOLEAN DEFAULT FALSE,
  photo_url    VARCHAR(255),
  created_at   TIMESTAMP DEFAULT NOW()
);

-- CATCHES (personal fishing log)
CREATE TABLE catches (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  spot_id     UUID REFERENCES spots(id) ON DELETE SET NULL,
  species     VARCHAR(100),
  weight_kg   DECIMAL(5,2),
  length_cm   DECIMAL(5,2),
  bait_used   VARCHAR(150),
  technique   VARCHAR(100),
  photo_url   VARCHAR(255),
  notes       TEXT,
  is_released BOOLEAN DEFAULT FALSE,
  moon_phase  VARCHAR(50),
  weather     JSONB DEFAULT '{}',
  created_at  TIMESTAMP DEFAULT NOW()
);

-- POSTS (community feed)
CREATE TABLE posts (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  spot_id    UUID REFERENCES spots(id) ON DELETE SET NULL,
  catch_id   UUID REFERENCES catches(id) ON DELETE SET NULL,
  caption    TEXT,
  photo_url  VARCHAR(255),
  likes      INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- COMMENTS
CREATE TABLE comments (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id    UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  content    TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- INDEXES
CREATE INDEX idx_spots_location ON spots(latitude, longitude);
CREATE INDEX idx_spots_state    ON spots(state);
CREATE INDEX idx_catches_user   ON catches(user_id);
CREATE INDEX idx_posts_time     ON posts(created_at DESC);

-- RLS
ALTER TABLE users   ENABLE ROW LEVEL SECURITY;
ALTER TABLE spots   ENABLE ROW LEVEL SECURITY;
ALTER TABLE catches ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts   ENABLE ROW LEVEL SECURITY;

CREATE POLICY "spots_public_read"    ON spots   FOR SELECT USING (true);
CREATE POLICY "posts_public_read"    ON posts   FOR SELECT USING (true);
CREATE POLICY "catches_public_read"  ON catches FOR SELECT USING (true);
CREATE POLICY "spots_insert"         ON spots   FOR INSERT WITH CHECK (true);
CREATE POLICY "catches_insert"       ON catches FOR INSERT WITH CHECK (true);
CREATE POLICY "posts_insert"         ON posts   FOR INSERT WITH CHECK (true);
CREATE POLICY "spots_update"         ON spots   FOR UPDATE USING (true);

-- SAMPLE DATA — 15 verified spots across India
INSERT INTO spots (name,latitude,longitude,water_type,fish_species,best_time,best_bait,state,district,description,is_verified) VALUES
('Ganga Ghat — Varanasi',         25.3176, 83.0062,'river',    ARRAY['Rohu','Catla','Mrigal','Catfish'],      'Early morning 5AM–8AM','Rice balls, Mustard cake', 'Uttar Pradesh','Varanasi',   'Ancient ghats. Massive Rohu population near bridge pillars.',          TRUE),
('Chilika Lake — Main Basin',      19.7167, 85.3167,'lake',     ARRAY['Hilsa','Mullet','Pomfret','Barramundi'],'Morning 6AM–10AM',     'Shrimp, Silver lure',      'Odisha',       'Puri',       'Asia largest brackish lagoon. Boat fishing.',                          TRUE),
('Vembanad Lake — Kumarakom',       9.5500, 76.4200,'backwater',ARRAY['Pearl Spot','Mullet','Catfish'],        'Morning 6AM–9AM',      'Shrimp, Bread',            'Kerala',       'Kottayam',   'Famous Kerala backwater. Best Pearl Spot (Karimeen) destination.',     TRUE),
('Jim Corbett — Ramganga River',   29.5300, 78.9000,'river',    ARRAY['Golden Mahseer','Goonch Catfish'],      'Morning 5AM–9AM',      'Ragi balls, Live bait',    'Uttarakhand',  'Pauri',      'World-famous Mahseer river. Permit required.',                        TRUE),
('Cauvery — Bhimeshwari',          12.0600, 77.2100,'river',    ARRAY['Mahseer','Snakehead','Rohu'],           'Morning 5AM–9AM',      'Ragi balls, Earthworms',   'Karnataka',    'Mandya',     'Mahseer catch & release zone. Beautiful forest setting.',             TRUE),
('Chambal River — Dholpur',        26.7100, 77.8900,'river',    ARRAY['Mahseer','Catfish','Rohu','Catla'],     'Early morning',        'Live bait, Ragi balls',    'Rajasthan',    'Dholpur',    'Cleanest river in India. Excellent Mahseer and Goonch.',              TRUE),
('Gobind Sagar — Bilaspur',        31.4167, 76.4000,'reservoir',ARRAY['Rohu','Catla','Mahseer','Catfish'],     'Morning and evening',  'Rice balls, Earthworms',   'Himachal Pradesh','Bilaspur', 'Largest HP reservoir. Variety of freshwater species.',                TRUE),
('Loktak Lake — Moirang',          24.5500, 93.8000,'lake',     ARRAY['Snakehead','Catfish','Local Carps'],    'Morning',              'Rice balls, Earthworms',   'Manipur',      'Bishnupur',  'NE India largest lake. Unique floating islands (phumdis).',           TRUE),
('Pichavaram Mangroves',           11.4300, 79.7700,'estuary',  ARRAY['Mullet','Barramundi','Snapper'],        'Morning',              'Shrimp, Worms',            'Tamil Nadu',   'Cuddalore',  'World 2nd largest mangrove. Boat permits needed.',                    TRUE),
('Wular Lake — Bandipora',         34.3500, 74.5500,'lake',     ARRAY['Brown Trout','Common Carp','Rohu'],     'Morning 6AM–10AM',     'Earthworms, Fly lures',    'Jammu & Kashmir','Bandipora','India largest freshwater lake. Trout fishing.',                       TRUE),
('Hooghly River — Kolkata',        22.5726, 88.3639,'river',    ARRAY['Hilsa','Rohu','Catla','Chital'],        'Morning monsoon',      'Silver lure, Rice balls',  'West Bengal',  'Kolkata',    'Hilsa migration route. Famous July–September.',                       TRUE),
('Koyna Reservoir — Satara',       17.4000, 73.7500,'reservoir',ARRAY['Mahseer','Catla','Rohu','Snakehead'],   'Morning',              'Ragi balls, Live bait',    'Maharashtra',  'Satara',     'Western Ghats reservoir. Mahseer conservation.',                      TRUE),
('Sassoon Dock — Mumbai',          18.9219, 72.8311,'sea',      ARRAY['Pomfret','Bombay Duck','Seer Fish'],    'Early morning',        'Shrimp, Squid strips',     'Maharashtra',  'Mumbai',     'Historic dock. Boat charters for offshore.',                          TRUE),
('Brahmaputra — Dibrugarh',        27.4728, 94.9120,'river',    ARRAY['Golden Mahseer','Singhara','Catfish'],  'Morning',              'Ragi balls, Live bait',    'Assam',        'Dibrugarh',  'Mighty Brahmaputra. Large fish. Boat essential.',                     TRUE),
('Havelock Island — Andaman',      11.9833, 92.9833,'sea',      ARRAY['Giant Trevally','Dogtooth Tuna','GT'],  'Dawn 5AM–7AM',         'GT lure, Trolling lure',   'Andaman & Nicobar','S Andaman','World-class GT fishing. Permit required.',                          TRUE);

-- Verify: SELECT COUNT(*) FROM spots;
