import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import PageHero from '../components/PageHero';
import LoadingSpinner from '../components/LoadingSpinner';
import type { ShowcaseItem } from '../lib/types';
import { formatDate } from '../lib/format';

export default function Gallery() {
  const [items, setItems] = useState<ShowcaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [active, setActive] = useState<ShowcaseItem | null>(null);

  useEffect(() => {
    fetch('/api/showcase')
      .then((r) => r.json())
      .then((d) => {
        if (!Array.isArray(d)) throw new Error(d.error || 'Failed');
        setItems(d);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const types = useMemo(() => {
    const set = new Set(items.map((i) => i.event_type));
    return ['All', ...Array.from(set)];
  }, [items]);

  const filtered = filter === 'All' ? items : items.filter((i) => i.event_type === filter);

  return (
    <div>
      <PageHero
        eyebrow="Past orders"
        title="A living gallery of cakes that left our kitchen"
        subtitle="Real commissions — not stock moodboards. Filter by occasion to find something close to your day."
        image="/images/showcase-1.jpg"
      />

      <section className="py-14 md:py-20 bg-[#faf6f1]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap gap-2 mb-10">
            {types.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilter(t)}
                className={`px-4 py-2 text-[11px] tracking-[0.16em] uppercase border ${
                  filter === t
                    ? 'bg-[#3d2b1f] text-white border-[#3d2b1f]'
                    : 'border-[#d4c4b0] text-[#5c4a3a]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {loading && <LoadingSpinner label="Loading gallery…" />}
          {error && <p className="text-center text-red-700 py-12">{error}</p>}

          {!loading && !error && (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
              {filtered.map((item, i) => (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (i % 6) * 0.05 }}
                  onClick={() => setActive(item)}
                  className="break-inside-avoid w-full text-left group relative overflow-hidden bg-[#ebe3d9]"
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2a1f18]/80 via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-0 inset-x-0 p-5">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#d4a574]">
                      {item.event_type}
                    </p>
                    <p className="font-display text-xl text-white mt-1">{item.title}</p>
                    <p className="text-xs text-white/70 mt-1">{item.customer_name}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </section>

      {active && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActive(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#faf6f1] max-w-3xl w-full max-h-[90vh] overflow-auto grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={active.image_url} alt={active.title} className="w-full h-64 md:h-full object-cover" />
            <div className="p-6 md:p-8 flex flex-col">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#b85c38]">{active.event_type}</p>
              <h3 className="font-display text-3xl text-[#3d2b1f] mt-2">{active.title}</h3>
              <p className="mt-4 text-sm text-[#8a735a] leading-relaxed flex-1">{active.description}</p>
              <div className="mt-6 pt-4 border-t border-[#e8ddd0] text-sm text-[#5c4a3a]">
                <p>For {active.customer_name}</p>
                <p className="text-[#8a735a] mt-1">{formatDate(active.occasion_date)}</p>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                className="mt-6 self-start text-[11px] tracking-[0.16em] uppercase text-[#b85c38]"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
