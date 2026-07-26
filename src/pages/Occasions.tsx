import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import PageHero from '../components/PageHero';
import CakeCard from '../components/CakeCard';
import LoadingSpinner from '../components/LoadingSpinner';
import SectionHeader from '../components/SectionHeader';
import type { Cake, Category, ShowcaseItem } from '../lib/types';

export default function Occasions() {
  const { slug } = useParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [cakes, setCakes] = useState<Cake[]>([]);
  const [showcase, setShowcase] = useState<ShowcaseItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const catRes = await fetch('/api/categories');
        const cats = await catRes.json();
        setCategories(Array.isArray(cats) ? cats : []);

        if (slug) {
          const eventLabel =
            (Array.isArray(cats) ? cats.find((c: Category) => c.slug === slug)?.name : slug) || slug;
          const [cRes, sRes] = await Promise.all([
            fetch(`/api/cakes?category=${slug}`),
            fetch(`/api/showcase?event_type=${encodeURIComponent(eventLabel)}`),
          ]);
          const [c, s] = await Promise.all([cRes.json(), sRes.json()]);
          setCakes(Array.isArray(c) ? c : []);
          setShowcase(Array.isArray(s) ? s : []);
        } else {
          setCakes([]);
          setShowcase([]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const active = categories.find((c) => c.slug === slug);

  if (!slug) {
    return (
      <div>
        <PageHero
          eyebrow="Occasions"
          title="Wedding, birthday, party — and everything between"
          subtitle="Explore collections tailored to the energy of your day, then customise every detail."
          image="/images/party-cake.jpg"
        />
        <section className="py-16 md:py-24 bg-[#faf6f1]">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {loading ? (
              <div className="md:col-span-3">
                <LoadingSpinner />
              </div>
            ) : (
              categories.map((cat, i) => (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Link to={`/occasions/${cat.slug}`} className="group block">
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#ebe3d9]">
                      <img
                        src={cat.image_url}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2a1f18]/85 via-transparent to-transparent" />
                      <div className="absolute bottom-0 p-6">
                        <h2 className="font-display text-3xl text-white">{cat.name}</h2>
                        <p className="mt-2 text-sm text-white/75 line-clamp-2">{cat.description}</p>
                        <span className="mt-4 inline-flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase text-[#d4a574]">
                          View collection <ArrowRight size={14} />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))
            )}
          </div>

          <div className="mx-auto max-w-7xl px-5 sm:px-8 mt-16">
            <div className="bg-[#2a1f18] p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#d4a574]">Not listed?</p>
                <h3 className="font-display text-2xl md:text-3xl text-white mt-2">
                  Fully custom & multi-tier designs
                </h3>
              </div>
              <Link
                to="/custom"
                className="shrink-0 inline-flex items-center gap-2 bg-[#b85c38] text-white px-6 py-3.5 text-[12px] tracking-[0.16em] uppercase"
              >
                Start custom order <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <PageHero
        eyebrow="Occasion"
        title={active?.name || slug}
        subtitle={active?.description || 'Cakes designed for this celebration.'}
        image={active?.image_url}
      />

      <section className="py-16 md:py-20 bg-[#faf6f1]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap gap-2 mb-10">
            {categories.map((c) => (
              <Link
                key={c.slug}
                to={`/occasions/${c.slug}`}
                className={`px-4 py-2 text-[11px] tracking-[0.16em] uppercase border ${
                  c.slug === slug
                    ? 'bg-[#3d2b1f] text-white border-[#3d2b1f]'
                    : 'border-[#d4c4b0] text-[#5c4a3a]'
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <>
              <SectionHeader
                eyebrow="Menu cakes"
                title={`${active?.name || ''} favourites`}
                subtitle="Start here, then customise size, flavour, and finish on the product page."
              />
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {cakes.map((cake, i) => (
                  <CakeCard key={cake.id} cake={cake} index={i} />
                ))}
              </div>

              {showcase.length > 0 && (
                <div className="mt-20">
                  <SectionHeader
                    eyebrow="From the diary"
                    title={`Past ${active?.name?.toLowerCase()} orders`}
                    subtitle="Real cakes we delivered for this occasion."
                  />
                  <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {showcase.map((item) => (
                      <div key={item.id} className="group relative overflow-hidden bg-[#ebe3d9] aspect-[4/5]">
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#2a1f18]/85 via-transparent to-transparent" />
                        <div className="absolute bottom-0 p-5">
                          <p className="font-display text-xl text-white">{item.title}</p>
                          <p className="text-sm text-white/70 mt-1">{item.customer_name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-16 text-center">
                <Link
                  to="/custom"
                  className="inline-flex items-center gap-2 text-[12px] tracking-[0.16em] uppercase text-[#b85c38]"
                >
                  Prefer something entirely custom? <ArrowRight size={14} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
