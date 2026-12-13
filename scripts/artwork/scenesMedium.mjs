import {
  CANVAS_W,
  cartoonTree,
  cloud,
  flower,
  house,
  pineTree,
  skyRect,
  sparkle,
  starDots,
  sunDisc,
  wrapSvg,
} from './svgPrimitives.mjs';

export function buildMediumScenes() {
  // 1: Forest landscape
  const sky1 = skyRect('m1', '#0f766e', '#2dd4bf', '#a7f3d0');
  const m1 = wrapSvg(
    sky1.def,
    `${sky1.rect}
    ${sunDisc(780, 120, 48, '#fef08a')}
    <path d="M0 320 Q 260 220 540 315 T 960 285 L 960 720 L 0 720 Z" fill="#15803d" />
    <path d="M0 460 Q 320 390 660 470 T 960 435 L 960 720 L 0 720 Z" fill="#166534" />
    <path d="M460 420 C420 510, 580 600, 440 720 L 560 720 C670 600, 500 510, 520 420 Z" fill="#38bdf8" />
    ${[95, 225, 360, 625, 765, 885].map((x, i) => pineTree(x, 385 + (i % 2) * 35, 1.15 - (i % 2) * 0.15)).join('')}
    ${[150, 315, 710, 845].map((x, i) => cartoonTree(x, 540 + (i % 2) * 28, 1.05, '#14532d', '#22c55e')).join('')}
    ${flower(255, 620, '#fde047', 1)}
    ${flower(670, 625, '#f472b6', 1)}`
  );

  // 2: Underwater animals
  const sky2 = skyRect('m2', '#0369a1', '#0284c7', '#0f172a');
  const m2 = wrapSvg(
    sky2.def,
    `${sky2.rect}
    <polygon points="120,0 240,0 320,560 40,560" fill="rgba(186,230,253,0.12)" />
    <polygon points="560,0 710,0 820,560 440,560" fill="rgba(186,230,253,0.12)" />
    <path d="M0 570 Q 240 530 480 575 T 960 560 L 960 720 L 0 720 Z" fill="#fde68a" />
    <!-- Coral Reefs & Seaweed Clusters -->
    <circle cx="195" cy="605" r="46" fill="#fb7185" stroke="#881337" stroke-width="4" />
    <circle cx="245" cy="620" r="34" fill="#f472b6" stroke="#881337" stroke-width="4" />
    <circle cx="715" cy="600" r="42" fill="#a855f7" stroke="#3b0764" stroke-width="4" />
    ${[75, 125, 425, 795, 855, 905]
      .map(
        (x, idx) =>
          `<path d="M${x} 650 Q${x - 24} ${540 - idx * 14} ${x + 12} ${445 - idx * 12} Q${x + 34} 365 ${x} 290" stroke="${idx % 2 === 0 ? '#10b981' : '#34d399'}" stroke-width="16" fill="none" stroke-linecap="round" />`
      )
      .join('')}
    <!-- School of Small Fish Across Upper Frame -->
    ${[150, 215, 280, 690, 760, 830]
      .map(
        (fx, i) => `
      <g transform="translate(${fx} ${115 + (i % 3) * 45})">
        <ellipse cx="0" cy="0" rx="22" ry="12" fill="#fde047" stroke="#0f172a" stroke-width="3" />
        <polygon points="20,0 34,-10 34,10" fill="#f59e0b" stroke="#0f172a" stroke-width="3" />
      </g>`
      )
      .join('')}
    <!-- Smiling Whale -->
    <g transform="translate(375 295)">
      <path d="M-145 20 C-145 -80, 75 -95, 145 0 C175 45, 215 -10, 235 -35 C238 15, 212 65, 160 60 C95 105, -145 95, -145 20 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="6" />
      <circle cx="-80" cy="4" r="10" fill="#0f172a" />
      <path d="M-112 36 Q-80 55 -52 38" stroke="#0f172a" stroke-width="5" fill="none" stroke-linecap="round" />
    </g>
    <!-- Clownfish & Sea Turtle & Starfish -->
    <g transform="translate(680 435)">
      <ellipse cx="0" cy="0" rx="52" ry="34" fill="#fb923c" stroke="#0f172a" stroke-width="5" />
      <polygon points="48,0 82,-22 82,22" fill="#f97316" stroke="#0f172a" stroke-width="5" />
      <rect x="-12" y="-32" width="16" height="64" fill="#ffffff" />
      <circle cx="-26" cy="-8" r="6" fill="#0f172a" />
    </g>
    <g transform="translate(260 515)">
      <ellipse cx="0" cy="0" rx="58" ry="38" fill="#22c55e" stroke="#0f172a" stroke-width="5" />
      <circle cx="62" cy="-6" r="22" fill="#4ade80" stroke="#0f172a" stroke-width="5" />
      <circle cx="68" cy="-12" r="5" fill="#0f172a" />
    </g>
    <polygon points="500,610 512,636 540,638 518,656 525,684 500,668 475,684 482,656 460,638 488,636" fill="#fb7185" stroke="#1e1b4b" stroke-width="3" />
    ${[185, 260, 480, 565, 740, 880].map((x, i) => `<circle cx="${x}" cy="${90 + i * 36}" r="${8 + (i % 3) * 4}" fill="rgba(224,242,254,0.45)" stroke="#bae6fd" stroke-width="2.5" />`).join('')}`
  );

  // 3: Cartoon zoo
  const sky3 = skyRect('m3', '#38bdf8', '#bae6fd', '#fef9c3');
  const m3 = wrapSvg(
    sky3.def,
    `${sky3.rect}
    ${sunDisc(130, 105, 46)}
    ${cloud(620, 100, 1.1)}
    <rect y="395" width="${CANVAS_W}" height="325" fill="#86efac" />
    <!-- Giraffe -->
    <g transform="translate(225 360)">
      <rect x="-24" y="-140" width="44" height="190" rx="18" fill="#fbbf24" stroke="#1e1b4b" stroke-width="5" />
      <ellipse cx="12" cy="-155" rx="42" ry="30" fill="#fbbf24" stroke="#1e1b4b" stroke-width="5" />
      <circle cx="-4" cy="-75" r="14" fill="#b45309" />
      <circle cx="8" cy="-22" r="16" fill="#b45309" />
      <circle cx="24" cy="-162" r="6" fill="#1e1b4b" />
    </g>
    <!-- Panda & Fence -->
    <g transform="translate(505 460)">
      <circle cx="-42" cy="-58" r="22" fill="#0f172a" />
      <circle cx="42" cy="-58" r="22" fill="#0f172a" />
      <circle cx="0" cy="-18" r="62" fill="#ffffff" stroke="#0f172a" stroke-width="6" />
      <ellipse cx="-24" cy="-22" rx="16" ry="12" fill="#0f172a" />
      <ellipse cx="24" cy="-22" rx="16" ry="12" fill="#0f172a" />
      <circle cx="-24" cy="-22" r="5" fill="#ffffff" />
      <circle cx="24" cy="-22" r="5" fill="#ffffff" />
      <polygon points="0,-4 -9,-14 9,-14" fill="#0f172a" />
    </g>
    <!-- Hippo Pool -->
    <ellipse cx="775" cy="545" rx="135" ry="62" fill="#38bdf8" stroke="#0284c7" stroke-width="5" />
    <ellipse cx="775" cy="518" rx="68" ry="44" fill="#a855f7" stroke="#1e1b4b" stroke-width="5" />
    <circle cx="752" cy="508" r="6" fill="#1e1b4b" />
    <circle cx="798" cy="508" r="6" fill="#1e1b4b" />
    <rect x="40" y="575" width="880" height="22" rx="8" fill="#d97706" stroke="#78350f" stroke-width="4" />`
  );

  // 4: Fantasy treehouse
  const sky4 = skyRect('m4', '#818cf8', '#f472b6', '#fde68a');
  const m4 = wrapSvg(
    sky4.def,
    `${sky4.rect}
    ${cloud(185, 110, 1.1)}
    <rect y="545" width="${CANVAS_W}" height="175" fill="#15803d" />
    <path d="M405 290 L555 290 L595 620 L365 620 Z" fill="#78350f" stroke="#1e1b4b" stroke-width="6" />
    <circle cx="480" cy="215" r="245" fill="#16a34a" stroke="#052e16" stroke-width="6" />
    <circle cx="290" cy="255" r="145" fill="#22c55e" stroke="#052e16" stroke-width="6" />
    <circle cx="670" cy="255" r="145" fill="#22c55e" stroke="#052e16" stroke-width="6" />
    ${house(480, 295, '#fef3c7', '#a855f7', 1.1)}
    <rect x="448" y="420" width="64" height="190" fill="none" stroke="#d97706" stroke-width="6" />
    ${[445, 480, 515, 550, 585].map((y) => `<line x1="448" y1="${y}" x2="512" y2="${y}" stroke="#fde68a" stroke-width="7" />`).join('')}
    ${sparkle(215, 290, 18, '#fde047')}
    ${sparkle(755, 260, 18, '#7dd3fc')}`
  );

  // 5: Snowy village
  const sky5 = skyRect('m5', '#1e3a8a', '#3b82f6', '#bae6fd');
  const m5 = wrapSvg(
    sky5.def,
    `${sky5.rect}
    ${starDots(5, 36, '#e0f2fe')}
    <circle cx="810" cy="115" r="46" fill="#fef9c3" />
    <path d="M0 365 Q 250 280 510 365 T 960 335 L 960 720 L 0 720 Z" fill="#e0f2fe" />
    <path d="M0 495 Q 320 440 640 505 T 960 475 L 960 720 L 0 720 Z" fill="#f8fafc" />
    ${[90, 395, 580, 880].map((x, i) => pineTree(x, 420 + (i % 2) * 35, 1.05, '#065f46', true)).join('')}
    ${house(235, 450, '#fef3c7', '#ef4444', 0.95)}
    ${house(495, 475, '#dbeafe', '#0284c7', 0.85)}
    ${house(745, 455, '#fce7f3', '#7c3aed', 0.95)}`
  );

  // 6: Pirate island
  const sky6 = skyRect('m6', '#0284c7', '#38bdf8', '#fde68a');
  const m6 = wrapSvg(
    sky6.def,
    `${sky6.rect}
    ${sunDisc(150, 115, 52)}
    ${cloud(455, 95, 0.95)}
    ${cloud(745, 115, 1.15)}
    <!-- Distant Volcanic Peak & Seagulls -->
    <polygon points="80,430 220,255 370,430" fill="#0f766e" opacity="0.6" />
    <path d="M510 175 Q525 162 540 175 Q555 162 570 175" stroke="#1e1b4b" stroke-width="4" fill="none" stroke-linecap="round" />
    <path d="M590 215 Q602 204 614 215 Q626 204 638 215" stroke="#1e1b4b" stroke-width="4" fill="none" stroke-linecap="round" />
    <rect y="430" width="${CANVAS_W}" height="290" fill="#0369a1" />
    <path d="M0 595 Q160 570 320 595 T640 595 T960 595" stroke="#38bdf8" stroke-width="8" fill="none" opacity="0.65" />
    <path d="M160 545 Q 395 445 625 545 Z" fill="#fde68a" stroke="#d97706" stroke-width="5" />
    <path d="M335 495 Q 300 375 345 275" stroke="#78350f" stroke-width="18" fill="none" stroke-linecap="round" />
    <path d="M345 275 Q 260 250 235 295 Q 295 295 345 275 Z" fill="#22c55e" stroke="#14532d" stroke-width="4" />
    <path d="M345 275 Q 425 245 455 295 Q 395 295 345 275 Z" fill="#16a34a" stroke="#14532d" stroke-width="4" />
    <!-- Pirate Ship -->
    <g transform="translate(725 415)">
      <path d="M-110 20 L110 20 L80 85 L-80 85 Z" fill="#78350f" stroke="#1e1b4b" stroke-width="5" />
      <line x1="0" y1="20" x2="0" y2="-155" stroke="#451a03" stroke-width="10" />
      <polygon points="0,-145 96,-75 0,-30" fill="#f8fafc" stroke="#1e1b4b" stroke-width="4" />
      <rect x="-45" y="-175" width="46" height="28" fill="#0f172a" />
      <circle cx="-22" cy="-161" r="7" fill="#ffffff" />
    </g>
    <!-- Treasure Chest & Gold Coins -->
    <rect x="355" y="485" width="84" height="56" rx="8" fill="#b45309" stroke="#1e1b4b" stroke-width="5" />
    <rect x="355" y="505" width="84" height="12" fill="#fde047" />
    <circle cx="465" cy="532" r="11" fill="#fde047" stroke="#92400e" stroke-width="3" />
    <circle cx="490" cy="536" r="10" fill="#fde047" stroke="#92400e" stroke-width="3" />`
  );

  // 7: Magical waterfall
  const sky7 = skyRect('m7', '#312e81', '#0f766e', '#5eead4');
  const m7 = wrapSvg(
    sky7.def,
    `${sky7.rect}
    ${starDots(7, 30, '#a5f3fc')}
    <path d="M0 320 L340 210 L420 560 L0 560 Z" fill="#065f46" />
    <path d="M540 210 L960 315 L960 560 L540 560 Z" fill="#047857" />
    <path d="M380 180 L580 180 L640 590 L320 590 Z" fill="#38bdf8" />
    <path d="M420 180 L470 180 L495 590 L405 590 Z" fill="#bae6fd" opacity="0.7" />
    <ellipse cx="480" cy="610" rx="340" ry="75" fill="#0284c7" />
    <ellipse cx="480" cy="590" rx="195" ry="34" fill="#a5f3fc" opacity="0.55" />
    ${[125, 240, 740, 845].map((x) => pineTree(x, 455, 1.05, '#064e3b')).join('')}
    ${sparkle(330, 340, 18, '#fde047')}
    ${sparkle(650, 360, 18, '#f0abfc')}`
  );

  // 8: Colorful city
  const sky8 = skyRect('m8', '#f43f5e', '#fb923c', '#fde047');
  const m8 = wrapSvg(
    sky8.def,
    `${sky8.rect}
    ${sunDisc(480, 165, 64)}
    ${cloud(180, 120, 1.05)}
    ${cloud(775, 130, 1)}
    ${[
      [40, 290, 130, 310, '#38bdf8'],
      [185, 220, 145, 380, '#a855f7'],
      [345, 265, 130, 335, '#10b981'],
      [490, 200, 150, 400, '#fb7185'],
      [655, 250, 135, 350, '#f59e0b'],
      [805, 295, 125, 305, '#6366f1'],
    ]
      .map(
        ([x, y, w, h, c]) => `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}" stroke="#1e1b4b" stroke-width="5" />
      <rect x="${x + 22}" y="${y + 28}" width="26" height="32" rx="4" fill="#fef08a" />
      <rect x="${x + w - 48}" y="${y + 28}" width="26" height="32" rx="4" fill="#fef08a" />
      <rect x="${x + 22}" y="${y + 88}" width="26" height="32" rx="4" fill="#fef08a" />
      <rect x="${x + w - 48}" y="${y + 88}" width="26" height="32" rx="4" fill="#fef08a" />`
      )
      .join('')}
    <rect y="585" width="${CANVAS_W}" height="135" fill="#334155" />
    <line x1="0" y1="652" x2="${CANVAS_W}" y2="652" stroke="#fde047" stroke-width="8" stroke-dasharray="32 24" />`
  );

  // 9: Fantasy forest creatures
  const sky9 = skyRect('m9', '#1e1b4b', '#312e81', '#0f766e');
  const m9 = wrapSvg(
    sky9.def,
    `${sky9.rect}
    ${starDots(9, 40, '#fde047')}
    <path d="M0 440 Q 480 365 960 440 L 960 720 L 0 720 Z" fill="#065f46" />
    ${[125, 835].map((x) => pineTree(x, 420, 1.35, '#064e3b')).join('')}
    <!-- Glowing Mushrooms -->
    <g transform="translate(275 495)">
      <rect x="-14" y="0" width="28" height="72" rx="8" fill="#fef3c7" stroke="#1e1b4b" stroke-width="4" />
      <path d="M-64 8 C-64 -48, 64 -48, 64 8 Z" fill="#f472b6" stroke="#1e1b4b" stroke-width="5" />
      <circle cx="-22" cy="-16" r="10" fill="#fde047" />
      <circle cx="18" cy="-22" r="8" fill="#fde047" />
    </g>
    <!-- Cute Unicorn Fox & Owl -->
    <g transform="translate(505 495)">
      <ellipse cx="0" cy="48" rx="74" ry="52" fill="#fb923c" stroke="#1e1b4b" stroke-width="5" />
      <circle cx="0" cy="-24" r="46" fill="#fb923c" stroke="#1e1b4b" stroke-width="5" />
      <polygon points="-32,-56 -24,-96 -4,-62" fill="#ea580c" stroke="#1e1b4b" stroke-width="4" />
      <polygon points="32,-56 24,-96 4,-62" fill="#ea580c" stroke="#1e1b4b" stroke-width="4" />
      <polygon points="0,-68 -8,-108 8,-108" fill="#fde047" stroke="#1e1b4b" stroke-width="3" />
      <circle cx="-16" cy="-28" r="6" fill="#1e1b4b" />
      <circle cx="16" cy="-28" r="6" fill="#1e1b4b" />
    </g>
    <g transform="translate(700 440)">
      <ellipse cx="0" cy="0" rx="44" ry="52" fill="#c084fc" stroke="#1e1b4b" stroke-width="5" />
      <circle cx="-16" cy="-12" r="14" fill="#ffffff" stroke="#1e1b4b" stroke-width="3" />
      <circle cx="16" cy="-12" r="14" fill="#ffffff" stroke="#1e1b4b" stroke-width="3" />
      <circle cx="-16" cy="-12" r="6" fill="#1e1b4b" />
      <circle cx="16" cy="-12" r="6" fill="#1e1b4b" />
    </g>`
  );

  // 10: Detailed enchanted village
  const sky10 = skyRect('m10', '#4c1d95', '#7e22ce', '#f472b6');
  const m10 = wrapSvg(
    sky10.def,
    `${sky10.rect}
    ${starDots(10, 42, '#fef08a')}
    <circle cx="480" cy="140" r="56" fill="#fef9c3" opacity="0.92" />
    <path d="M0 370 Q 250 285 520 375 T 960 340 L 960 720 L 0 720 Z" fill="#0d9488" />
    <path d="M0 500 Q 320 445 640 505 T 960 475 L 960 720 L 0 720 Z" fill="#0f766e" />
    ${[85, 385, 620, 885].map((x) => pineTree(x, 425, 1.05, '#065f46')).join('')}
    ${house(215, 455, '#fde68a', '#9333ea', 0.95)}
    ${house(495, 470, '#e0f2fe', '#ec4899', 0.9)}
    ${house(755, 455, '#dcfce7', '#0284c7', 0.95)}
    ${sparkle(190, 260, 18, '#fde047')}
    ${sparkle(685, 225, 20, '#a5f3fc')}`
  );

  return [m1, m2, m3, m4, m5, m6, m7, m8, m9, m10];
}
