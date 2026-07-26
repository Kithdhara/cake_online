import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';

const links = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Cakes' },
  { to: '/occasions', label: 'Occasions' },
  { to: '/custom', label: 'Custom Orders' },
  { to: '/gallery', label: 'Past Orders' },
  { to: '/reviews', label: 'Stories' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  const solid = scrolled || !isHome || open;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        solid
          ? 'bg-[#faf6f1]/95 backdrop-blur-md border-b border-[#e8ddd0]/80 shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex h-16 md:h-20 items-center justify-between">
          <Link to="/" className="group flex flex-col leading-none">
            <span
              className={`font-display text-xl md:text-2xl tracking-wide transition-colors ${
                solid ? 'text-[#3d2b1f]' : 'text-white'
              }`}
            >
              Cinnamon <span className="italic text-[#b85c38]">&</span> Cream
            </span>
            <span
              className={`text-[10px] tracking-[0.28em] uppercase mt-0.5 transition-colors ${
                solid ? 'text-[#8a735a]' : 'text-white/70'
              }`}
            >
              Colombo Atelier
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `text-[13px] tracking-[0.14em] uppercase transition-colors relative ${
                    solid
                      ? isActive
                        ? 'text-[#b85c38]'
                        : 'text-[#5c4a3a] hover:text-[#b85c38]'
                      : isActive
                        ? 'text-white'
                        : 'text-white/80 hover:text-white'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <Link
              to="/custom"
              className={`text-[12px] tracking-[0.16em] uppercase px-5 py-2.5 transition-all ${
                solid
                  ? 'bg-[#3d2b1f] text-[#faf6f1] hover:bg-[#b85c38]'
                  : 'bg-white/15 text-white border border-white/40 hover:bg-white hover:text-[#3d2b1f] backdrop-blur-sm'
              }`}
            >
              Order Now
            </Link>
          </nav>

          <button
            type="button"
            aria-label="Toggle menu"
            className={`lg:hidden p-2 ${
              solid ? 'text-[#3d2b1f]' : 'text-white'
            }`}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden bg-[#faf6f1] border-b border-[#e8ddd0]"
          >
            <div className="px-5 py-6 flex flex-col gap-4">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  className={({ isActive }) =>
                    `text-sm tracking-[0.16em] uppercase py-2 ${
                      isActive ? 'text-[#b85c38]' : 'text-[#3d2b1f]'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <Link
                to="/custom"
                className="mt-2 text-center text-[12px] tracking-[0.16em] uppercase px-5 py-3 bg-[#3d2b1f] text-[#faf6f1]"
              >
                Order Now
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
