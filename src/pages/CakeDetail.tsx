import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import type { Cake, CustomizationOption } from '../lib/types';
import { formatLKR } from '../lib/format';

const TYPE_LABELS: Record<string, string> = {
  size: 'Size',
  flavor: 'Sponge & flavour',
  frosting: 'Frosting & finish',
  dietary: 'Dietary',
};

export default function CakeDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [cake, setCake] = useState<Cake | null>(null);
  const [grouped, setGrouped] = useState<Record<string, CustomizationOption[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<number | null>(null);

  const [selected, setSelected] = useState<Record<string, number>>({});
  const [cakeMessage, setCakeMessage] = useState('');
  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    event_type: 'Birthday',
    event_date: '',
    delivery_address: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [cRes, oRes] = await Promise.all([
          fetch(`/api/cakes?slug=${slug}`),
          fetch('/api/customizations'),
        ]);
        const c = await cRes.json();
        const o = await oRes.json();
        if (!cRes.ok) throw new Error(c.error || 'Cake not found');
        setCake(c);
        setGrouped(o.grouped || {});

        const defaults: Record<string, number> = {};
        Object.entries(o.grouped || {}).forEach(([type, opts]) => {
          const list = opts as CustomizationOption[];
          if (list[0]) defaults[type] = list[0].id;
        });
        setSelected(defaults);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    if (slug) load();
  }, [slug]);

  const selectedOptions = useMemo(() => {
    const all = Object.values(grouped).flat();
    return Object.values(selected)
      .map((id) => all.find((o) => o.id === id))
      .filter(Boolean) as CustomizationOption[];
  }, [selected, grouped]);

  const total = useMemo(() => {
    if (!cake) return 0;
    const delta = selectedOptions.reduce((s, o) => s + Number(o.price_delta || 0), 0);
    return Number(cake.base_price) + delta;
  }, [cake, selectedOptions]);

  const servings = useMemo(() => {
    const size = selectedOptions.find((o) => o.option_type === 'size');
    if (!size) return cake?.serves_info || '';
    const m = size.name.match(/(\d+)\s*–\s*(\d+)|(\d+)\+/);
    if (m) return m[0].includes('+') ? `${m[3]}+ guests` : `${m[1]}–${m[2]} guests`;
    return size.description || size.name;
  }, [selectedOptions, cake]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.customer_name.trim()) e.customer_name = 'Name is required';
    if (!form.customer_email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email))
      e.customer_email = 'Valid email required';
    if (!form.customer_phone.trim() || form.customer_phone.trim().length < 9)
      e.customer_phone = 'Valid phone required';
    if (!form.event_date) e.event_date = 'Event date required';
    else if (new Date(form.event_date) < new Date(new Date().toDateString()))
      e.event_date = 'Date must be today or later';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cake || !validate()) return;
    setSubmitting(true);
    setError('');
    try {
      const customizations: Record<string, string> = {};
      selectedOptions.forEach((o) => {
        customizations[o.option_type] = o.name;
      });
      if (cakeMessage.trim()) customizations.message = cakeMessage.trim();

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          cake_id: cake.id,
          cake_name: cake.name,
          cake_message: cakeMessage,
          total_price: total,
          customizations,
          is_custom_order: false,
          servings: parseInt(String(servings).replace(/\D/g, ''), 10) || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order failed');
      setSuccess(data.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-32">
        <LoadingSpinner label="Loading cake…" />
      </div>
    );
  }

  if (!cake) {
    return (
      <div className="pt-40 pb-20 text-center">
        <p className="text-[#8a735a]">{error || 'Cake not found'}</p>
        <Link to="/shop" className="mt-4 inline-block text-[#b85c38]">
          Back to shop
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-[70vh] pt-36 pb-20 px-5 flex items-center justify-center bg-[#faf6f1]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md text-center"
        >
          <div className="mx-auto w-14 h-14 rounded-full bg-[#e8f0e4] flex items-center justify-center mb-6">
            <Check className="text-[#4a7c59]" size={28} />
          </div>
          <h1 className="font-display text-3xl text-[#3d2b1f]">Order received</h1>
          <p className="mt-4 text-[#8a735a] leading-relaxed">
            Thank you — your request for <strong className="text-[#3d2b1f]">{cake.name}</strong> is
            with us (ref #{success}). We'll confirm flavours and delivery within one working day.
          </p>
          <p className="mt-2 text-sm text-[#b85c38]">Total estimate: {formatLKR(total)}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3 bg-[#3d2b1f] text-white text-[12px] tracking-[0.16em] uppercase"
            >
              Continue browsing
            </button>
            <Link
              to="/gallery"
              className="px-6 py-3 border border-[#d4c4b0] text-[#3d2b1f] text-[12px] tracking-[0.16em] uppercase"
            >
              See past orders
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const typeOrder = ['size', 'flavor', 'frosting', 'dietary'];

  return (
    <div className="bg-[#faf6f1] pt-24 md:pt-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-10 md:py-14">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm text-[#8a735a] hover:text-[#b85c38] mb-8"
        >
          <ArrowLeft size={16} /> Back to cakes
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative aspect-[4/5] bg-[#ebe3d9] overflow-hidden lg:sticky lg:top-28 lg:self-start"
          >
            <img src={cake.image_url} alt={cake.name} className="w-full h-full object-cover" />
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}>
            {cake.categories?.name && (
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#b85c38]">
                {cake.categories.name}
              </p>
            )}
            <h1 className="mt-2 font-display text-4xl md:text-5xl text-[#3d2b1f]">{cake.name}</h1>
            <p className="mt-4 text-[#8a735a] leading-relaxed">{cake.description}</p>
            <p className="mt-3 text-sm text-[#5c4a3a]">Serves: {servings || cake.serves_info}</p>

            <div className="mt-6 flex items-baseline gap-3 border-b border-[#e8ddd0] pb-6">
              <span className="font-display text-3xl text-[#3d2b1f]">{formatLKR(total)}</span>
              <span className="text-sm text-[#8a735a]">estimated · incl. selected options</span>
            </div>

            <form onSubmit={submit} className="mt-8 space-y-8">
              {typeOrder.map((type) => {
                const opts = grouped[type];
                if (!opts?.length) return null;
                return (
                  <fieldset key={type}>
                    <legend className="text-[11px] tracking-[0.2em] uppercase text-[#5c4a3a] mb-3">
                      {TYPE_LABELS[type] || type}
                    </legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {opts.map((opt) => {
                        const active = selected[type] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSelected((s) => ({ ...s, [type]: opt.id }))}
                            className={`text-left px-4 py-3 border transition-all ${
                              active
                                ? 'border-[#b85c38] bg-[#b85c38]/8 ring-1 ring-[#b85c38]'
                                : 'border-[#e8ddd0] hover:border-[#d4c4b0] bg-white/50'
                            }`}
                          >
                            <span className="block text-sm text-[#3d2b1f]">{opt.name}</span>
                            <span className="block text-xs text-[#8a735a] mt-0.5">
                              {Number(opt.price_delta) === 0
                                ? 'Included'
                                : Number(opt.price_delta) > 0
                                  ? `+ ${formatLKR(opt.price_delta)}`
                                  : formatLKR(opt.price_delta)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}

              <div>
                <label className="text-[11px] tracking-[0.2em] uppercase text-[#5c4a3a] block mb-2">
                  Message on cake <span className="normal-case tracking-normal text-[#8a735a]">(optional)</span>
                </label>
                <input
                  value={cakeMessage}
                  onChange={(e) => setCakeMessage(e.target.value)}
                  maxLength={60}
                  placeholder="e.g. Happy 30th, Amali"
                  className="w-full border border-[#e8ddd0] bg-white px-4 py-3 text-sm text-[#3d2b1f] outline-none focus:border-[#b85c38]"
                />
              </div>

              <div className="pt-4 border-t border-[#e8ddd0]">
                <h2 className="font-display text-2xl text-[#3d2b1f] mb-1">Your details</h2>
                <p className="text-sm text-[#8a735a] mb-6">We'll confirm within one working day.</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(
                    [
                      ['customer_name', 'Full name', 'text'],
                      ['customer_email', 'Email', 'email'],
                      ['customer_phone', 'Phone', 'tel'],
                      ['event_date', 'Event date', 'date'],
                    ] as const
                  ).map(([key, label, type]) => (
                    <div key={key} className={key === 'customer_name' || key === 'customer_email' ? 'sm:col-span-1' : ''}>
                      <label className="text-xs text-[#5c4a3a] block mb-1.5">{label}</label>
                      <input
                        type={type}
                        value={form[key]}
                        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                        className="w-full border border-[#e8ddd0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                      />
                      {formErrors[key] && (
                        <p className="text-xs text-red-600 mt-1">{formErrors[key]}</p>
                      )}
                    </div>
                  ))}

                  <div>
                    <label className="text-xs text-[#5c4a3a] block mb-1.5">Occasion</label>
                    <select
                      value={form.event_type}
                      onChange={(e) => setForm((f) => ({ ...f, event_type: e.target.value }))}
                      className="w-full border border-[#e8ddd0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                    >
                      {['Wedding', 'Birthday', 'Party', 'Anniversary', 'Corporate', 'Other'].map(
                        (o) => (
                          <option key={o}>{o}</option>
                        )
                      )}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs text-[#5c4a3a] block mb-1.5">Delivery address</label>
                    <input
                      value={form.delivery_address}
                      onChange={(e) => setForm((f) => ({ ...f, delivery_address: e.target.value }))}
                      placeholder="Colombo address or city for island-wide"
                      className="w-full border border-[#e8ddd0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs text-[#5c4a3a] block mb-1.5">Notes</label>
                    <textarea
                      value={form.notes}
                      onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                      rows={3}
                      placeholder="Colour palette, allergens, reference photos…"
                      className="w-full border border-[#e8ddd0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b85c38] resize-y"
                    />
                  </div>
                </div>
              </div>

              {error && <p className="text-sm text-red-700">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-10 py-4 bg-[#b85c38] text-white text-[12px] tracking-[0.18em] uppercase hover:bg-[#a04e2f] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Sending…' : `Place order · ${formatLKR(total)}`}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
