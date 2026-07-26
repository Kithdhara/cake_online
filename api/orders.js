import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { email, id } = req.query;
      let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (id) {
        const { data, error } = await query.eq('id', id).single();
        if (error) throw error;
        return res.status(200).json(data);
      }
      if (email) query = query.eq('customer_email', email);
      const { data, error } = await query.limit(50);
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const {
        customer_name,
        customer_email,
        customer_phone,
        event_type,
        event_date,
        cake_message,
        delivery_address,
        notes,
        total_price,
        cake_id,
        cake_name,
        customizations,
        is_custom_order,
        servings,
      } = req.body;

      if (!customer_name || !customer_email || !customer_phone) {
        return res.status(400).json({ error: 'Name, email, and phone are required' });
      }
      if (!event_type || !event_date) {
        return res.status(400).json({ error: 'Event type and date are required' });
      }

      const { data, error } = await supabase
        .from('orders')
        .insert({
          customer_name,
          customer_email,
          customer_phone,
          event_type,
          event_date,
          cake_message: cake_message || '',
          delivery_address: delivery_address || '',
          notes: notes || '',
          total_price: total_price || 0,
          cake_id: cake_id || null,
          cake_name: cake_name || 'Custom Creation',
          customizations: customizations || {},
          is_custom_order: !!is_custom_order,
          servings: servings || null,
          status: 'pending',
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, status } = req.body;
      if (!id) return res.status(400).json({ error: 'Order id required' });
      const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
