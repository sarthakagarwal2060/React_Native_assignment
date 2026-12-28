-- CampusStore Seed Data (Assignment 7)
-- Inserts 6 original campus categories (5 populated + 1 intentionally empty
-- "New Arrivals" category to verify empty-catalogue UI states) and 15 distinct
-- products, including odd-count categories (3 items each) to verify even two-column
-- grid padding.
-- Resolves category_id by category name instead of assuming sequential IDs.
-- Image URLs use Unsplash HTTPS links (temporary raster photos; may need internet).

insert into public.category (name, image) values
  ('Stationery', 'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?w=300'),
  ('Campus Snacks', 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=300'),
  ('Study Gear', 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=300'),
  ('Bottles', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300'),
  ('Room Essentials', 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=300'),
  ('New Arrivals', 'https://images.unsplash.com/photo-1496180476017-7e5f5b7ed4b6?w=300')
on conflict (name) do nothing;

insert into public.products (category_id, name, image, quantity, price)
select c.id, p.name, p.image, p.quantity, p.price
from (
  values
    ('Stationery', 'Campus Gel Pen Set', 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=300', 'Pack of 5', 149.00),
    ('Stationery', 'A5 Lecture Notebook', 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=300', '200 pages', 99.00),
    ('Stationery', 'Pastel Highlighter Set', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300', 'Pack of 4', 129.00),
    ('Campus Snacks', 'Wholegrain Nachos', 'https://images.unsplash.com/photo-1582169296194-e4d644c48063?w=300', '150 g', 85.00),
    ('Campus Snacks', 'Study Break Trail Mix', 'https://images.unsplash.com/photo-1599599810694-b5ac4dd64b73?w=300', '200 g', 175.00),
    ('Campus Snacks', 'Chocolate Protein Bars', 'https://images.unsplash.com/photo-1622480916113-9000ac49b8f3?w=300', 'Pack of 6', 240.00),
    ('Study Gear', 'LED Desk Lamp', 'https://images.unsplash.com/photo-1534281418007-c3e9e4c8c2f1?w=300', 'USB powered', 799.00),
    ('Study Gear', 'Scientific Calculator', 'https://images.unsplash.com/photo-1613243555978-636c48dc653c?w=300', '1 unit', 645.00),
    ('Study Gear', 'Sticky Notes Pack', 'https://images.unsplash.com/photo-1586282023697-cd6c67e4c2b4?w=300', '6 pads', 69.00),
    ('Bottles', 'Insulated Steel Bottle', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300', '750 ml', 499.00),
    ('Bottles', 'Campus Sports Bottle', 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=300', '1 L', 299.00),
    ('Bottles', 'Flip-Top Desk Tumbler', 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?w=300', '500 ml', 349.00),
    ('Room Essentials', 'Foldable Laundry Basket', 'https://images.unsplash.com/photo-1558997519-83ea9252edf8?w=300', '1 unit', 549.00),
    ('Room Essentials', 'Desktop Storage Box', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300', '3 sections', 399.00),
    ('Room Essentials', 'Clip-On Bedside Fan', 'https://images.unsplash.com/photo-1565183997392-2f6f122e5912?w=300', 'USB rechargeable', 699.00)
) as p(category_name, name, image, quantity, price)
join public.category c on c.name = p.category_name
where not exists (
  select 1
  from public.products existing
  where existing.category_id = c.id and existing.name = p.name
);
