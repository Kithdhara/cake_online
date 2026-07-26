import { motion } from 'framer-motion';

export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  light = false,
  align = 'left',
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  light?: boolean;
  align?: 'left' | 'center';
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`${align === 'center' ? 'text-center mx-auto' : ''} max-w-2xl`}
    >
      {eyebrow && (
        <p
          className={`text-[11px] tracking-[0.28em] uppercase mb-3 ${
            light ? 'text-[#d4a574]' : 'text-[#b85c38]'
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-display text-3xl sm:text-4xl md:text-[2.75rem] leading-[1.15] ${
          light ? 'text-[#faf6f1]' : 'text-[#3d2b1f]'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-base leading-relaxed ${
            light ? 'text-[#c4b5a5]' : 'text-[#8a735a]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
