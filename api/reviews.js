import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { featured } = req.query;
      let query = supabase
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false });

      if (featured === 'true') query = query.eq('featured', true);

      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { customer_name, rating, comment, event_type, cake_name } = req.body;

      if (!customer_name || !rating || !comment) {
        return res.status(400).json({ error: 'Name, rating, and comment are required' });
      }
      if (rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5' });
      }

      const { data, error } = await supabase
        .from('reviews')
        .insert({
          customer_name,
          rating: Number(rating),
          comment,
          event_type: event_type || 'General',
          cake_name: cake_name || '',
          featured: false,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return res.status(201).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
