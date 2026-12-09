-- Run this SQL in your Supabase Dashboard -> SQL Editor

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password TEXT NOT NULL,
  status BOOLEAN NOT NULL DEFAULT TRUE,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'low' CHECK (priority IN ('low', 'medium', 'high')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'completed')),
  assigned_to UUID NOT NULL,
  assigned_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT tasks_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES public.users(id) ON DELETE CASCADE,
  CONSTRAINT tasks_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON public.tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_by ON public.tasks(assigned_by);

-- If using a publishable/anon key on the backend, disable RLS AND grant table permissions to anon/authenticated.
-- Recommended for production: switch backend env to SUPABASE_SERVICE_ROLE_KEY (secret key),
-- revoke anon/authenticated grants, and enable RLS on both tables.
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks DISABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.users TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.tasks TO anon, authenticated;

-- Optional starter accounts:
-- Admin: joshwa@gmail.com / admin123
-- User:  vibin@gmail.com  / user123
INSERT INTO public.users (email, name, password, status, role)
VALUES
  ('joshwa@gmail.com', 'Joshwa', '$2b$10$rtUtVFsRgwJ5mY8UYpwnou4O0dlJYkWM9G5ckdMRp3Tj6gaT7Ba9y', TRUE, 'admin'),
  ('vibin@gmail.com', 'Vibin', '$2b$10$jBncCV9C9yvLN8tfk6NuOeI.YUJMiDsZVzuvt5McAqDeG0.BQ/6sG', TRUE, 'user')
ON CONFLICT (email) DO NOTHING;
