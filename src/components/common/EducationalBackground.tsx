import React from 'react';

/**
 * Translucent Educational Background Layer
 * Pure vector SVG illustrations (zero background, soft transparency) featuring:
 * - School supplies (ruler, pencil, compass, open book, notebook)
 * - Mathematics symbols & equations (+, -, ×, ÷, π, ∑, √x, ∫, Δ, a²+b²=c²)
 * - Science & Tech (Bohr atom, Erlenmeyer flask, DNA helix, gear)
 * - Humanities & Andean Heritage (globe, fountain pen, geometric Chakana)
 */
export const EducationalBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle architectural dot matrix */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.22]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="yachay-dot-grid" width="36" height="36" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#8BB785" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#yachay-dot-grid)" />
      </svg>

      {/* Soft ambient radial glows (subtle mint/lime depth) */}
      <div className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full bg-[#8FE16B]/15 blur-3xl" />
      <div className="absolute -bottom-40 -left-32 w-[480px] h-[480px] rounded-full bg-[#063D35]/[0.06] blur-3xl" />

      {/* 1. Top-Left: Graduated Technical Ruler (Escuadra y Regla) */}
      <svg
        className="absolute top-16 left-[4%] md:left-[18%] w-36 h-36 text-[#063D35] opacity-[0.075] -rotate-12"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M16 104 L16 18 L102 104 Z" />
        <path d="M32 88 L32 52 L68 88 Z" />
        <line x1="16" y1="34" x2="23" y2="34" />
        <line x1="16" y1="48" x2="21" y2="48" />
        <line x1="16" y1="62" x2="23" y2="62" />
        <line x1="16" y1="76" x2="21" y2="76" />
        <line x1="16" y1="90" x2="23" y2="90" />
      </svg>

      {/* 2. Top-Center-Left: Mathematical Operations Cluster (+ - × ÷) */}
      <svg
        className="hidden sm:block absolute top-24 left-[36%] w-40 h-28 text-[#063D35] opacity-[0.07] rotate-6"
        viewBox="0 0 160 110"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      >
        {/* Plus */}
        <line x1="25" y1="18" x2="25" y2="42" />
        <line x1="13" y1="30" x2="37" y2="30" />
        {/* Minus */}
        <line x1="70" y1="26" x2="96" y2="26" />
        {/* Multiply */}
        <line x1="18" y1="68" x2="38" y2="88" />
        <line x1="38" y1="68" x2="18" y2="88" />
        {/* Divide */}
        <line x1="72" y1="78" x2="98" y2="78" />
        <circle cx="85" cy="67" r="2.2" fill="currentColor" />
        <circle cx="85" cy="89" r="2.2" fill="currentColor" />
        {/* Equal */}
        <line x1="122" y1="45" x2="146" y2="45" />
        <line x1="122" y1="57" x2="146" y2="57" />
      </svg>

      {/* 3. Top-Right: Bohr Atom Model (Ciencia) */}
      <svg
        className="absolute top-20 right-[5%] w-40 h-40 text-[#063D35] opacity-[0.075] rotate-12"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="60" cy="60" r="6" fill="currentColor" />
        <ellipse cx="60" cy="60" rx="46" ry="18" transform="rotate(30 60 60)" />
        <ellipse cx="60" cy="60" rx="46" ry="18" transform="rotate(-30 60 60)" />
        <ellipse cx="60" cy="60" rx="46" ry="18" transform="rotate(90 60 60)" />
        <circle cx="96" cy="40" r="3" fill="currentColor" />
        <circle cx="24" cy="80" r="3" fill="currentColor" />
      </svg>

      {/* 4. Mid-Left: Technical Pencil & Geometry Compass (Útiles Escolares) */}
      <svg
        className="absolute top-[42%] left-[3%] md:left-[17%] w-32 h-32 text-[#063D35] opacity-[0.08] -rotate-24"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Pencil */}
        <path d="M24 88 L82 30 L94 42 L36 100 L18 104 Z" />
        <line x1="74" y1="38" x2="86" y2="50" />
        <line x1="34" y1="78" x2="46" y2="90" />
        <line x1="40" y1="84" x2="79" y2="45" />
      </svg>

      {/* 5. Center-Right: Pi, Sigma, Square Root & Integral Formulas */}
      <div className="hidden md:flex flex-col gap-2 absolute top-[38%] right-[24%] text-[#063D35] opacity-[0.075] font-serif italic rotate-6">
        <span className="text-5xl font-bold tracking-tight">∑ π √x</span>
        <span className="text-xl font-mono not-italic tracking-wider pl-4">a² + b² = c²</span>
      </div>

      {/* 6. Mid-Right: Chemistry Erlenmeyer Flask (Química) */}
      <svg
        className="absolute top-[55%] right-[4%] w-32 h-36 text-[#063D35] opacity-[0.075] -rotate-12"
        viewBox="0 0 110 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M42 18 H68" />
        <path d="M46 18 V44 L20 94 C17 100 21 106 28 106 H82 C89 106 93 100 90 94 L64 44 V18" />
        <path d="M28 84 Q42 78 55 84 T82 84" />
        <circle cx="48" cy="70" r="3" />
        <circle cx="62" cy="60" r="2.2" />
        <circle cx="54" cy="95" r="2.5" />
      </svg>

      {/* 7. Bottom-Left: Open Book & Fountain Pen (Comunicación / Literatura) */}
      <svg
        className="absolute bottom-14 left-[6%] md:left-[20%] w-40 h-32 text-[#063D35] opacity-[0.075] rotate-6"
        viewBox="0 0 140 110"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M70 28 C52 20 30 20 14 28 V92 C30 84 52 84 70 92 C88 84 110 84 126 92 V28 C110 20 88 20 70 28 Z" />
        <line x1="70" y1="28" x2="70" y2="92" />
        <line x1="28" y1="44" x2="56" y2="40" />
        <line x1="28" y1="58" x2="56" y2="54" />
        <line x1="28" y1="72" x2="52" y2="69" />
        <line x1="84" y1="40" x2="112" y2="44" />
        <line x1="84" y1="54" x2="112" y2="58" />
        <line x1="88" y1="69" x2="112" y2="72" />
      </svg>

      {/* 8. Bottom-Center: Geometry Compass & DNA Helix */}
      <svg
        className="hidden lg:block absolute bottom-20 left-[46%] w-32 h-32 text-[#063D35] opacity-[0.07] -rotate-6"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Geometry compass */}
        <circle cx="60" cy="22" r="7" />
        <line x1="60" y1="10" x2="60" y2="15" />
        <line x1="55" y1="28" x2="30" y2="104" />
        <line x1="65" y1="28" x2="90" y2="104" />
        <path d="M36 66 Q60 76 84 66" />
      </svg>

      {/* 9. Bottom-Right: Globe with Meridians & Andean Chakana (Geografía e Identidad) */}
      <svg
        className="absolute bottom-10 right-[6%] w-40 h-40 text-[#063D35] opacity-[0.075] rotate-12"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="60" cy="56" r="36" />
        <ellipse cx="60" cy="56" rx="16" ry="36" />
        <line x1="24" y1="56" x2="96" y2="56" />
        <path d="M30 38 Q60 44 90 38" />
        <path d="M30 74 Q60 68 90 74" />
        <path d="M32 94 A44 44 0 0 0 88 94" />
        <line x1="60" y1="98" x2="60" y2="110" />
        <line x1="42" y1="110" x2="78" y2="110" />
      </svg>

      {/* 10. Lower-Mid-Left: Spiral Notebook & Calculator Symbol */}
      <svg
        className="hidden sm:block absolute bottom-[28%] left-[12%] md:left-[26%] w-28 h-28 text-[#063D35] opacity-[0.065] rotate-12"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="24" y="14" width="56" height="72" rx="8" />
        <line x1="18" y1="28" x2="30" y2="28" />
        <line x1="18" y1="42" x2="30" y2="42" />
        <line x1="18" y1="56" x2="30" y2="56" />
        <line x1="18" y1="70" x2="30" y2="70" />
        <line x1="40" y1="32" x2="68" y2="32" />
        <line x1="40" y1="46" x2="68" y2="46" />
        <line x1="40" y1="60" x2="60" y2="60" />
      </svg>

      {/* 11. Upper-Mid-Right: DNA Double Helix & Integral */}
      <svg
        className="hidden md:block absolute top-[14%] right-[24%] w-28 h-28 text-[#063D35] opacity-[0.065] -rotate-12"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      >
        <path d="M30 14 C30 34 70 34 70 50 C70 66 30 66 30 86" />
        <path d="M70 14 C70 34 30 34 30 50 C30 66 70 66 70 86" />
        <line x1="36" y1="24" x2="64" y2="24" />
        <line x1="34" y1="50" x2="66" y2="50" />
        <line x1="36" y1="76" x2="64" y2="76" />
      </svg>
    </div>
  );
};
