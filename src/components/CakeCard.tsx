import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Cake } from '../lib/types';
import { formatLKR } from '../lib/format';

export default function CakeCard({ cake, index = 0 }: { cake: Cake; index?: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <Link to={`/cake/${cake.slug}`} className="block">
        <div className="relative overflow-hidden bg-[#ebe3d9] aspect-[4/5]">
          <img
            src={cake.image_url}
            alt={cake.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2a1f18]/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-[#faf6f1] flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-400">
            <ArrowUpRight size={18} className="text-[#3d2b1f]" />
          </div>
          {cake.categories?.name && (
            <span className="absolute top-4 left-4 text-[10px] tracking-[0.18em] uppercase bg-[#faf6f1]/92 backdrop-blur px-3 py-1.5 text-[#5c4a3a]">
              {cake.categories.name}
            </span>
          )}
        </div>
        <div className="pt-4 pb-2">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-xl text-[#3d2b1f] group-hover:text-[#b85c38] transition-colors">
              {cake.name}
            </h3>
            <p className="text-sm font-medium text-[#8a735a] shrink-0 pt-1">
              from {formatLKR(cake.base_price)}
            </p>
          </div>
          <p className="mt-1.5 text-sm text-[#8a735a] line-clamp-2 leading-relaxed">
            {cake.description}
          </p>
        </div>
      </Link>
    </motion.article>
  );
}
