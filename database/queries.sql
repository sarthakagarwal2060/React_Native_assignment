-- CampusStore SQL Query Exercises (Assignment 7)

-- 1. List all categories and all products
select id, name, image, created_at
from public.category
order by id;

select id, category_id, name, quantity, price, image, created_at
from public.products
order by id;

-- 2. List products belonging to one selected category (e.g., Stationery)
select p.id, p.name, p.quantity, p.price
from public.products p
join public.category c on c.id = p.category_id
where c.name = 'Stationery'
order by p.price asc;

-- 3. Find products by a case-insensitive partial name
select id, name, quantity, price
from public.products
where name ilike '%bottle%';

-- 4. List products priced below ₹100 and sort all products by ascending price
select id, name, quantity, price
from public.products
where price < 100
order by price asc;

select id, name, quantity, price
from public.products
order by price asc;

-- 5. Join products to category names
select
  p.id,
  p.name as product_name,
  c.name as category_name,
  p.quantity,
  p.price
from public.products p
join public.category c on c.id = p.category_id
order by c.name, p.name;

-- 6. Count products per category, including categories without products
select
  c.id,
  c.name as category_name,
  count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.name;

-- 7. Update one product's image URL using a targeted WHERE clause and verify
update public.products
set image = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300'
where name = 'A5 Lecture Notebook';

select id, name, image, price
from public.products
where name = 'A5 Lecture Notebook';
