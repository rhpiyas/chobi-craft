/**
 * Generates original cartoon vector scenery layers for the 3 adventure map regions.
 */

export function renderMeadowScenery() {
  return `
    <svg class="region-scenery" viewBox="0 0 1000 980" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="meadowSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38bdf8" />
          <stop offset="55%" stop-color="#7dd3fc" />
          <stop offset="100%" stop-color="#bbf7d0" />
        </linearGradient>
        <linearGradient id="meadowRiver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#38bdf8" />
          <stop offset="100%" stop-color="#0284c7" />
        </linearGradient>
      </defs>
      <rect width="1000" height="980" fill="url(#meadowSky)" />
      <!-- Sun & Clouds -->
      <circle cx="860" cy="110" r="56" fill="#fde047" opacity="0.9" />
      <circle cx="860" cy="110" r="76" fill="#fef08a" opacity="0.35" />
      <g fill="#ffffff" opacity="0.88">
        <ellipse cx="190" cy="95" rx="68" ry="28" />
        <ellipse cx="230" cy="84" rx="45" ry="26" />
        <ellipse cx="560" cy="135" rx="76" ry="26" />
        <ellipse cx="605" cy="122" rx="44" ry="24" />
      </g>
      <!-- Rolling Green Hills -->
      <path d="M0 240 Q 260 150 530 230 T 1000 205 L 1000 980 L 0 980 Z" fill="#86efac" />
      <path d="M0 370 Q 310 290 620 385 T 1000 340 L 1000 980 L 0 980 Z" fill="#4ade80" />
      <path d="M0 590 Q 270 520 550 610 T 1000 570 L 1000 980 L 0 980 Z" fill="#22c55e" />
      <!-- Winding Small River -->
      <path d="M920 260 C 700 320, 820 470, 520 520 C 260 565, 360 720, 80 820 L 80 890 C 410 785, 330 620, 560 580 C 870 520, 770 365, 960 315 Z" fill="url(#meadowRiver)" opacity="0.82" />
      <!-- Cartoon Trees -->
      <g transform="translate(80 260)">
        <rect x="24" y="62" width="16" height="44" rx="6" fill="#92400e" />
        <circle cx="32" cy="48" r="36" fill="#15803d" />
        <circle cx="16" cy="56" r="24" fill="#16a34a" />
        <circle cx="48" cy="56" r="24" fill="#16a34a" />
        <circle cx="24" cy="42" r="5" fill="#ef4444" />
        <circle cx="42" cy="50" r="5" fill="#ef4444" />
      </g>
      <g transform="translate(830 470)">
        <rect x="24" y="62" width="16" height="46" rx="6" fill="#92400e" />
        <circle cx="32" cy="48" r="38" fill="#15803d" />
        <circle cx="16" cy="58" r="24" fill="#16a34a" />
        <circle cx="48" cy="58" r="24" fill="#16a34a" />
      </g>
      <g transform="translate(780 770)">
        <rect x="22" y="54" width="14" height="42" rx="6" fill="#92400e" />
        <circle cx="29" cy="42" r="32" fill="#15803d" />
      </g>
      <!-- Cute Cartoon Bunny & Flowers -->
      <g transform="translate(135 510)">
        <ellipse cx="26" cy="44" rx="18" ry="15" fill="#ffffff" stroke="#0f172a" stroke-width="2.5" />
        <circle cx="26" cy="24" r="14" fill="#ffffff" stroke="#0f172a" stroke-width="2.5" />
        <ellipse cx="20" cy="6" rx="5" ry="14" fill="#ffffff" stroke="#0f172a" stroke-width="2.2" />
        <ellipse cx="32" cy="6" rx="5" ry="14" fill="#ffffff" stroke="#0f172a" stroke-width="2.2" />
        <circle cx="21" cy="22" r="2.2" fill="#0f172a" />
        <circle cx="31" cy="22" r="2.2" fill="#0f172a" />
        <circle cx="26" cy="27" r="2.5" fill="#fb7185" />
      </g>
      <g>
        <circle cx="230" cy="390" r="9" fill="#f472b6" />
        <circle cx="230" cy="390" r="4" fill="#fde047" />
        <circle cx="670" cy="295" r="9" fill="#fb923c" />
        <circle cx="670" cy="295" r="4" fill="#fef08a" />
        <circle cx="310" cy="840" r="9" fill="#a855f7" />
        <circle cx="310" cy="840" r="4" fill="#fde047" />
      </g>
    </svg>
  `;
}

