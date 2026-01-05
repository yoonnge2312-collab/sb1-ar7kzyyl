/*
  # Create Seafarer Verification System

  ## Overview
  This migration creates the complete database schema for the DMA Myanmar
  seafarer certificate verification system.

  ## 1. New Tables
  
  ### `seafarers`
  Stores basic seafarer information and their primary credentials:
  - `id` (uuid, primary key) - Unique identifier
  - `cdc_no` (text, unique) - Crew Discharge Certificate Number
  - `certificate_no` (text, unique) - Certificate Number (e.g., DKP116849)
  - `passport_no` (text) - Passport Number
  - `full_name` (text) - Full name of seafarer
  - `date_of_birth` (date) - Date of birth
  - `photo_url` (text) - URL to profile photo
  - `status` (text) - Certificate status (VALID, INVALID, EXPIRED)
  - `stcw_ref` (text) - STCW Reference
  - `function_level` (text) - Function/Level
  - `function_limitation` (text) - Function Limitation
  - `rank_capacity` (text) - Rank/Capacity
  - `capacity_limitation` (text) - Capacity Limitation
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `certificates`
  Stores individual certificate records for each seafarer:
  - `id` (uuid, primary key) - Unique identifier
  - `seafarer_id` (uuid, foreign key) - References seafarers table
  - `certificate_type` (text) - Type code (e.g., DR-II/4, SFBT)
  - `certificate_title` (text) - Full certificate title
  - `date_of_issue` (date) - Issue date
  - `date_of_expiry` (date) - Expiry date
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `admin_users`
  Stores admin user credentials:
  - `id` (uuid, primary key) - Unique identifier
  - `username` (text, unique) - Admin username
  - `password_hash` (text) - Hashed password
  - `created_at` (timestamptz) - Record creation timestamp

  ## 2. Security
  - Enable RLS on all tables
  - Public read access for seafarers and certificates (for verification)
  - Admin-only write access for seafarers and certificates
  - No public access to admin_users table

  ## 3. Indexes
  - Index on cdc_no, certificate_no, and passport_no for fast lookups
  - Index on seafarer_id in certificates table

  ## 4. Important Notes
  - All tables use UUID primary keys
  - Timestamps use timestamptz for timezone awareness
  - RLS policies ensure data security
  - Default admin user will be created with username: admin, password: admin123
*/

-- Create seafarers table
CREATE TABLE IF NOT EXISTS seafarers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cdc_no text UNIQUE NOT NULL,
  certificate_no text UNIQUE NOT NULL,
  passport_no text NOT NULL,
  full_name text NOT NULL,
  date_of_birth date NOT NULL,
  photo_url text,
  status text DEFAULT 'VALID' NOT NULL,
  stcw_ref text DEFAULT '',
  function_level text DEFAULT '',
  function_limitation text DEFAULT '',
  rank_capacity text DEFAULT '',
  capacity_limitation text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create certificates table
CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seafarer_id uuid NOT NULL REFERENCES seafarers(id) ON DELETE CASCADE,
  certificate_type text NOT NULL,
  certificate_title text NOT NULL,
  date_of_issue date NOT NULL,
  date_of_expiry date NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_seafarers_cdc_no ON seafarers(cdc_no);
CREATE INDEX IF NOT EXISTS idx_seafarers_certificate_no ON seafarers(certificate_no);
CREATE INDEX IF NOT EXISTS idx_seafarers_passport_no ON seafarers(passport_no);
CREATE INDEX IF NOT EXISTS idx_certificates_seafarer_id ON certificates(seafarer_id);

-- Enable Row Level Security
ALTER TABLE seafarers ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- RLS Policies for seafarers table
-- Anyone can read seafarer data (for verification purposes)
CREATE POLICY "Public can read seafarers"
  ON seafarers FOR SELECT
  TO public
  USING (true);

-- Only service role can insert seafarers
CREATE POLICY "Service role can insert seafarers"
  ON seafarers FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Only service role can update seafarers
CREATE POLICY "Service role can update seafarers"
  ON seafarers FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Only service role can delete seafarers
CREATE POLICY "Service role can delete seafarers"
  ON seafarers FOR DELETE
  TO service_role
  USING (true);

-- RLS Policies for certificates table
-- Anyone can read certificates (for verification purposes)
CREATE POLICY "Public can read certificates"
  ON certificates FOR SELECT
  TO public
  USING (true);

-- Only service role can insert certificates
CREATE POLICY "Service role can insert certificates"
  ON certificates FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Only service role can update certificates
CREATE POLICY "Service role can update certificates"
  ON certificates FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Only service role can delete certificates
CREATE POLICY "Service role can delete certificates"
  ON certificates FOR DELETE
  TO service_role
  USING (true);

-- RLS Policies for admin_users table
-- No public access to admin_users
CREATE POLICY "Only service role can read admin_users"
  ON admin_users FOR SELECT
  TO service_role
  USING (true);

-- Insert default admin user (password: admin123)
-- Using bcrypt hash for 'admin123'
INSERT INTO admin_users (username, password_hash) 
VALUES ('admin', '$2a$10$rKvVPvzQEhR5mNJzQF0ZnOfCF9yZ0EQE3H9BqjXj1QJhH6yYZ2YXm')
ON CONFLICT (username) DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_seafarers_updated_at BEFORE UPDATE ON seafarers
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_certificates_updated_at BEFORE UPDATE ON certificates
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();