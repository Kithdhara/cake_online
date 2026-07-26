import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { id, slug, category, featured } = req.query;

      if (id) {
        const { data, error } = await supabase
          .from('cakes')
          .select('*, categories(id, name, slug)')
          .eq('id', id)
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }

      if (slug) {
        const { data, error } = await supabase
          .from('cakes')
          .select('*, categories(id, name, slug)')
          .eq('slug', slug)
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }

      let query = supabase
        .from('cakes')
        .select('*, categories(id, name, slug)')
        .order('id', { ascending: true });

      if (category) {
        const { data: cat } = await supabase
          .from('categories')
          .select('id')
          .eq('slug', category)
          .single();
        if (cat) query = query.eq('category_id', cat.id);
      }

      if (featured === 'true') {
        query = query.eq('featured', true);
      }

      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
