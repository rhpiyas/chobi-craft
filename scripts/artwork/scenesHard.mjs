import {
  CANVAS_W,
  cloud,
  crystalCluster,
  house,
  pineTree,
  skyRect,
  sparkle,
  starDots,
  wrapSvg,
} from './svgPrimitives.mjs';

export function buildHardScenes() {
  // 1: Detailed cartoon castle
  const sky1 = skyRect('h1', '#1e3a8a', '#6366f1', '#f9a8d4');
  const h1 = wrapSvg(
    sky1.def,
    `${sky1.rect}
    ${cloud(185, 110, 1.1)}
    ${cloud(775, 125, 1)}
    <path d="M0 490 Q 480 420 960 495 L 960 720 L 0 720 Z" fill="#22c55e" />
    <g transform="translate(480 390)">
      <rect x="-220" y="-45" width="440" height="190" fill="#e2e8f0" stroke="#1e1b4b" stroke-width="6" />
      <rect x="-250" y="-115" width="84" height="260" fill="#cbd5e1" stroke="#1e1b4b" stroke-width="6" />
      <rect x="166" y="-115" width="84" height="260" fill="#cbd5e1" stroke="#1e1b4b" stroke-width="6" />
      <rect x="-78" y="-165" width="156" height="310" fill="#f1f5f9" stroke="#1e1b4b" stroke-width="6" />
      <polygon points="-264,-115 -208,-225 -152,-115" fill="#ef4444" stroke="#1e1b4b" stroke-width="6" />
      <polygon points="152,-115 208,-225 264,-115" fill="#ef4444" stroke="#1e1b4b" stroke-width="6" />
      <polygon points="-96,-165 0,-290 96,-165" fill="#0284c7" stroke="#1e1b4b" stroke-width="6" />
      <path d="M-46 145 L-46 45 A46 46 0 0 1 46 45 L46 145 Z" fill="#78350f" stroke="#1e1b4b" stroke-width="6" />
      ${[-150, -100, 100, 150].map((wx) => `<rect x="${wx - 14}" y="12" width="28" height="44" rx="14" fill="#38bdf8" stroke="#1e1b4b" stroke-width="4" />`).join('')}
    </g>
    ${sparkle(220, 180, 16, '#fde047')}
    ${sparkle(750, 195, 16, '#fde047')}`
  );

  // 2: Space adventure
  const sky2 = skyRect('h2', '#020617', '#1e1b4b', '#4c1d95');
  const h2 = wrapSvg(
    sky2.def,
    `${sky2.rect}
    ${starDots(2, 85, '#ffffff')}
    <!-- Ringed Planet -->
    <g transform="translate(220 220)">
      <circle cx="0" cy="0" r="88" fill="#fb923c" stroke="#fde047" stroke-width="4" />
      <ellipse cx="0" cy="8" rx="158" ry="32" transform="rotate(-18)" fill="none" stroke="#a5f3fc" stroke-width="14" />
    </g>
    <!-- Green Alien Planet -->
    <circle cx="775" cy="515" r="96" fill="#10b981" stroke="#6ee7b7" stroke-width="5" />
    <circle cx="745" cy="488" r="22" fill="#047857" />
    <circle cx="812" cy="542" r="16" fill="#047857" />
    <!-- Cartoon Rocket -->
    <g transform="translate(520 340) rotate(-32)">
      <path d="M0 -135 C55 -70, 58 35, 38 105 L-38 105 C-58 35, -55 -70, 0 -135 Z" fill="#f8fafc" stroke="#1e1b4b" stroke-width="6" />
      <path d="M0 -135 C28 -102, 42 -68, 44 -48 L-44 -48 C-42 -68, -28 -102, 0 -135 Z" fill="#ef4444" stroke="#1e1b4b" stroke-width="5" />
      <polygon points="-44,48 -84,116 -36,96" fill="#ef4444" stroke="#1e1b4b" stroke-width="5" />
      <polygon points="44,48 84,116 36,96" fill="#ef4444" stroke="#1e1b4b" stroke-width="5" />
      <circle cx="0" cy="-4" r="26" fill="#38bdf8" stroke="#1e1b4b" stroke-width="5" />
      <polygon points="-24,108 0,190 24,108" fill="#fde047" />
    </g>`
  );

  // 3: Ancient fantasy ruins
  const sky3 = skyRect('h3', '#312e81', '#0d9488', '#bef264');
  const h3 = wrapSvg(
    sky3.def,
    `${sky3.rect}
    ${cloud(240, 110, 1.0)}
    <path d="M0 440 Q 480 375 960 440 L 960 720 L 0 720 Z" fill="#15803d" />
    <!-- Stone Columns & Archway -->
    <rect x="190" y="255" width="56" height="295" fill="#cbd5e1" stroke="#334155" stroke-width="5" />
    <rect x="714" y="255" width="56" height="295" fill="#cbd5e1" stroke="#334155" stroke-width="5" />
    <rect x="165" y="218" width="630" height="44" rx="6" fill="#94a3b8" stroke="#334155" stroke-width="5" />
    <circle cx="480" cy="405" r="95" fill="none" stroke="#38bdf8" stroke-width="16" opacity="0.85" />
    <circle cx="480" cy="405" r="76" fill="rgba(56,189,248,0.28)" />
    ${crystalCluster(140, 595, 0.9, '#38bdf8', '#a855f7')}
    ${crystalCluster(825, 600, 0.9, '#a855f7', '#38bdf8')}
    ${sparkle(480, 405, 28, '#fde047')}`
  );

  // 4: Underwater kingdom
  const sky4 = skyRect('h4', '#0f172a', '#1d4ed8', '#0284c7');
  const h4 = wrapSvg(
    sky4.def,
    `${sky4.rect}
    ${starDots(4, 34, '#a5f3fc')}
    <path d="M0 575 Q 480 515 960 575 L 960 720 L 0 720 Z" fill="#fde68a" />
    <g transform="translate(480 420)">
      <rect x="-185" y="-50" width="370" height="205" rx="16" fill="#38bdf8" stroke="#0f172a" stroke-width="6" />
      <rect x="-70" y="-145" width="140" height="300" rx="16" fill="#7dd3fc" stroke="#0f172a" stroke-width="6" />
      <path d="M-80 -145 Q0 -260 80 -145 Z" fill="#f472b6" stroke="#0f172a" stroke-width="6" />
      <path d="M-195 -50 Q-140 -145 -85 -50 Z" fill="#a855f7" stroke="#0f172a" stroke-width="5" />
      <path d="M85 -50 Q140 -145 195 -50 Z" fill="#a855f7" stroke="#0f172a" stroke-width="5" />
      <circle cx="0" cy="-70" r="32" fill="#fde047" stroke="#0f172a" stroke-width="4" />
    </g>
    ${crystalCluster(135, 620, 1.05, '#f472b6', '#38bdf8')}
    ${crystalCluster(825, 620, 1.05, '#38bdf8', '#c084fc')}`
  );

  // 5: Magical mountain village
  const sky5 = skyRect('h5', '#312e81', '#a855f7', '#fb923c');
  const h5 = wrapSvg(
    sky5.def,
    `${sky5.rect}
    ${starDots(5, 40, '#fde68a')}
    <polygon points="-40,460 220,145 480,460" fill="#4c1d95" />
    <polygon points="240,460 520,115 800,460" fill="#5b21b6" />
    <polygon points="560,460 800,165 1020,460" fill="#4c1d95" />
    <path d="M0 455 Q 480 390 960 455 L 960 720 L 0 720 Z" fill="#0f766e" />
    ${[105, 365, 620, 865].map((x) => pineTree(x, 455, 1.0, '#065f46', true)).join('')}
    ${house(235, 490, '#fef3c7', '#ef4444', 0.9)}
    ${house(495, 505, '#e0f2fe', '#a855f7', 0.9)}
    ${house(755, 490, '#fce7f3', '#0284c7', 0.9)}
    ${sparkle(520, 115, 22, '#fde047')}`
  );

  // 6: Futuristic cartoon city
  const sky6 = skyRect('h6', '#0f172a', '#312e81', '#9333ea');
  const h6 = wrapSvg(
    sky6.def,
    `${sky6.rect}
    ${starDots(6, 55, '#7dd3fc')}
    ${[
      [55, 250, 115, 360, '#1e293b', '#38bdf8'],
      [195, 170, 130, 440, '#1e1b4b', '#f472b6'],
      [350, 125, 145, 485, '#0f172a', '#fde047'],
      [520, 185, 135, 425, '#1e1b4b', '#22c55e'],
      [685, 155, 125, 455, '#1e293b', '#c084fc'],
      [830, 240, 100, 370, '#0f172a', '#38bdf8'],
    ]
      .map(
        ([x, y, w, h, body, neon]) => `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${body}" stroke="${neon}" stroke-width="4.5" />
      <line x1="${x + 18}" y1="${y + 34}" x2="${x + w - 18}" y2="${y + 34}" stroke="${neon}" stroke-width="5" />
      <line x1="${x + 18}" y1="${y + 74}" x2="${x + w - 18}" y2="${y + 74}" stroke="${neon}" stroke-width="5" />`
      )
      .join('')}
    <!-- Skyway Monorail & Flying Car -->
    <path d="M0 440 Q 480 390 960 440" stroke="#38bdf8" stroke-width="10" fill="none" />
    <ellipse cx="420" cy="395" rx="54" ry="20" fill="#fde047" stroke="#1e1b4b" stroke-width="4" />
    <rect y="590" width="${CANVAS_W}" height="130" fill="#020617" />`
  );

  // 7: Dragon kingdom
  const sky7 = skyRect('h7', '#7f1d1d', '#dc2626', '#f59e0b');
  const h7 = wrapSvg(
    sky7.def,
    `${sky7.rect}
    ${cloud(185, 110, 1.05, 0.35)}
    ${cloud(765, 105, 1.15, 0.35)}
    <polygon points="-30,515 190,175 410,515" fill="#450a0a" />
    <polygon points="540,515 765,160 990,515" fill="#450a0a" />
    <polygon points="240,515 480,250 720,515" fill="#7f1d1d" opacity="0.65" />
    <!-- Volcanic Glow & Lava River -->
    <polygon points="165,215 190,175 215,215" fill="#f97316" />
    <polygon points="738,205 765,160 792,205" fill="#fde047" />
    <path d="M0 510 Q 480 465 960 510 L 960 720 L 0 720 Z" fill="#1e1b4b" />
    <path d="M120 720 Q 290 610 470 650 T 860 720 L 720 720 Q 510 660 250 720 Z" fill="#f97316" />
    <!-- Distant Castle Fortress -->
    <rect x="85" y="425" width="120" height="90" fill="#312e81" stroke="#0f172a" stroke-width="4" />
    <polygon points="75,425 145,355 215,425" fill="#ef4444" stroke="#0f172a" stroke-width="4" />
    <!-- Friendly Cartoon Dragon -->
    <g transform="translate(480 350)">
      <path d="M-25 -20 L-185 -130 L-125 32 Z" fill="#f97316" stroke="#1e1b4b" stroke-width="5" />
      <path d="M25 -20 L185 -130 L125 32 Z" fill="#f97316" stroke="#1e1b4b" stroke-width="5" />
      <path d="M40 105 C140 115, 190 55, 170 20" stroke="#ef4444" stroke-width="22" fill="none" stroke-linecap="round" />
      <ellipse cx="0" cy="48" rx="88" ry="96" fill="#ef4444" stroke="#1e1b4b" stroke-width="6" />
      <ellipse cx="0" cy="58" rx="52" ry="68" fill="#fde68a" />
      <circle cx="0" cy="-75" r="54" fill="#ef4444" stroke="#1e1b4b" stroke-width="6" />
      <polygon points="-28,-118 -46,-162 -12,-124" fill="#fde047" stroke="#1e1b4b" stroke-width="4" />
      <polygon points="28,-118 46,-162 12,-124" fill="#fde047" stroke="#1e1b4b" stroke-width="4" />
      <circle cx="-18" cy="-82" r="8" fill="#fde047" />
      <circle cx="18" cy="-82" r="8" fill="#fde047" />
      <path d="M-22 -46 Q0 -28 22 -46" stroke="#1e1b4b" stroke-width="4" fill="none" stroke-linecap="round" />
    </g>
    ${crystalCluster(835, 575, 0.95, '#f97316', '#fde047')}
    ${sparkle(130, 120, 18, '#fde047')}
    ${sparkle(840, 130, 18, '#fde047')}`
  );

  // 8: Floating fantasy islands
  const sky8 = skyRect('h8', '#0284c7', '#818cf8', '#f9a8d4');
  const h8 = wrapSvg(
    sky8.def,
    `${sky8.rect}
    ${cloud(140, 180, 1.2)}
    ${cloud(790, 165, 1.1)}
    ${cloud(480, 590, 1.4)}
    <!-- Floating Island Left -->
    <g transform="translate(230 330)">
      <polygon points="-120,0 120,0 45,115 -45,115" fill="#78350f" stroke="#1e1b4b" stroke-width="5" />
      <ellipse cx="0" cy="0" rx="130" ry="28" fill="#22c55e" stroke="#14532d" stroke-width="5" />
      ${pineTree(-55, -25, 0.72)}
      ${house(35, -35, '#fef3c7', '#a855f7', 0.55)}
    </g>
    <!-- Floating Island Right -->
    <g transform="translate(690 270)">
      <polygon points="-130,0 130,0 50,125 -50,125" fill="#78350f" stroke="#1e1b4b" stroke-width="5" />
      <ellipse cx="0" cy="0" rx="140" ry="30" fill="#4ade80" stroke="#14532d" stroke-width="5" />
      ${crystalCluster(-40, -10, 0.75, '#e879f9', '#38bdf8')}
      ${pineTree(55, -22, 0.72)}
    </g>
    <!-- Rainbow Bridge -->
    <path d="M275 315 Q 465 185 645 255" stroke="#fde047" stroke-width="14" fill="none" stroke-dasharray="16 12" />`
  );

  // 9: Complex crystal kingdom
  const sky9 = skyRect('h9', '#1e1b4b', '#4c1d95', '#a855f7');
  const h9 = wrapSvg(
    sky9.def,
    `${sky9.rect}
    ${starDots(9, 70, '#f0abfc')}
    <!-- Aurora Arc & Floating Crystal Citadels -->
    <path d="M0 190 Q 320 75 640 195 T 960 155" stroke="rgba(167, 243, 208, 0.35)" stroke-width="42" fill="none" stroke-linecap="round" />
    <path d="M0 245 Q 280 155 580 250 T 960 220" stroke="rgba(232, 121, 249, 0.3)" stroke-width="34" fill="none" stroke-linecap="round" />
    <g transform="translate(185 185)">
      <polygon points="-70,0 70,0 28,64 -28,64" fill="#4c1d95" stroke="#1e1b4b" stroke-width="4" />
      <ellipse cx="0" cy="0" rx="76" ry="16" fill="#38bdf8" />
      ${crystalCluster(0, -8, 0.68, '#f472b6', '#7dd3fc')}
    </g>
    <g transform="translate(760 175)">
      <polygon points="-64,0 64,0 24,58 -24,58" fill="#4c1d95" stroke="#1e1b4b" stroke-width="4" />
      <ellipse cx="0" cy="0" rx="70" ry="15" fill="#c084fc" />
      ${crystalCluster(0, -8, 0.65, '#38bdf8', '#fde047')}
    </g>
    <polygon points="0,495 210,300 410,495" fill="#312e81" opacity="0.85" />
    <polygon points="560,495 770,295 960,495" fill="#312e81" opacity="0.85" />
    <path d="M0 495 Q 480 420 960 495 L 960 720 L 0 720 Z" fill="#1e1b4b" />
    <!-- Crystal Palace Arch in Center -->
    <rect x="375" y="295" width="210" height="220" rx="14" fill="#7e22ce" stroke="#f0abfc" stroke-width="4" />
    <polygon points="355,295 480,155 605,295" fill="#38bdf8" stroke="#1e1b4b" stroke-width="5" />
    ${crystalCluster(125, 585, 1.35, '#e879f9', '#38bdf8')}
    ${crystalCluster(835, 585, 1.35, '#38bdf8', '#e879f9')}
    ${crystalCluster(480, 565, 1.55, '#f472b6', '#7dd3fc')}
    ${crystalCluster(310, 620, 1.0, '#c084fc', '#38bdf8')}
    ${crystalCluster(650, 620, 1.0, '#38bdf8', '#c084fc')}
    ${sparkle(315, 115, 20, '#fde047')}
    ${sparkle(640, 125, 20, '#7dd3fc')}`
  );

  // 10: Epic fantasy world
  const sky10 = skyRect('h10', '#0f172a', '#6d28d9', '#f472b6');
  const h10 = wrapSvg(
    sky10.def,
    `${sky10.rect}
    ${starDots(10, 80, '#fde047')}
    <circle cx="480" cy="240" r="140" fill="rgba(253,224,71,0.22)" />
    <circle cx="480" cy="240" r="88" fill="#fde047" />
    <path d="M0 465 Q 280 365 560 465 T 960 440 L 960 720 L 0 720 Z" fill="#1e1b4b" />
    <path d="M0 555 Q 480 510 960 555 L 960 720 L 0 720 Z" fill="#0f766e" />
    ${crystalCluster(145, 585, 1.2, '#e879f9', '#38bdf8')}
    ${crystalCluster(815, 585, 1.2, '#38bdf8', '#f472b6')}
    <g transform="translate(480 410)">
      <rect x="-110" y="-35" width="220" height="145" fill="#e0f2fe" stroke="#1e1b4b" stroke-width="5" />
      <polygon points="-130,-35 0,-185 130,-35" fill="#9333ea" stroke="#1e1b4b" stroke-width="5" />
      <rect x="-26" y="42" width="52" height="68" rx="26" fill="#fde047" stroke="#1e1b4b" stroke-width="4" />
    </g>
    ${sparkle(250, 145, 24, '#ffffff')}
    ${sparkle(710, 155, 24, '#a5f3fc')}`
  );

  return [h1, h2, h3, h4, h5, h6, h7, h8, h9, h10];
}
