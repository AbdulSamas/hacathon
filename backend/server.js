import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder-url.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseKey);

app.post('/api/register', async (req, res) => {
  console.log("Register API called"); // Logging as requested
  const data = req.body;
  
  if (supabaseUrl === 'https://placeholder-url.supabase.co') {
    // Mock successful submission if no Supabase configured
    console.log("Mock Submission Data: ", data);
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
