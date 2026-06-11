import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  logoUrl?: string;
}

export default function Logo({ className = '', size = 48, logoUrl }: LogoProps) {
  // Retrive custom logoUrl from settings saved in localStorage or from passed props
  let currentLogo = logoUrl;
  if (!currentLogo && typeof window !== 'undefined') {
    try {
      const settingsStr = localStorage.getItem('marche_settings');
      if (settingsStr) {
        const settings = JSON.parse(settingsStr);
        if (settings.logoUrl) {
          currentLogo = settings.logoUrl;
        }
      }
    } catch (e) {
      // Handled silently
    }
  }

  // If a custom persistent image logo exists, render it with standard guidelines
  if (currentLogo) {
    return (
      <img
        src={currentLogo}
        alt="Marché du Fermier Logo"
        referrerPolicy="no-referrer"
        className={`object-contain select-none bg-transparent ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <svg 
      width={size} 
      height={(size * 1.2)} 
      viewBox="0 0 200 240" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={`text-stone-900 ${className}`}
    >
      <defs>
        {/* Arc path for the top curved text "MARCHE DU FERMIER" */}
        <path id="textPathTop" d="M 12 100 Q 100 22 188 100" fill="none" />
      </defs>

      {/* TOP CURVED TEXT */}
      <text fontFamily="'Space Grotesk', 'Inter', system-ui, sans-serif" fontWeight="900" fontSize="16.5" fill="currentColor" letterSpacing="0.04em">
        <textPath href="#textPathTop" startOffset="50%" textAnchor="middle">
          MARCHE DU FERMIER
        </textPath>
      </text>

      {/* FARMER DRAWING (Stylized Retro Vector Illustration) */}
      <g transform="translate(10, 25)">
        
        {/* Legs / Boots (Dark stone gray / black) */}
        <path d="M 85 145 L 80 162 C 80 165, 75 165, 70 165 C 65 165, 65 158, 65 155 L 75 145 Z" fill="#1c1917" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
        <path d="M 115 145 L 125 154 C 128 156, 135 156, 140 154 C 145 152, 142 145, 138 143 L 125 138 Z" fill="#1c1917" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />

        {/* Legs Denim Pants */}
        <path d="M 75 110 L 68 148 C 68 148, 82 152, 85 145 L 88 115 Z" fill="#3b82f6" stroke="#1c1917" strokeWidth="2" />
        <path d="M 100 110 L 128 138 C 128 138, 120 148, 115 145 L 102 115 Z" fill="#3b82f6" stroke="#1c1917" strokeWidth="2" />

        {/* Blue Overalls Body */}
        <path d="M 72 82 C 72 82, 60 100, 75 125 C 80 130, 110 130, 115 120 C 120 105, 115 82, 115 82 Z" fill="#2563eb" stroke="#1c1917" strokeWidth="2.5" strokeLinejoin="round" />
        
        {/* Suspenders */}
        <path d="M 78 82 L 80 65 L 87 65 L 84 82 Z" fill="#1d4ed8" stroke="#1c1917" strokeWidth="1.5" />
        <path d="M 108 82 L 105 65 L 98 65 L 101 82 Z" fill="#1d4ed8" stroke="#1c1917" strokeWidth="1.5" />
        
        {/* Red Shirt Sleeves */}
        <path d="M 60 70 C 58 60, 68 55, 75 65 L 75 80 L 60 78 Z" fill="#dc2626" stroke="#1c1917" strokeWidth="2" />
        <path d="M 115 72 L 115 65 C 122 55, 130 65, 128 75 L 118 78 Z" fill="#dc2626" stroke="#1c1917" strokeWidth="2" />
        <path d="M 75 65 Q 92 58 110 65 L 108 82 Q 92 78 78 82 Z" fill="#dc2626" stroke="#1c1917" strokeWidth="2" />

        {/* Farmer's Head & Face */}
        <circle cx="92" cy="50" r="14" fill="#faf5ff" stroke="#1c1917" strokeWidth="2" />
        
        {/* Face details: Eyes, Smile */}
        <circle cx="86" cy="47" r="1.5" fill="#1c1917" />
        <circle cx="96" cy="47" r="1.5" fill="#1c1917" />
        <path d="M 87 54 C 87 58, 97 58, 97 54" fill="#faf5ff" stroke="#1c1917" strokeWidth="1.8" strokeLinecap="round" />
        
        {/* Yellow Straw Hat */}
        <path d="M 68 44 Q 92 32 116 44 L 110 40 Q 92 18 74 40 Z" fill="#f59e0b" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
        <path d="M 60 46 C 60 46, 75 42, 92 42 C 110 42, 124 46, 124 46 C 128 47, 128 51, 122 50 C 110 48, 75 48, 62 50 C 56 51, 56 47, 60 46 Z" fill="#f59e0b" stroke="#1c1917" strokeWidth="2" />
        
        {/* Traditional markings on straw hat */}
        <path d="M 82 28 L 84 34" stroke="#1c1917" strokeWidth="1.5" />
        <path d="M 80 31 L 86 31" stroke="#1c1917" strokeWidth="1.5" />

        {/* Straw hat left badge detail */}
        <path d="M 72 38 L 76 43" stroke="#1c1917" strokeWidth="1.5" />
        <path d="M 75 39 L 71 42" stroke="#1c1917" strokeWidth="1.5" />

        {/* Left hand holding basket */}
        <path d="M 115 90 C 122 90, 128 92, 134 94" stroke="#1c1917" strokeWidth="2" />

        {/* Orange Veggie Basket */}
        <path d="M 100 80 C 100 80, 105 118, 128 118 C 145 118, 154 94, 154 80 Z" fill="#ea580c" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
        {/* Basket weave highlights */}
        <path d="M 108 90 Q 128 92 148 88" stroke="#1c1917" strokeWidth="1.2" fill="none" />
        <path d="M 111 100 Q 128 102 145 96" stroke="#1c1917" strokeWidth="1.2" fill="none" />
        <path d="M 116 110 Q 128 111 138 106" stroke="#1c1917" strokeWidth="1.2" fill="none" />

        {/* Greens inside basket */}
        <path d="M 102 78 C 95 65, 115 58, 115 68 Z" fill="#22c55e" stroke="#1c1917" strokeWidth="1.5" />
        <path d="M 112 76 C 108 60, 126 55, 128 72 Z" fill="#15803d" stroke="#1c1917" strokeWidth="1.5" />
        <path d="M 124 74 C 124 58, 138 52, 138 70 Z" fill="#10b981" stroke="#1c1917" strokeWidth="1.5" />
        
        {/* Carrots and Beets peaking out */}
        <path d="M 136 78 C 138 70, 146 72, 142 80" fill="#f97316" stroke="#1c1917" strokeWidth="1.5" />
        <path d="M 144 76 C 148 70, 154 75, 148 82" fill="#e11d48" stroke="#1c1917" strokeWidth="1.5" />

      </g>

      {/* BOTTOM MONOSPACE STYLE PLACE TEXT */}
      <text x="100" y="222" fontFamily="'JetBrains Mono', 'Fira Code', monospace" fontWeight="900" fontSize="9.5" fill="currentColor" textAnchor="middle" letterSpacing="0.05em">
        ROUYN-NORANDA QC.
      </text>

    </svg>
  );
}
