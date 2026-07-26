import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Quote } from 'lucide-react';
import CakeCard from '../components/CakeCard';
import SectionHeader from '../components/SectionHeader';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import type { Cake, Category, Review, ShowcaseItem } from '../lib/types';
import { formatDate } from '../lib/format';

export default function Home() {
  const [cakes, setCakes] = useState<Cake[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showcase, setShowcase] = useState<ShowcaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 600], [0, 140]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.35]);

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, catRes, rRes, sRes] = await Promise.all([
          fetch('/api/cakes?featured=true'),
          fetch('/api/categories'),
          fetch('/api/reviews?featured=true'),
          fetch('/api/showcase?featured=true'),
        ]);
        const [c, cat, r, s] = await Promise.all([
          cRes.json(),
          catRes.json(),
          rRes.json(),
          sRes.json(),
        ]);
        setCakes(Array.isArray(c) ? c : []);
        setCategories(Array.isArray(cat) ? cat : []);
        setReviews(Array.isArray(r) ? r : []);
        setShowcase(Array.isArray(s) ? s : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[100svh] flex items-end overflow-hidden bg-[#2a1f18]">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="absolute inset-0">
          <img
            src="/images/hero-bg.jpg"
            alt="Celebration cakes"
            className="w-full h-full object-cover scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2a1f18]/95 via-[#2a1f18]/75 to-[#2a1f18]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2a1f18] via-transparent to-[#2a1f18]/40" />
        </motion.div>

        <div className="relative z-10 w-full mx-auto max-w-7xl px-5 sm:px-8 pb-20 pt-36 md:pb-28">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="text-[11px] tracking-[0.32em] uppercase text-[#d4a574] mb-6"
          >
            Colombo · Est. 2019
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-[2.75rem] sm:text-6xl md:text-7xl lg:text-[5.25rem] text-[#faf6f1] leading-[1.05] max-w-3xl"
          >
            Cakes with soul,
            <br />
            <span className="italic text-[#d4a574]">spiced by Ceylon</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="mt-6 max-w-lg text-[#c4b5a5] text-base md:text-lg leading-relaxed"
          >
            Wedding tiers, birthday centrepieces, and fully custom creations —
            designed in our Horton Place atelier and delivered across Sri Lanka.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-[#b85c38] text-white px-7 py-3.5 text-[12px] tracking-[0.18em] uppercase hover:bg-[#a04e2f] transition-colors"
            >
              Browse Cakes <ArrowRight size={16} />
            </Link>
            <Link
              to="/custom"
              className="inline-flex items-center gap-2 border border-white/35 text-white px-7 py-3.5 text-[12px] tracking-[0.18em] uppercase hover:bg-white hover:text-[#2a1f18] transition-colors"
            >
              Custom Order
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-16 md:mt-20 flex flex-wrap gap-8 md:gap-14 text-[#c4b5a5]"
          >
            {[
              ['480+', 'Cakes crafted'],
              ['4.9', 'Avg. rating'],
              ['Island-wide', 'Delivery'],
            ].map(([n, l]) => (
              <div key={l}>
                <p className="font-display text-2xl md:text-3xl text-[#faf6f1]">{n}</p>
                <p className="text-[11px] tracking-[0.18em] uppercase mt-1 text-[#8a735a]">{l}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Occasions */}
      <section className="py-20 md:py-28 bg-[#faf6f1]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeader
            eyebrow="Celebrate beautifully"
            title="Crafted for every occasion"
            subtitle="From grand Poruwa weddings to intimate birthdays — choose a path, then make it yours."
          />

          <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            {(categories.length
              ? categories
              : [
                  { id: 1, name: 'Wedding', slug: 'wedding', description: '', image_url: '/images/wedding-cake.jpg', sort_order: 1 },
                  { id: 2, name: 'Birthday', slug: 'birthday', description: '', image_url: '/images/birthday-cake.jpg', sort_order: 2 },
                  { id: 3, name: 'Party', slug: 'party', description: '', image_url: '/images/party-cake.jpg', sort_order: 3 },
                ]
            ).slice(0, 3).map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.55 }}
              >
                <Link to={`/occasions/${cat.slug}`} className="group block relative overflow-hidden aspect-[3/4] bg-[#ebe3d9]">
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2a1f18]/85 via-[#2a1f18]/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                    <p className="text-[10px] tracking-[0.24em] uppercase text-[#d4a574] mb-2">
                      Collection
                    </p>
                    <h3 className="font-display text-3xl text-white">{cat.name}</h3>
                    <p className="mt-3 text-sm text-white/70 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-400">
                      Explore <ArrowRight size={14} />
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="py-20 md:py-28 bg-[#f3ebe2]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <SectionHeader
              eyebrow="Signature selection"
              title="Cakes our kitchen is known for"
              subtitle="Favourites from the display case — each one fully customisable on size, flavour, and finish."
            />
            <Link
              to="/shop"
              className="shrink-0 inline-flex items-center gap-2 text-[12px] tracking-[0.16em] uppercase text-[#b85c38] hover:text-[#3d2b1f] transition-colors"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading cakes…" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {cakes.slice(0, 6).map((cake, i) => (
                <CakeCard key={cake.id} cake={cake} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Process */}
      <section className="py-20 md:py-28 bg-[#2a1f18] text-[#faf6f1]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeader
            light
            eyebrow="How it works"
            title="From sketch to first slice"
            subtitle="A calm, guided process — whether you start from a menu cake or a blank page."
          />
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-6">
            {[
              { n: '01', t: 'Choose or dream', d: 'Pick a signature cake or open a custom brief with your occasion, colours, and must-haves.' },
              { n: '02', t: 'Customise', d: 'Size, sponge, frosting, dietary needs, and a personal message — priced live as you build.' },
              { n: '03', t: 'Confirm', d: 'We confirm flavours, timeline, and delivery. A small deposit locks your date.' },
              { n: '04', t: 'Celebrate', d: 'Baked fresh, finished by hand, and delivered chilled across Colombo and beyond.' },
            ].map((step, i) => (
              <motion.div
                key={step.n}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="border-t border-white/15 pt-6"
              >
                <p className="font-display text-3xl text-[#d4a574]">{step.n}</p>
                <h3 className="mt-4 font-display text-xl">{step.t}</h3>
                <p className="mt-3 text-sm text-[#c4b5a5] leading-relaxed">{step.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Past orders teaser */}
      <section className="py-20 md:py-28 bg-[#faf6f1]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <SectionHeader
              eyebrow="From our kitchen diary"
              title="Past orders, real celebrations"
              subtitle="A look at cakes that left the atelier — weddings in Kandy, birthdays in Bambalapitiya, and everything between."
            />
            <Link
              to="/gallery"
              className="shrink-0 inline-flex items-center gap-2 text-[12px] tracking-[0.16em] uppercase text-[#b85c38]"
            >
              Full gallery <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {showcase.slice(0, 4).map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className={`relative overflow-hidden bg-[#ebe3d9] group ${
                  i === 0 ? 'col-span-2 row-span-2 aspect-square' : 'aspect-[4/5]'
                }`}
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2a1f18]/80 via-transparent to-transparent opacity-90" />
                <div className="absolute bottom-0 inset-x-0 p-4 md:p-6">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#d4a574]">{item.event_type}</p>
                  <p className="font-display text-lg md:text-xl text-white mt-1">{item.title}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-20 md:py-28 bg-[#f3ebe2]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeader
            align="center"
            eyebrow="Words from the table"
            title="What our guests remember"
            subtitle="Unfiltered notes from couples, parents, and party hosts across Sri Lanka."
          />

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((rev, i) => (
              <motion.blockquote
                key={rev.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-[#faf6f1] p-7 md:p-8 border border-[#e8ddd0] flex flex-col"
              >
                <Quote size={22} className="text-[#d4a574] mb-4" />
                <StarRating rating={rev.rating} />
                <p className="mt-4 text-[#5c4a3a] leading-relaxed flex-1">“{rev.comment}”</p>
                <footer className="mt-6 pt-5 border-t border-[#e8ddd0]">
                  <p className="font-medium text-[#3d2b1f]">{rev.customer_name}</p>
                  <p className="text-xs text-[#8a735a] mt-1">
                    {rev.event_type}
                    {rev.cake_name ? ` · ${rev.cake_name}` : ''}
                    {rev.created_at ? ` · ${formatDate(rev.created_at)}` : ''}
                  </p>
                </footer>
              </motion.blockquote>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/reviews"
              className="inline-flex items-center gap-2 text-[12px] tracking-[0.16em] uppercase text-[#b85c38]"
            >
              Read all stories <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <img src="/images/layered-cake.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#2a1f18]/80" />
        <div className="relative mx-auto max-w-3xl px-5 text-center">
          <p className="text-[11px] tracking-[0.28em] uppercase text-[#d4a574]">Ready when you are</p>
          <h2 className="mt-4 font-display text-4xl md:text-5xl text-white leading-tight">
            Tell us about your celebration
          </h2>
          <p className="mt-5 text-[#c4b5a5] leading-relaxed">
            Share the date, guest count, and a few inspiration notes — we'll reply within one working day with availability and a tailored quote.
          </p>
          <Link
            to="/custom"
            className="mt-8 inline-flex items-center gap-2 bg-[#b85c38] text-white px-8 py-4 text-[12px] tracking-[0.18em] uppercase hover:bg-[#a04e2f] transition-colors"
          >
            Start a custom order <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
