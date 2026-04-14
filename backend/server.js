import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;
const REGISTRATION_LIMIT = 100;
let mockRegistrationCount = 0;

app.use(cors());
app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder-url.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseKey);

async function getRegistrationCount() {
  if (supabaseUrl === 'https://placeholder-url.supabase.co') {
    return mockRegistrationCount;
  }

  const { count, error } = await supabase
    .from('registrations')
    .select('id', { count: 'exact', head: true });

  if (error) throw error;
  return count ?? 0;
}

app.get('/api/registration-count', async (req, res) => {
  try {
    const count = await getRegistrationCount();
    return res.status(200).json({ count, limit: REGISTRATION_LIMIT });
  } catch (error) {
    console.error('Error fetching registration count:', error);
    return res.status(500).json({ error: 'Failed to fetch registration count' });
  }
});

app.post('/api/register', async (req, res) => {
  console.log("Register API called"); // Logging as requested
  const incoming = req.body || {};

  try {
    const count = await getRegistrationCount();
    if (count >= REGISTRATION_LIMIT) {
      return res.status(400).json({ error: 'Registration limit reached (Max 100)' });
    }
  } catch (error) {
    console.error('Error checking registration limit:', error);
    return res.status(500).json({ error: 'Failed to validate registration limit' });
  }

  const type = incoming.registration_type;
  if (type !== 'Solo' && type !== 'Duo') {
    return res.status(400).json({ error: 'registration_type must be "Solo" or "Duo".' });
  }

  if (!incoming.lead_name || !incoming.phone || !incoming.email || !incoming.status) {
    return res.status(400).json({ error: 'lead_name, phone, email, and status are required.' });
  }

  if (type === 'Duo') {
    const m2 = incoming.member2 || {};
    if (!m2.name || !m2.phone || !m2.email) {
      return res.status(400).json({ error: 'Duo registrations must include member2: { name, phone, email }.' });
    }
  }

  // Keep DB compatibility: if your table only allows Solo/Team, store Duo as Team and
  // persist member2 details inside `team_members` as JSON text.
  const registration_type = type === 'Duo' ? 'Team' : 'Solo';
  const team_members = JSON.stringify({
    member2: type === 'Duo' ? incoming.member2 : null,
    profile:
      incoming.status === 'Student'
        ? { collegeName: incoming.collegeName, course: incoming.course }
        : { jobRole: incoming.jobRole, companyName: incoming.companyName },
    socials: { instagram: incoming.instagram, linkedin: incoming.linkedin },
  });

  const data = {
    registration_type,
    team_members,
    status: incoming.status,
    lead_name: incoming.lead_name,
    email: incoming.email,
    phone: incoming.phone,
  };
  
  if (supabaseUrl === 'https://placeholder-url.supabase.co') {
    // Mock successful submission if no Supabase configured
    console.log("Mock Submission Data: ", data);
    mockRegistrationCount += 1;
    return res.status(200).json({ message: 'MOCK DEFAULT: Registration successful! Initialize Supabase to save data.' });
  }

  try {
    const { error } = await supabase.from('registrations').insert([data]);
    if (error) throw error;
    res.status(200).json({ message: 'Registration successful! Entering the Matrix...' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message || 'Something went wrong. Try again.' });
  }
});

app.get('/api/registrations', async (req, res) => {
  if (supabaseUrl === 'https://placeholder-url.supabase.co') {
    // Mock data
    return res.status(200).json([
        { id: '1', name: 'Neo', email: 'neo@matrix.net', phone: '1234567890', registration_type: 'Solo', status: 'Working Professional', company_name: 'Meta', job_role: 'Chosen One' },
        { id: '2', name: 'Trinity', email: 'trin@matrix.net', phone: '0987654321', registration_type: 'Team', team_name: 'Nebuchadnezzar', team_members: 'Morpheus, Apoc', status: 'Working Professional', company_name: 'Zion', job_role: 'Captain' },
        { id: '3', name: 'Student Hacker', email: 'hack@college.edu', phone: '111222333', registration_type: 'Solo', status: 'Student', course_degree: 'B.S. Cybernetics' }
    ]);
  }

  try {
    const { data, error } = await supabase.from('registrations').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching data:', error);
    res.status(500).json({ error: 'Failed to fetch registrations' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
