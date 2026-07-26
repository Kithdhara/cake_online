import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import PageHero from '../components/PageHero';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import type { Review } from '../lib/types';
import { formatDate } from '../lib/format';

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formOk, setFormOk] = useState(false);
  const [form, setForm] = useState({
    customer_name: '',
    rating: 5,
    comment: '',
    event_type: 'Birthday',
    cake_name: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reviews');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setReviews(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const avg =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : '—';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.customer_name.trim() || form.comment.trim().length < 15) {
      setFormError('Please add your name and a short note (15+ characters).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setFormOk(true);
      setForm({ customer_name: '', rating: 5, comment: '', event_type: 'Birthday', cake_name: '' });
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="Customer stories"
        title="Feedback from tables across the island"
        subtitle="Honest notes from weddings, birthdays, and parties we've baked for. Leave yours after your celebration."
        image="/images/berry-cake.jpg"
      />

      <section className="py-14 md:py-20 bg-[#faf6f1]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end gap-8 mb-12 border-b border-[#e8ddd0] pb-8">
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#b85c38]">Average rating</p>
              <p className="font-display text-5xl text-[#3d2b1f] mt-1">{avg}</p>
            </div>
            <div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#b85c38]">Reviews</p>
              <p className="font-display text-5xl text-[#3d2b1f] mt-1">{reviews.length}</p>
            </div>
          </div>

          {loading && <LoadingSpinner />}
          {error && <p className="text-red-700 text-center py-8">{error}</p>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {reviews.map((rev, i) => (
              <motion.article
                key={rev.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 4) * 0.05 }}
                className="bg-white border border-[#e8ddd0] p-6 md:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <StarRating rating={rev.rating} />
                  <Quote size={18} className="text-[#d4a574] shrink-0" />
                </div>
                <p className="mt-4 text-[#5c4a3a] leading-relaxed">“{rev.comment}”</p>
                <footer className="mt-5 pt-4 border-t border-[#f0e6da]">
                  <p className="font-medium text-[#3d2b1f]">{rev.customer_name}</p>
                  <p className="text-xs text-[#8a735a] mt-1">
                    {rev.event_type}
                    {rev.cake_name ? ` · ${rev.cake_name}` : ''}
                    {rev.created_at ? ` · ${formatDate(rev.created_at)}` : ''}
                  </p>
                </footer>
              </motion.article>
            ))}
          </div>

          <div className="mt-16 md:mt-20 max-w-2xl">
            <h2 className="font-display text-3xl text-[#3d2b1f]">Share your experience</h2>
            <p className="mt-2 text-sm text-[#8a735a]">
              Ordered from us? We'd love a note — it helps the next celebration find us.
            </p>

            {formOk && (
              <p className="mt-4 text-sm text-[#4a7c59] bg-[#e8f0e4] px-4 py-3">
                Thank you — your story is live.
              </p>
            )}

            <form onSubmit={submit} className="mt-6 space-y-4 bg-white border border-[#e8ddd0] p-6 md:p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-[#5c4a3a] block mb-1.5">Your name</label>
                  <input
                    value={form.customer_name}
                    onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
                    className="w-full border border-[#e8ddd0] px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#5c4a3a] block mb-1.5">Occasion</label>
                  <select
                    value={form.event_type}
                    onChange={(e) => setForm((f) => ({ ...f, event_type: e.target.value }))}
                    className="w-full border border-[#e8ddd0] px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                  >
                    {['Wedding', 'Birthday', 'Party', 'Anniversary', 'Corporate', 'Other'].map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[#5c4a3a] block mb-1.5">Cake ordered</label>
                  <input
                    value={form.cake_name}
                    onChange={(e) => setForm((f) => ({ ...f, cake_name: e.target.value }))}
                    placeholder="Optional"
                    className="w-full border border-[#e8ddd0] px-3 py-2.5 text-sm outline-none focus:border-[#b85c38]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#5c4a3a] block mb-1.5">Rating</label>
                  <StarRating
                    rating={form.rating}
                    size={22}
                    interactive
                    onChange={(n) => setForm((f) => ({ ...f, rating: n }))}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-[#5c4a3a] block mb-1.5">Your note</label>
                <textarea
                  value={form.comment}
                  onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                  rows={4}
                  className="w-full border border-[#e8ddd0] px-3 py-2.5 text-sm outline-none focus:border-[#b85c38] resize-y"
                />
              </div>
              {formError && <p className="text-sm text-red-700">{formError}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 bg-[#3d2b1f] text-white text-[12px] tracking-[0.16em] uppercase disabled:opacity-60"
              >
                {submitting ? 'Sending…' : 'Post feedback'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
