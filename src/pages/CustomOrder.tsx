import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import PageHero from '../components/PageHero';
import LoadingSpinner from '../components/LoadingSpinner';
import type { CustomizationOption } from '../lib/types';
import { formatLKR } from '../lib/format';

const BASE_CUSTOM = 8500;

export default function CustomOrder() {
  const [grouped, setGrouped] = useState<Record<string, CustomizationOption[]>>({});
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    event_type: 'Wedding',
    event_date: '',
    cake_message: '',
    delivery_address: '',
    notes: '',
    cake_name: 'Bespoke creation',
    servings: 30,
  });

  useEffect(() => {
    fetch('/api/customizations')
      .then((r) => r.json())
      .then((o) => {
        setGrouped(o.grouped || {});
        const defaults: Record<string, number> = {};
        Object.entries(o.grouped || {}).forEach(([type, opts]) => {
          const list = opts as CustomizationOption[];
          if (list[0]) defaults[type] = list[0].id;
        });
        setSelected(defaults);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const selectedOptions = useMemo(() => {
    const all = Object.values(grouped).flat();
    return Object.values(selected)
      .map((id) => all.find((o) => o.id === id))
      .filter(Boolean) as CustomizationOption[];
  }, [selected, grouped]);

  const total = useMemo(() => {
    const delta = selectedOptions.reduce((s, o) => s + Number(o.price_delta || 0), 0);
    const guestExtra = Math.max(0, form.servings - 20) * 180;
    return BASE_CUSTOM + delta + guestExtra;
  }, [selectedOptions, form.servings]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.customer_name.trim()) e.customer_name = 'Required';
    if (!form.customer_email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email))
      e.customer_email = 'Valid email required';
    if (!form.customer_phone.trim()) e.customer_phone = 'Required';
    if (!form.event_date) e.event_date = 'Required';
    if (!form.notes.trim() || form.notes.trim().length < 20)
      e.notes = 'Please describe your vision (at least 20 characters)';
    if (form.servings < 8) e.servings = 'Minimum 8 servings';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setError('');
    try {
      const customizations: Record<string, string | number> = { servings: form.servings };
      selectedOptions.forEach((o) => {
        customizations[o.option_type] = o.name;
      });

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: form.customer_name,
          customer_email: form.customer_email,
          customer_phone: form.customer_phone,
          event_type: form.event_type,
          event_date: form.event_date,
          cake_message: form.cake_message,
          delivery_address: form.delivery_address,
          notes: form.notes,
          cake_name: form.cake_name || 'Bespoke creation',
          total_price: total,
          customizations,
          is_custom_order: true,
          servings: form.servings,
          cake_id: null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setSuccess(data.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[70vh] pt-36 pb-20 px-5 flex items-center justify-center bg-[#faf6f1]">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-md text-center">
          <div className="mx-auto w-14 h-14 rounded-full bg-[#e8f0e4] flex items-center justify-center mb-6">
            <Check className="text-[#4a7c59]" size={28} />
          </div>
          <h1 className="font-display text-3xl text-[#3d2b1f]">Brief received</h1>
          <p className="mt-4 text-[#8a735a] leading-relaxed">
            Your custom order request (ref #{success}) is with our pastry team. Expect a design note and
            refined quote within one working day.
          </p>
          <p className="mt-2 text-[#b85c38]">Estimate: {formatLKR(total)}</p>
          <Link to="/" className="mt-8 inline-block px-6 py-3 bg-[#3d2b1f] text-white text-[12px] tracking-[0.16em] uppercase">
            Back home
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div>
      <PageHero
        eyebrow="Bespoke"
        title="Design a cake that could only be yours"
        subtitle="Share the occasion, guest count, and flavour leanings — we'll shape tiers, textures, and finishing details around your brief."
        image="/images/custom-cake.jpg"
      />

      <section className="py-14 md:py-20 bg-[#faf6f1]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-8">
            <div>
              <h2 className="font-display text-2xl text-[#3d2b1f]">What we can shape</h2>
              <ul className="mt-4 space-y-3 text-sm text-[#8a735a] leading-relaxed">
                <li>· Multi-tier wedding cakes with fresh florals or sugar work</li>
                <li>· Character & theme cakes for birthdays</li>
                <li>· Corporate logos and dessert tables</li>
                <li>· Eggless, gluten-conscious, and nut-aware options</li>
                <li>· Ceylon cinnamon, cardamom, jaggery, and tropical fruit profiles</li>
              </ul>
            </div>
            <div className="bg-[#f3ebe2] border border-[#e8ddd0] p-6">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#b85c38]">Lead time</p>
              <p className="mt-2 text-sm text-[#5c4a3a] leading-relaxed">
                Simple customs: 4–5 days. Wedding tiers: 2–3 weeks preferred. Rush slots occasionally available — ask.
              </p>
            </div>
            <div className="bg-[#2a1f18] p-6 text-[#faf6f1]">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#d4a574]">Living estimate</p>
              <p className="font-display text-4xl mt-2">{formatLKR(total)}</p>
              <p className="text-sm text-[#c4b5a5] mt-2">
                Base custom from {formatLKR(BASE_CUSTOM)}, adjusted by size, finish, and guest count.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            {loading ? (
              <LoadingSpinner />
            ) : (
              <form onSubmit={submit} className="bg-white border border-[#e8ddd0] p-6 md:p-10 space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(
                    [
                      ['customer_name', 'Full name', 'text'],
                      ['customer_email', 'Email', 'email'],
                      ['customer_phone', 'Phone / WhatsApp', 'tel'],
                      ['event_date', 'Event date', 'date'],
                    ] as const
                  ).map(([key, label, type]) => (
                    <div key={key}>
                      <label className="text-xs text-[#5c4a3a] block mb-1.5">{label}</label>
                      <input
                        type={type}
                        value={form[key]}
                        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                        className="w-full border border-[#e8ddd0] px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                      />
                      {formErrors[key] && <p className="text-xs text-red-600 mt-1">{formErrors[key]}</p>}
                    </div>
                  ))}

                  <div>
                    <label className="text-xs text-[#5c4a3a] block mb-1.5">Occasion</label>
                    <select
                      value={form.event_type}
                      onChange={(e) => setForm((f) => ({ ...f, event_type: e.target.value }))}
                      className="w-full border border-[#e8ddd0] px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                    >
                      {['Wedding', 'Birthday', 'Party', 'Anniversary', 'Homecoming', 'Corporate', 'Other'].map(
                        (o) => (
                          <option key={o}>{o}</option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-[#5c4a3a] block mb-1.5">Approx. servings</label>
                    <input
                      type="number"
                      min={8}
                      max={300}
                      value={form.servings}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, servings: Number(e.target.value) || 0 }))
                      }
                      className="w-full border border-[#e8ddd0] px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                    />
                    {formErrors.servings && (
                      <p className="text-xs text-red-600 mt-1">{formErrors.servings}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs text-[#5c4a3a] block mb-1.5">Working title for the cake</label>
                    <input
                      value={form.cake_name}
                      onChange={(e) => setForm((f) => ({ ...f, cake_name: e.target.value }))}
                      placeholder="e.g. Sage & gold wedding tier"
                      className="w-full border border-[#e8ddd0] px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                    />
                  </div>
                </div>

                {(['size', 'flavor', 'frosting', 'dietary'] as const).map((type) => {
                  const opts = grouped[type];
                  if (!opts?.length) return null;
                  const labels: Record<string, string> = {
                    size: 'Preferred scale',
                    flavor: 'Flavour direction',
                    frosting: 'Finish',
                    dietary: 'Dietary',
                  };
                  return (
                    <fieldset key={type}>
                      <legend className="text-[11px] tracking-[0.18em] uppercase text-[#5c4a3a] mb-3">
                        {labels[type]}
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {opts.map((opt) => {
                          const active = selected[type] === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSelected((s) => ({ ...s, [type]: opt.id }))}
                              className={`px-3.5 py-2 text-sm border transition-colors ${
                                active
                                  ? 'border-[#b85c38] bg-[#b85c38]/10 text-[#3d2b1f]'
                                  : 'border-[#e8ddd0] text-[#5c4a3a] hover:border-[#d4c4b0]'
                              }`}
                            >
                              {opt.name}
                              {Number(opt.price_delta) > 0 && (
                                <span className="text-xs text-[#8a735a] ml-1">
                                  +{formatLKR(opt.price_delta)}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  );
                })}

                <div>
                  <label className="text-xs text-[#5c4a3a] block mb-1.5">Message on cake</label>
                  <input
                    value={form.cake_message}
                    onChange={(e) => setForm((f) => ({ ...f, cake_message: e.target.value }))}
                    maxLength={60}
                    className="w-full border border-[#e8ddd0] px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#5c4a3a] block mb-1.5">Delivery address</label>
                  <input
                    value={form.delivery_address}
                    onChange={(e) => setForm((f) => ({ ...f, delivery_address: e.target.value }))}
                    className="w-full border border-[#e8ddd0] px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                  />
                </div>

                <div>
                  <label className="text-xs text-[#5c4a3a] block mb-1.5">
                    Your vision <span className="text-[#b85c38]">*</span>
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    rows={5}
                    placeholder="Colours, flowers, theme, must-avoid flavours, reference ideas…"
                    className="w-full border border-[#e8ddd0] px-3 py-2.5 text-sm outline-none focus:border-[#b85c38] resize-y"
                  />
                  {formErrors.notes && <p className="text-xs text-red-600 mt-1">{formErrors.notes}</p>}
                </div>

                {error && <p className="text-sm text-red-700">{error}</p>}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <p className="text-sm text-[#8a735a]">
                    Estimate <span className="font-medium text-[#3d2b1f]">{formatLKR(total)}</span>
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-8 py-3.5 bg-[#b85c38] text-white text-[12px] tracking-[0.18em] uppercase hover:bg-[#a04e2f] disabled:opacity-60"
                  >
                    {submitting ? 'Sending brief…' : 'Submit custom request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
