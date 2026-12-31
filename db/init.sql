-- ==============================================================================
-- Celoura Haute Couture Platform - PostgreSQL Database Initialization Script
-- Database: postgres (or celoura)
-- Address: No. 129, Yakabedda, Matara road, Akuressa, Sri Lanka
-- Hotline: 0771699754 (+94 77 169 9754)
-- Email: nethunanayakkara315@gmail.com
-- ==============================================================================

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- ROLE_ADMIN, ROLE_CUSTOMER
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. DESIGNS TABLE (5 Core Garment Categories)
CREATE TABLE IF NOT EXISTS public.designs (
    id VARCHAR(255) PRIMARY KEY, -- e.g. CEL-DSG-01
    title VARCHAR(255) NOT NULL,
    category VARCHAR(255) NOT NULL, -- Frocks & Gowns, Saree Blouses, Designer Skirts, Couture Blouses, Bridal Lehengas
    price NUMERIC(38, 2) NOT NULL,
    price_formatted VARCHAR(255),
    image TEXT NOT NULL,
    image2 TEXT,
    image3 TEXT,
    fabric VARCHAR(255),
    color VARCHAR(255),
    embroidery VARCHAR(1000),
    silhouette VARCHAR(255),
    description VARCHAR(2000),
    size_stock TEXT DEFAULT '{"XS":0,"S":0,"M":0,"L":0,"XL":0,"XXL":0,"XXXL":0}',
    featured BOOLEAN DEFAULT false,
    customizable BOOLEAN DEFAULT true
);

-- Ensure existing databases have the new multi-photo and stock columns
ALTER TABLE IF EXISTS public.designs
    ADD COLUMN IF NOT EXISTS image2 TEXT,
    ADD COLUMN IF NOT EXISTS image3 TEXT,
    ADD COLUMN IF NOT EXISTS size_stock TEXT DEFAULT '{"XS":0,"S":0,"M":0,"L":0,"XL":0,"XXL":0,"XXXL":0}';

-- 3. ORDERS TABLE (With Delivery Details, Payment Slip & Custom Measurements)
CREATE TABLE IF NOT EXISTS public.orders (
    id VARCHAR(255) PRIMARY KEY, -- e.g. CEL-8291
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    delivery_address VARCHAR(1000),
    district VARCHAR(255),
    postal_code VARCHAR(255),
    design_id VARCHAR(255),
    design_title VARCHAR(255),
    garment_category VARCHAR(255),
    colour VARCHAR(255),
    fabric VARCHAR(255),
    silhouette VARCHAR(255),
    neckline VARCHAR(255),
    sleeve VARCHAR(255),
    status VARCHAR(50) NOT NULL DEFAULT 'Pending', -- Pending, Confirmed, In Progress, Ready, Completed, Cancelled
    total_amount NUMERIC(38, 2),
    deposit_paid NUMERIC(38, 2) DEFAULT 0.00,
    payment_method VARCHAR(255) DEFAULT 'Direct Bank Deposit',
    payment_status VARCHAR(50) DEFAULT 'Unpaid', -- Unpaid, Deposit Paid, Fully Paid
    payment_slip TEXT,
    payment_slip_name VARCHAR(255),
    event_date DATE,
    order_date DATE DEFAULT CURRENT_DATE,
    estimated_completion DATE,
    notes VARCHAR(2000),
    assigned_artisan VARCHAR(255) DEFAULT 'Celoura Akuressa Atelier',
    design_image TEXT,
    custom_reference_image TEXT,
    is_custom_design BOOLEAN DEFAULT false,
    custom_design_notes VARCHAR(2000),
    
    -- Tailoring Measurement Fields
    bust VARCHAR(50),
    waist VARCHAR(50),
    hip VARCHAR(50),
    shoulder VARCHAR(50),
    armhole VARCHAR(50),
    sleeve_length VARCHAR(50),
    blouse_length VARCHAR(50),
    lehenga_waist VARCHAR(50),
    lehenga_length VARCHAR(50),
    unit VARCHAR(20) DEFAULT 'inches'
);

-- Ensure existing databases have delivery and payment slip columns
ALTER TABLE IF EXISTS public.orders
    ADD COLUMN IF NOT EXISTS delivery_address VARCHAR(1000),
    ADD COLUMN IF NOT EXISTS district VARCHAR(255),
    ADD COLUMN IF NOT EXISTS postal_code VARCHAR(255),
    ADD COLUMN IF NOT EXISTS payment_method VARCHAR(255) DEFAULT 'Direct Bank Deposit',
    ADD COLUMN IF NOT EXISTS payment_slip TEXT,
    ADD COLUMN IF NOT EXISTS payment_slip_name VARCHAR(255);

-- 4. APPOINTMENTS TABLE (In-Person Atelier Consultations)
CREATE TABLE IF NOT EXISTS public.appointments (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    visit_date DATE NOT NULL,
    time_slot VARCHAR(50) NOT NULL,
    service_interest VARCHAR(255),
    notes VARCHAR(1000),
    status VARCHAR(50) DEFAULT 'Pending', -- Pending, Confirmed, Completed, Cancelled
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. REVIEWS & RATINGS TABLE
CREATE TABLE IF NOT EXISTS public.reviews (
    id BIGSERIAL PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255),
    design_id VARCHAR(255),
    design_title VARCHAR(255),
    rating INTEGER NOT NULL DEFAULT 5,
    review_title VARCHAR(255),
    comment VARCHAR(2000) NOT NULL,
    garment_category VARCHAR(255),
    location VARCHAR(255) DEFAULT 'Sri Lanka',
    verified_purchase BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==============================================================================
-- SEED DATA INSERTION
-- ==============================================================================

-- A. SEED ADMIN USER (Password encoded with BCrypt)
-- admin@celourafashion.com -> admin123
INSERT INTO public.users (name, email, phone, password, role, created_at)
VALUES 
('Celoura Admin', 'admin@celourafashion.com', '0771699754', '$2a$10$P0QQFRZS7on9E.vSV3EUoeqHZ30MJYWU7U1qD5ZEHXhZJhg7pdj8W', 'ROLE_ADMIN', CURRENT_TIMESTAMP)
ON CONFLICT (email) DO NOTHING;

-- B. CLEANUP LEGACY / UNWANTED SAMPLE RECORDS
DELETE FROM public.users WHERE email = 'ayyesha.j@example.com';
DELETE FROM public.orders WHERE id = 'CEL-8291' AND design_id = 'CEL-DSG-07';

-- C. DESIGNS (Created dynamically via Admin Panel)
-- No static seed designs inserted
