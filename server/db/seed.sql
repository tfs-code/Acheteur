-- Acheteur sample products
-- Empties products (and any cart or order items that use them), then restarts ids at 1.
TRUNCATE products RESTART IDENTITY CASCADE;

INSERT INTO products (name, description, price_pence, image_url, stock, category) VALUES
  ('Linen Throw Blanket', 'Stonewashed linen throw in oatmeal, 130 x 170 cm.', 4500, 'https://picsum.photos/seed/acheteur-throw/600/600', 25, 'home'),
  ('Ceramic Table Lamp', 'Matte white ceramic base with a natural linen shade.', 6800, 'https://picsum.photos/seed/acheteur-lamp/600/600', 12, 'home'),
  ('Soy Wax Candle', 'Hand-poured fig and cedar candle, about 45 hours of burn time.', 1800, 'https://picsum.photos/seed/acheteur-candle/600/600', 60, 'home'),
  ('Stoneware Mug', 'Speckled glaze mug that holds 350 ml.', 1200, 'https://picsum.photos/seed/acheteur-mug/600/600', 80, 'kitchen'),
  ('Oak Chopping Board', 'Solid oak, 40 x 25 cm, finished with food-safe oil.', 3200, 'https://picsum.photos/seed/acheteur-board/600/600', 30, 'kitchen'),
  ('Glass Carafe', 'Mouth-blown glass carafe with a cork stopper, 1 litre.', 2400, 'https://picsum.photos/seed/acheteur-carafe/600/600', 20, 'kitchen'),
  ('Leather Card Holder', 'Vegetable-tanned leather, holds six cards.', 2900, 'https://picsum.photos/seed/acheteur-cardholder/600/600', 40, 'accessories'),
  ('Canvas Tote Bag', 'Heavy cotton canvas with an inside pocket.', 2200, 'https://picsum.photos/seed/acheteur-tote/600/600', 50, 'accessories'),
  ('Wool Beanie', 'Ribbed merino wool beanie, one size.', 2500, 'https://picsum.photos/seed/acheteur-beanie/600/600', 35, 'accessories');