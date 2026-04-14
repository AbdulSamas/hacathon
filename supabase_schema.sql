-- Create the participants/teams registrations table
CREATE TABLE registrations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  registration_type TEXT NOT NULL CHECK (registration_type IN ('Solo', 'Team')),
  team_name TEXT,
  team_members TEXT,
  status TEXT NOT NULL CHECK (status IN ('Student', 'Working Professional')),
  course_degree TEXT,
  company_name TEXT,
  job_role TEXT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  instagram_link TEXT,
  linkedin_link TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Note: Because this is a hackathon, we might want to ensure emails or team names are unique
-- But for simplicity we'll just allow inserts.

-- Enable Row Level Security (RLS)
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts (so anyone can register from the form)
CREATE POLICY "Allow anonymous inserts"
ON registrations FOR INSERT
TO anon
WITH CHECK (true);

-- Allow reading all registrations (For Admin Dashboard).
-- In a real production app, restrict this policy to authenticated Admin users only!
CREATE POLICY "Allow public reads for admin dashboard"
ON registrations FOR SELECT
TO anon
USING (true);
