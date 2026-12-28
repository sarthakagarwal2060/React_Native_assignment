# CampusStore Data API Test Evidence (Redacted)

All requests used the **publishable key** (`apikey: <REDACTED_PUBLISHABLE_KEY>`) against `https://<PROJECT_REF>.supabase.co`. No secret keys, passwords, or tokens are included.

## GET all categories

- **Request:** `GET /rest/v1/category?select=id,name,image&order=id.asc`
- **Status:** `200`

```json
[
  {
    "id": 1,
    "name": "Stationery",
    "image": "https://images.unsplash.com/photo-1456324504439-367cee3b3c32?w=300"
  },
  {
    "id": 2,
    "name": "Campus Snacks",
    "image": "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=300"
  },
  {
    "id": 3,
    "name": "Study Gear",
    "image": "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=300"
  },
  {
    "id": 4,
    "name": "Bottles",
    "image": "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300"
  },
  {
    "id": 5,
    "name": "Room Essentials",
    "image": "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=300"
  },
  {
    "id": 6,
    "name": "New Arrivals",
    "image": "https://images.unsplash.com/photo-1496180476017-7e5f5b7ed4b6?w=300"
  }
]
```

## GET all products (first 5 shown)

- **Request:** `GET /rest/v1/products?select=id,category_id,name,quantity,price&order=id.asc&limit=5`
- **Status:** `200`

```json
[
  {
    "id": 1,
    "category_id": 1,
    "name": "A5 Lecture Notebook",
    "quantity": "200 pages",
    "price": 99
  },
  {
    "id": 2,
    "category_id": 1,
    "name": "Campus Gel Pen Set",
    "quantity": "Pack of 5",
    "price": 149
  },
  {
    "id": 3,
    "category_id": 1,
    "name": "Pastel Highlighter Set",
    "quantity": "Pack of 4",
    "price": 129
  },
  {
    "id": 4,
    "category_id": 5,
    "name": "Desktop Storage Box",
    "quantity": "3 sections",
    "price": 399
  },
  {
    "id": 5,
    "category_id": 4,
    "name": "Campus Sports Bottle",
    "quantity": "1 L",
    "price": 299
  }
]
```

## GET products filtered by category_id=1 (Stationery)

- **Request:** `GET /rest/v1/products?select=id,category_id,name,quantity,price&category_id=eq.1&order=id.asc`
- **Status:** `200`

```json
[
  {
    "id": 1,
    "category_id": 1,
    "name": "A5 Lecture Notebook",
    "quantity": "200 pages",
    "price": 99
  },
  {
    "id": 2,
    "category_id": 1,
    "name": "Campus Gel Pen Set",
    "quantity": "Pack of 5",
    "price": 149
  },
  {
    "id": 3,
    "category_id": 1,
    "name": "Pastel Highlighter Set",
    "quantity": "Pack of 4",
    "price": 129
  }
]
```

## GET products priced < 100 sorted ascending

- **Request:** `GET /rest/v1/products?select=id,name,price&price=lt.100&order=price.asc`
- **Status:** `200`

```json
[
  {
    "id": 12,
    "name": "Sticky Notes Pack",
    "price": 69
  },
  {
    "id": 9,
    "name": "Wholegrain Nachos",
    "price": 85
  },
  {
    "id": 1,
    "name": "A5 Lecture Notebook",
    "price": 99
  }
]
```

## Guest PATCH product price (expected 401/403 denied)

- **Request:** `PATCH /rest/v1/products?id=eq.1`
- **Status:** `401`

```json
{
  "code": "42501",
  "details": null,
  "hint": "Grant the required privileges to the current role with: GRANT UPDATE ON public.products TO anon;",
  "message": "permission denied for table products"
}
```

