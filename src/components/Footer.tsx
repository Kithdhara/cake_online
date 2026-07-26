import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#2a1f18] text-[#e8ddd0]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">
          <div className="md:col-span-5">
            <p className="font-display text-3xl text-[#faf6f1]">
              Cinnamon <span className="italic text-[#d4a574]">&</span> Cream
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#c4b5a5] max-w-sm">
              A Colombo cake atelier crafting celebration cakes with Ceylon
              spices, seasonal fruit, and patient buttercream — for weddings,
              birthdays, and the quiet milestones in between.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#d4a574] mb-4">
              Explore
            </p>
            <ul className="space-y-2.5 text-sm">
              {[
                ['/shop', 'All Cakes'],
                ['/occasions', 'Occasions'],
                ['/custom', 'Custom Orders'],
                ['/gallery', 'Past Orders'],
                ['/reviews', 'Customer Stories'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#d4a574] mb-4">
              Visit & Contact
            </p>
            <ul className="space-y-3 text-sm text-[#c4b5a5]">
              <li className="flex gap-3">
                <MapPin size={16} className="mt-0.5 shrink-0 text-[#d4a574]" />
                <span>42 Horton Place, Colombo 07, Sri Lanka</span>
              </li>
              <li className="flex gap-3">
                <Phone size={16} className="mt-0.5 shrink-0 text-[#d4a574]" />
                <a href="tel:+94112345678" className="hover:text-white">
                  +94 11 234 5678
                </a>
              </li>
              <li className="flex gap-3">
                <Mail size={16} className="mt-0.5 shrink-0 text-[#d4a574]" />
                <a href="mailto:hello@cinnamonandcream.lk" className="hover:text-white">
                  hello@cinnamonandcream.lk
                </a>
              </li>
              <li className="flex gap-3">
                <Instagram size={16} className="mt-0.5 shrink-0 text-[#d4a574]" />
                <span>@cinnamonandcream.lk</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-3 text-xs text-[#8a735a]">
          <p>© {new Date().getFullYear()} Cinnamon & Cream. Handcrafted in Colombo.</p>
          <p>Orders require 3–7 days notice · Island-wide delivery available</p>
        </div>
      </div>
    </footer>
  );
}
