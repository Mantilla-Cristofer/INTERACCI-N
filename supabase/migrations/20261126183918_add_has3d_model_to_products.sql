ALTER TABLE products ADD COLUMN IF NOT EXISTS has3d_model boolean NOT NULL DEFAULT false;
UPDATE products SET has3d_model = true WHERE id = 'sombrero-crochet-flores';
