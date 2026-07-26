import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHero from '../components/PageHero';
import CakeCard from '../components/CakeCard';
import LoadingSpinner from '../components/LoadingSpinner';
import type { Cake, Category } from '../lib/types';

export default function Shop() {
  const [cakes, setCakes] = useState<Cake[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [params, setParams] = useSearchParams();
  const active = params.get('category') || 'all';

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const url = active === 'all' ? '/api/cakes' : `/api/cakes?category=${active}`;
        const [cRes, catRes] = await Promise.all([fetch(url), fetch('/api/categories')]);
        const [c, cat] = await Promise.all([cRes.json(), catRes.json()]);
        if (!cRes.ok) throw new Error(c.error || 'Failed to load cakes');
        setCakes(Array.isArray(c) ? c : []);
        setCategories(Array.isArray(cat) ? cat : []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [active]);

  const filters = useMemo(
    () => [{ slug: 'all', name: 'All' }, ...categories.map((c) => ({ slug: c.slug, name: c.name }))],
    [categories]
  );

  return (
    <div>
      <PageHero
        eyebrow="The collection"
        title="Cakes for every table"
        subtitle="Browse signature designs, then customise size, sponge, frosting, and finish to suit your day."
        image="/images/cupcakes.jpg"
      />

      <section className="py-14 md:py-20 bg-[#faf6f1]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap gap-2 mb-12">
            {filters.map((f) => (
              <button
                key={f.slug}
                type="button"
                onClick={() =>
                  setParams(f.slug === 'all' ? {} : { category: f.slug })
                }
                className={`px-4 py-2 text-[11px] tracking-[0.16em] uppercase border transition-colors ${
                  active === f.slug
                    ? 'bg-[#3d2b1f] text-white border-[#3d2b1f]'
                    : 'bg-transparent text-[#5c4a3a] border-[#d4c4b0] hover:border-[#b85c38]'
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>

          {loading && <LoadingSpinner label="Loading collection…" />}
          {error && (
            <p className="text-center text-red-700/80 py-16">{error}</p>
          )}
          {!loading && !error && cakes.length === 0 && (
            <p className="text-center text-[#8a735a] py-16">No cakes in this collection yet.</p>
          )}
          {!loading && !error && cakes.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {cakes.map((cake, i) => (
                <CakeCard key={cake.id} cake={cake} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
