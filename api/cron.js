export default async function handler(req, res) {
  try {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      return res.status(500).json({ error: 'Missing environment variables' });
    }

    const response = await fetch(`${supabaseUrl}/rest/v1/categories?select=*&limit=1`, {
      method: 'GET',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });

    return res.status(200).json({ 
      status: 'success', 
      message: 'Pinged Supabase', 
      dbStatus: response.status 
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