export function renderForestScenery() {
  return `
    <svg class="region-scenery" viewBox="0 0 1000 980" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="forestSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f766e" />
          <stop offset="55%" stop-color="#115e59" />
          <stop offset="100%" stop-color="#134e4a" />
        </linearGradient>
        <linearGradient id="waterfallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#a5f3fc" />
          <stop offset="100%" stop-color="#0ea5e9" />
        </linearGradient>
      </defs>
      <rect width="1000" height="980" fill="url(#forestSky)" />
      <!-- Misty Canopy Hills -->
      <path d="M0 160 Q 250 90 520 175 T 1000 150 L 1000 980 L 0 980 Z" fill="#0d9488" opacity="0.45" />
      <path d="M0 360 Q 320 270 640 365 T 1000 325 L 1000 980 L 0 980 Z" fill="#0f766e" opacity="0.7" />
      <path d="M0 640 Q 280 560 580 650 T 1000 610 L 1000 980 L 0 980 Z" fill="#115e59" />
      <!-- Magical Waterfall -->
      <path d="M840 160 L 920 160 L 950 560 L 810 560 Z" fill="url(#waterfallGrad)" opacity="0.82" />
      <ellipse cx="880" cy="565" rx="95" ry="26" fill="#7dd3fc" opacity="0.55" />
      <!-- Ancient Trees -->
      <g transform="translate(55 190)">
        <path d="M34 90 L 58 90 L 66 230 L 26 230 Z" fill="#451a03" />
        <circle cx="46" cy="70" r="56" fill="#065f46" />
        <circle cx="18" cy="95" r="36" fill="#047857" />
        <circle cx="76" cy="95" r="36" fill="#047857" />
      </g>
      <g transform="translate(765 650)">
        <path d="M30 80 L 52 80 L 58 210 L 24 210 Z" fill="#451a03" />
        <circle cx="41" cy="65" r="50" fill="#065f46" />
        <circle cx="18" cy="88" r="32" fill="#047857" />
      </g>
      <!-- Glowing Mushrooms -->
      <g transform="translate(140 620)">
        <rect x="18" y="34" width="14" height="30" rx="6" fill="#fef3c7" />
        <path d="M4 36 C 4 12, 46 12, 46 36 Z" fill="#f472b6" />
        <circle cx="18" cy="24" r="4" fill="#fde047" />
        <circle cx="32" cy="27" r="3.5" fill="#fde047" />
      </g>
      <g transform="translate(728 388)">
        <rect x="14" y="26" width="12" height="24" rx="5" fill="#e0f2fe" />
        <path d="M2 28 C 2 8, 38 8, 38 28 Z" fill="#38bdf8" />
        <circle cx="15" cy="18" r="3.5" fill="#a5f3fc" />
      </g>
      <!-- Cute Fantasy Forest Sprite / Fox -->
      <g transform="translate(100 390)">
        <circle cx="28" cy="30" r="18" fill="#fb923c" stroke="#0f172a" stroke-width="2.5" />
        <polygon points="12,18 18,4 25,16" fill="#ea580c" stroke="#0f172a" stroke-width="2" />
        <polygon points="44,18 38,4 31,16" fill="#ea580c" stroke="#0f172a" stroke-width="2" />
        <circle cx="22" cy="29" r="2.5" fill="#0f172a" />
        <circle cx="34" cy="29" r="2.5" fill="#0f172a" />
        <circle cx="28" cy="34" r="2.5" fill="#1e1b4b" />
      </g>
      <!-- Fireflies -->
      <g fill="#fde047" opacity="0.85">
        <circle cx="270" cy="260" r="4" />
        <circle cx="640" cy="390" r="4.5" />
        <circle cx="380" cy="540" r="3.5" />
        <circle cx="720" cy="760" r="4" />
      </g>
    </svg>
  `;
}

export function renderCrystalScenery() {
  return `
    <svg class="region-scenery" viewBox="0 0 1000 980" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="crystalSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#312e81" />
          <stop offset="52%" stop-color="#4c1d95" />
          <stop offset="100%" stop-color="#1e1b4b" />
        </linearGradient>
        <linearGradient id="crystalShard" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e879f9" />
          <stop offset="100%" stop-color="#38bdf8" />
        </linearGradient>
      </defs>
      <rect width="1000" height="980" fill="url(#crystalSky)" />
      <!-- Dramatic Mountain Peaks -->
      <polygon points="0,340 180,150 380,340" fill="#3b0764" opacity="0.7" />
      <polygon points="290,360 540,115 790,360" fill="#4c1d95" opacity="0.8" />
      <polygon points="620,350 850,140 1000,340 1000,360" fill="#312e81" opacity="0.75" />
      <!-- Floating Island & Castle Silhouette -->
      <g transform="translate(65 200)">
        <ellipse cx="90" cy="115" rx="84" ry="20" fill="#6b21a8" />
        <polygon points="22,118 158,118 122,168 62,168" fill="#4c1d95" />
        <rect x="52" y="54" width="76" height="62" rx="4" fill="#c084fc" stroke="#1e1b4b" stroke-width="2.5" />
        <polygon points="46,56 72,22 98,56" fill="#f472b6" />
        <polygon points="82,56 108,22 134,56" fill="#38bdf8" />
      </g>
      <!-- Glowing Crystal Clusters -->
      <g transform="translate(800 440)">
        <polygon points="35,110 55,20 82,110" fill="url(#crystalShard)" opacity="0.92" />
        <polygon points="65,110 92,42 115,110" fill="#7dd3fc" opacity="0.85" />
        <polygon points="15,110 34,55 54,110" fill="#e879f9" opacity="0.8" />
      </g>
      <g transform="translate(85 680)">
        <polygon points="28,110 52,18 76,110" fill="url(#crystalShard)" opacity="0.92" />
        <polygon points="60,110 82,48 102,110" fill="#a855f7" opacity="0.85" />
      </g>
      <!-- Floating Island 2 -->
      <g transform="translate(730 715)">
        <ellipse cx="75" cy="52" rx="70" ry="18" fill="#7e22ce" />
        <polygon points="18,55 132,55 96,95 54,95" fill="#4c1d95" />
        <polygon points="64,48 76,14 90,48" fill="#fde047" />
      </g>
      <!-- Magical Particles -->
      <g fill="#f0abfc" opacity="0.88">
        <circle cx="240" cy="145" r="3.5" />
        <circle cx="520" cy="240" r="4.5" />
        <circle cx="430" cy="480" r="3.5" />
        <circle cx="710" cy="310" r="4" />
        <circle cx="310" cy="830" r="4" />
      </g>
    </svg>
  `;
}
