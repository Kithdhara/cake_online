import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('customization_options')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw error;

      const grouped = data.reduce((acc, opt) => {
        if (!acc[opt.option_type]) acc[opt.option_type] = [];
        acc[opt.option_type].push(opt);
        return acc;
      }, {});

      return res.status(200).json({ options: data, grouped });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
