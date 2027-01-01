# Celoura Fashion – Database Documentation

PostgreSQL database schemas, migrations, and initialization scripts for the Celoura Haute Couture custom dress ordering platform.

---

## 📌 Connection Credentials

| Property | Value |
|---|---|
| **Database Engine** | PostgreSQL 16 |
| **Host (Local)** | `localhost:5432` |
| **Host (Docker)** | `db:5432` |
| **Database Name** | `postgres` |
| **User** | `postgres` |
| **Password** | `Nethu2002` |
| **PgAdmin URL** | `http://localhost:5050` (Email: `admin@example.com` / Pass: `admin`) |

---

## 📁 Database Files

- **[`db/init.sql`](./init.sql)**: Clean, self-contained SQL script with complete DDL (`CREATE TABLE IF NOT EXISTS`) and DML (`INSERT INTO`) seed data for fresh setups. Automatically executed by Docker on container initialization via `/docker-entrypoint-initdb.d/init.sql`.
- **[`db/celoura_dump.sql`](./celoura_dump.sql)**: Full native PostgreSQL `pg_dump` backup of all tables, sequences, constraints, and rows.

---

## 🗄️ Database Tables Overview

### 1. `users`
Stores user accounts for authentication and access control.
- `id` (BIGSERIAL PRIMARY KEY)
- `name` (VARCHAR)
- `email` (VARCHAR UNIQUE)
- `phone` (VARCHAR)
- `password` (VARCHAR, BCrypt hashed)
- `role` (`ROLE_CUSTOMER` or `ROLE_ADMIN`)
- `created_at` (TIMESTAMP)

### 2. `designs`
Catalogue items spanning all 5 custom garment categories:
- `id` (VARCHAR PRIMARY KEY, e.g. `CEL-DSG-01`)
- `title` (VARCHAR)
- `category` (`Frocks & Gowns`, `Saree Blouses`, `Designer Skirts`, `Couture Blouses`, `Bridal Lehengas`)
- `price` (NUMERIC)
- `price_formatted` (VARCHAR, e.g. `LKR 3,500`)
- `image`, `image2`, `image3` (TEXT)
- `fabric` (VARCHAR — e.g. `Linen`, `Italian Crush`, `Masha`, `Rose Linen`, `Lase Cotton`)
- `color` (VARCHAR)
- `description` (VARCHAR)
- `size_stock` (TEXT — JSON stock counts per size, e.g. `{"XS":2,"S":5,"M":4,"L":3,"XL":2,"XXL":0,"XXXL":0}`)
- `featured` (BOOLEAN)
- `customizable` (BOOLEAN)

### 3. `orders`
Customer collection and custom dress orders with delivery, payment slip, and measurement fields:
- `id` (VARCHAR PRIMARY KEY, e.g. `CEL-8291`)
- `customer_name`, `customer_phone`, `customer_email`
- `delivery_address`, `district`, `postal_code`
- `design_id`, `design_title`, `garment_category`, `colour`, `fabric`, `silhouette`, `neckline`, `sleeve`
- `status` (`Pending`, `Confirmed`, `In Progress`, `Ready`, `Completed`, `Cancelled`)
- `total_amount`, `deposit_paid`
- `payment_method`, `payment_status`, `payment_slip`, `payment_slip_name`
- `event_date`, `order_date`, `estimated_completion`
- `notes` (VARCHAR)
- `assigned_artisan` (e.g. `Celoura Akuressa Atelier`)
- Measurement fields: `bust`, `waist`, `hip`, `shoulder`, `armhole`, `sleeve_length`, `blouse_length`, `lehenga_waist`, `lehenga_length`, `unit`

### 4. `reviews`
Customer reviews and ratings for designs:
- `id` (BIGSERIAL PRIMARY KEY)
- `customer_name`, `customer_email`
- `design_id`, `design_title`, `garment_category`
- `rating` (INTEGER, default `5`)
- `review_title`, `comment`
- `location`, `verified_purchase`, `created_at`

---

## 🔄 How to Restore or Run Manually

### Using `psql` (CLI):
```bash
psql -h localhost -U postgres -d postgres -f db/init.sql
```

### Using Docker:
The `docker-compose.yml` mounts `./db/init.sql` directly to `/docker-entrypoint-initdb.d/init.sql:ro`.
