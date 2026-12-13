import {
  CANVAS_H,
  CANVAS_W,
  cartoonTree,
  cloud,
  flower,
  house,
  skyRect,
  sparkle,
  sunDisc,
  wrapSvg,
} from './svgPrimitives.mjs';

export function buildEasyScenes() {
  // 1: Simple cartoon apple (big bold silhouette on bright sunny meadow)
  const sky1 = skyRect('s1', '#38bdf8', '#7dd3fc', '#fef9c3');
  const scene1 = wrapSvg(
    `${sky1.def}
    <radialGradient id="appleGrad" cx="38%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#ff6b6b" />
      <stop offset="65%" stop-color="#ef4444" />
      <stop offset="100%" stop-color="#b91c1c" />
    </radialGradient>`,
    `${sky1.rect}
    ${sunDisc(810, 120, 52)}
    ${cloud(190, 130, 1.1)}
    <path d="M0 510 Q 480 430 ${CANVAS_W} 520 L ${CANVAS_W} ${CANVAS_H} L 0 ${CANVAS_H} Z" fill="#4ade80" />
    <ellipse cx="480" cy="572" rx="170" ry="28" fill="rgba(15,23,42,0.18)" />
    <path d="M472 195 Q490 120 535 112" stroke="#78350f" stroke-width="18" fill="none" stroke-linecap="round" />
    <path d="M488 168 C545 115, 625 145, 588 212 C545 224, 495 204, 488 168 Z" fill="#22c55e" stroke="#14532d" stroke-width="6" />
    <path d="M480 225 C390 185, 290 250, 305 380 C320 500, 415 568, 480 548 C545 568, 640 500, 655 380 C670 250, 570 185, 480 225 Z" fill="url(#appleGrad)" stroke="#450a0a" stroke-width="8" />
    <ellipse cx="395" cy="315" rx="28" ry="52" transform="rotate(-18 395 315)" fill="#fecaca" opacity="0.65" />
    <circle cx="430" cy="375" r="13" fill="#1e1b4b" />
    <circle cx="530" cy="375" r="13" fill="#1e1b4b" />
    <circle cx="426" cy="370" r="4" fill="#ffffff" />
    <circle cx="526" cy="370" r="4" fill="#ffffff" />
    <path d="M452 414 Q480 442 508 414" stroke="#1e1b4b" stroke-width="7" fill="none" stroke-linecap="round" />
    ${flower(175, 585, '#f472b6', 1.1)}
    ${flower(790, 595, '#a855f7', 1.1)}`
  );

  // 2: Cute cartoon cat
  const sky2 = skyRect('s2', '#fde68a', '#fbcfe8', '#e9d5ff');
  const scene2 = wrapSvg(
    sky2.def,
    `${sky2.rect}
    <rect y="500" width="${CANVAS_W}" height="220" fill="#86efac" />
    <ellipse cx="480" cy="595" rx="190" ry="30" fill="rgba(15,23,42,0.16)" />
    <path d="M590 520 C710 510, 745 415, 695 365 C665 340, 635 385, 660 420 C680 445, 650 485, 585 490" fill="#fb923c" stroke="#1e1b4b" stroke-width="7" stroke-linecap="round" />
    <ellipse cx="480" cy="465" rx="122" ry="118" fill="#fb923c" stroke="#1e1b4b" stroke-width="7" />
    <ellipse cx="480" cy="485" rx="74" ry="74" fill="#ffedd5" />
    <polygon points="355,265 375,148 445,222" fill="#fb923c" stroke="#1e1b4b" stroke-width="7" stroke-linejoin="round" />
    <polygon points="605,265 585,148 515,222" fill="#fb923c" stroke="#1e1b4b" stroke-width="7" stroke-linejoin="round" />
    <polygon points="374,242 385,176 426,222" fill="#fda4af" />
    <polygon points="586,242 575,176 534,222" fill="#fda4af" />
    <circle cx="480" cy="290" r="128" fill="#fb923c" stroke="#1e1b4b" stroke-width="7" />
    <circle cx="430" cy="276" r="17" fill="#1e1b4b" />
    <circle cx="530" cy="276" r="17" fill="#1e1b4b" />
    <circle cx="424" cy="270" r="6" fill="#ffffff" />
    <circle cx="524" cy="270" r="6" fill="#ffffff" />
    <polygon points="480,305 466,292 494,292" fill="#fb7185" />
    <path d="M454 322 Q468 338 480 322 Q492 338 506 322" stroke="#1e1b4b" stroke-width="6" fill="none" stroke-linecap="round" />
    <g stroke="#1e1b4b" stroke-width="4.5" stroke-linecap="round">
      <line x1="335" y1="292" x2="395" y2="300" />
      <line x1="330" y1="316" x2="394" y2="316" />
      <line x1="565" y1="300" x2="625" y2="292" />
      <line x1="566" y1="316" x2="630" y2="316" />
    </g>
    <circle cx="235" cy="545" r="36" fill="#38bdf8" stroke="#1e1b4b" stroke-width="5" />
    ${sparkle(170, 155, 16, '#ffffff')}
    ${sparkle(790, 165, 18, '#fde047')}`
  );

  // 3: Colorful butterfly
  const sky3 = skyRect('s3', '#60a5fa', '#a5f3fc', '#dcfce7');
  const scene3 = wrapSvg(
    sky3.def,
    `${sky3.rect}
    ${sunDisc(135, 115, 48)}
    ${cloud(720, 120, 1.25)}
    <path d="M0 545 Q 320 495 620 545 T 960 520 L 960 720 L 0 720 Z" fill="#4ade80" />
    ${flower(180, 585, '#fb7185', 1.3)}
    ${flower(785, 580, '#f59e0b', 1.3)}
    <g transform="translate(480 345)">
      <path d="M-16 -24 C-135 -185, -270 -105, -225 12 C-185 95, -55 62, -14 14 Z" fill="#f472b6" stroke="#1e1b4b" stroke-width="7" />
      <path d="M16 -24 C135 -185, 270 -105, 225 12 C185 95, 55 62, 14 14 Z" fill="#f472b6" stroke="#1e1b4b" stroke-width="7" />
      <path d="M-14 22 C-140 24, -205 155, -108 188 C-38 210, -8 122, -10 56 Z" fill="#a855f7" stroke="#1e1b4b" stroke-width="7" />
      <path d="M14 22 C140 24, 205 155, 108 188 C38 210, 8 122, 10 56 Z" fill="#a855f7" stroke="#1e1b4b" stroke-width="7" />
      <circle cx="-132" cy="-54" r="38" fill="#fde047" stroke="#1e1b4b" stroke-width="5" />
      <circle cx="132" cy="-54" r="38" fill="#fde047" stroke="#1e1b4b" stroke-width="5" />
      <circle cx="-102" cy="112" r="24" fill="#38bdf8" stroke="#1e1b4b" stroke-width="4" />
      <circle cx="102" cy="112" r="24" fill="#38bdf8" stroke="#1e1b4b" stroke-width="4" />
      <ellipse cx="0" cy="40" rx="22" ry="102" fill="#1e1b4b" />
      <circle cx="0" cy="-78" r="28" fill="#312e81" stroke="#1e1b4b" stroke-width="5" />
      <path d="M-12 -102 Q-38 -155 -62 -142" stroke="#1e1b4b" stroke-width="6" fill="none" stroke-linecap="round" />
      <path d="M12 -102 Q38 -155 62 -142" stroke="#1e1b4b" stroke-width="6" fill="none" stroke-linecap="round" />
      <circle cx="-62" cy="-142" r="8" fill="#fde047" stroke="#1e1b4b" stroke-width="3" />
      <circle cx="62" cy="-142" r="8" fill="#fde047" stroke="#1e1b4b" stroke-width="3" />
    </g>`
  );

  // 4: Cartoon house (2x3)
  const sky4 = skyRect('s4', '#38bdf8', '#bae6fd', '#e0f2fe');
  const scene4 = wrapSvg(
    sky4.def,
    `${sky4.rect}
    ${sunDisc(820, 115, 50)}
    ${cloud(210, 115, 1.1)}
    ${cloud(520, 145, 0.9)}
    <path d="M0 440 Q 260 365 560 435 T 960 405 L 960 720 L 0 720 Z" fill="#86efac" />
    <rect y="495" width="${CANVAS_W}" height="225" fill="#22c55e" />
    <path d="M480 515 C450 580, 420 650, 395 720 L 565 720 C540 650, 510 580, 480 515 Z" fill="#fde68a" stroke="#d97706" stroke-width="4" />
    ${cartoonTree(160, 435, 1.25)}
    ${cartoonTree(800, 445, 1.15)}
    ${house(480, 410, '#fef3c7', '#ef4444', 1.35)}
    ${flower(255, 595, '#f472b6', 1.05)}
    ${flower(715, 600, '#fb923c', 1.05)}
    ${flower(115, 625, '#a855f7', 0.95)}`
  );

  // 5: Colorful birthday cake (2x3)
  const sky5 = skyRect('s5', '#f472b6', '#c084fc', '#818cf8');
  const scene5 = wrapSvg(
    sky5.def,
    `${sky5.rect}
    <rect y="545" width="${CANVAS_W}" height="175" fill="#fef3c7" />
    <line x1="0" y1="545" x2="${CANVAS_W}" y2="545" stroke="#d97706" stroke-width="6" />
    <!-- Bunting Flags -->
    <polygon points="80,0 140,0 110,72" fill="#fde047" stroke="#1e1b4b" stroke-width="4" />
    <polygon points="180,0 240,0 210,72" fill="#38bdf8" stroke="#1e1b4b" stroke-width="4" />
    <polygon points="280,0 340,0 310,72" fill="#4ade80" stroke="#1e1b4b" stroke-width="4" />
    <polygon points="620,0 680,0 650,72" fill="#fde047" stroke="#1e1b4b" stroke-width="4" />
    <polygon points="720,0 780,0 750,72" fill="#38bdf8" stroke="#1e1b4b" stroke-width="4" />
    <polygon points="820,0 880,0 850,72" fill="#4ade80" stroke="#1e1b4b" stroke-width="4" />
    <!-- Cake Stand & Tiers -->
    <ellipse cx="480" cy="575" rx="220" ry="34" fill="#e2e8f0" stroke="#1e1b4b" stroke-width="5" />
    <rect x="290" y="425" width="380" height="145" rx="26" fill="#fda4af" stroke="#1e1b4b" stroke-width="6" />
    <path d="M290 455 Q335 492 380 455 Q425 492 470 455 Q515 492 560 455 Q605 492 670 455 L670 425 L290 425 Z" fill="#ffffff" stroke="#1e1b4b" stroke-width="5" />
    <rect x="350" y="310" width="260" height="115" rx="22" fill="#7dd3fc" stroke="#1e1b4b" stroke-width="6" />
    <path d="M350 338 Q390 368 430 338 Q470 368 510 338 Q550 368 610 338 L610 310 L350 310 Z" fill="#fef08a" stroke="#1e1b4b" stroke-width="5" />
    <!-- Candles -->
    ${[410, 480, 550]
      .map(
        (cx) => `
      <rect x="${cx - 10}" y="232" width="20" height="78" rx="6" fill="#fb7185" stroke="#1e1b4b" stroke-width="4" />
      <path d="M${cx} 190 C${cx + 16} 214, ${cx + 14} 230, ${cx} 232 C${cx - 14} 230, ${cx - 16} 214, ${cx} 190 Z" fill="#fde047" stroke="#ea580c" stroke-width="3" />`
      )
      .join('')}
    ${sparkle(165, 290, 22, '#fde047')}
    ${sparkle(800, 275, 22, '#a7f3d0')}
    <circle cx="220" cy="410" r="14" fill="#fde047" />
    <circle cx="755" cy="405" r="14" fill="#7dd3fc" />`
  );

  // 6: Cute jungle animals (2x3)
  const sky6 = skyRect('s6', '#fde047', '#bef264', '#4ade80');
  const scene6 = wrapSvg(
    sky6.def,
    `${sky6.rect}
    <path d="M0 420 Q 320 350 640 425 T 960 390 L 960 720 L 0 720 Z" fill="#16a34a" />
    <path d="M0 535 Q 480 495 960 545 L 960 720 L 0 720 Z" fill="#15803d" />
    ${cartoonTree(115, 365, 1.45, '#14532d', '#16a34a')}
    ${cartoonTree(845, 375, 1.4, '#14532d', '#16a34a')}
    <!-- Cute Lion Cub -->
    <g transform="translate(300 420)">
      <circle cx="0" cy="0" r="92" fill="#b45309" stroke="#1e1b4b" stroke-width="6" />
      <circle cx="-55" cy="-65" r="22" fill="#f59e0b" stroke="#1e1b4b" stroke-width="5" />
      <circle cx="55" cy="-65" r="22" fill="#f59e0b" stroke="#1e1b4b" stroke-width="5" />
      <circle cx="0" cy="4" r="64" fill="#fbbf24" stroke="#1e1b4b" stroke-width="5" />
      <circle cx="-22" cy="-6" r="9" fill="#1e1b4b" />
      <circle cx="22" cy="-6" r="9" fill="#1e1b4b" />
      <polygon points="0,18 -12,6 12,6" fill="#78350f" />
      <path d="M-16 26 Q0 40 16 26" stroke="#1e1b4b" stroke-width="4" fill="none" stroke-linecap="round" />
    </g>
    <!-- Cute Baby Elephant -->
    <g transform="translate(625 435)">
      <ellipse cx="-78" cy="-12" rx="44" ry="58" fill="#93c5fd" stroke="#1e1b4b" stroke-width="6" />
      <ellipse cx="78" cy="-12" rx="44" ry="58" fill="#93c5fd" stroke="#1e1b4b" stroke-width="6" />
      <circle cx="0" cy="0" r="68" fill="#60a5fa" stroke="#1e1b4b" stroke-width="6" />
      <path d="M-12 24 C-10 78, 36 86, 42 54" stroke="#60a5fa" stroke-width="26" fill="none" stroke-linecap="round" />
      <path d="M-12 24 C-10 78, 36 86, 42 54" stroke="#1e1b4b" stroke-width="5" fill="none" stroke-linecap="round" />
      <circle cx="-24" cy="-14" r="9" fill="#1e1b4b" />
      <circle cx="24" cy="-14" r="9" fill="#1e1b4b" />
    </g>
    ${flower(470, 620, '#fb7185', 1.15)}
    ${flower(210, 610, '#fde047', 1)}`
  );

  // 7: Cartoon beach (2x3)
  const sky7 = skyRect('s7', '#0ea5e9', '#7dd3fc', '#bae6fd');
  const scene7 = wrapSvg(
    sky7.def,
    `${sky7.rect}
    ${sunDisc(790, 125, 58)}
    ${cloud(215, 115, 1.15)}
    <rect y="365" width="${CANVAS_W}" height="155" fill="#0284c7" />
    <path d="M0 445 Q 160 420 320 445 T 640 445 T 960 445 L 960 525 L 0 525 Z" fill="#38bdf8" />
    <path d="M0 505 Q 320 475 640 510 T 960 490 L 960 720 L 0 720 Z" fill="#fde68a" />
    <!-- Striped Umbrella -->
    <line x1="280" y1="340" x2="280" y2="560" stroke="#78350f" stroke-width="12" stroke-linecap="round" />
    <path d="M135 350 C175 235, 385 235, 425 350 Z" fill="#ef4444" stroke="#1e1b4b" stroke-width="6" />
    <path d="M210 350 C235 250, 325 250, 350 350 Z" fill="#ffffff" stroke="#1e1b4b" stroke-width="5" />
    <!-- Sandcastle -->
    <g transform="translate(650 535)">
      <rect x="-78" y="-32" width="156" height="84" rx="8" fill="#fbbf24" stroke="#92400e" stroke-width="5" />
      <rect x="-92" y="-66" width="44" height="118" rx="6" fill="#f59e0b" stroke="#92400e" stroke-width="5" />
      <rect x="48" y="-66" width="44" height="118" rx="6" fill="#f59e0b" stroke="#92400e" stroke-width="5" />
      <polygon points="-96,-66 -70,-112 -44,-66" fill="#ef4444" stroke="#1e1b4b" stroke-width="4" />
      <polygon points="44,-66 70,-112 96,-66" fill="#38bdf8" stroke="#1e1b4b" stroke-width="4" />
      <path d="M-20 52 L-20 6 A20 20 0 0 1 20 6 L20 52 Z" fill="#78350f" />
    </g>
    <!-- Beach Ball -->
    <circle cx="465" cy="595" r="38" fill="#ffffff" stroke="#1e1b4b" stroke-width="5" />
    <path d="M465 557 A38 38 0 0 1 503 595 L465 595 Z" fill="#ef4444" />
    <path d="M427 595 A38 38 0 0 1 465 557 L465 595 Z" fill="#38bdf8" />`
  );

  // 8: Small amusement park (2x3)
  const sky8 = skyRect('s8', '#818cf8', '#f472b6', '#fde68a');
  const scene8 = wrapSvg(
    sky8.def,
    `${sky8.rect}
    ${cloud(180, 110, 1.0)}
    <rect y="520" width="${CANVAS_W}" height="200" fill="#4ade80" />
    <!-- Ferris Wheel -->
    <g transform="translate(335 315)">
      <line x1="-88" y1="215" x2="0" y2="0" stroke="#e2e8f0" stroke-width="12" stroke-linecap="round" />
      <line x1="88" y1="215" x2="0" y2="0" stroke="#e2e8f0" stroke-width="12" stroke-linecap="round" />
      <circle cx="0" cy="0" r="158" fill="none" stroke="#fde047" stroke-width="14" />
      ${Array.from({ length: 8 }, (_, idx) => {
        const ang = (idx * Math.PI) / 4;
        const cx = Math.round(Math.cos(ang) * 158);
        const cy = Math.round(Math.sin(ang) * 158);
        const colors = ['#ef4444', '#38bdf8', '#a855f7', '#22c55e'];
        return `<line x1="0" y1="0" x2="${cx}" y2="${cy}" stroke="#f8fafc" stroke-width="5" />
                <rect x="${cx - 18}" y="${cy - 14}" width="36" height="28" rx="8" fill="${colors[idx % 4]}" stroke="#1e1b4b" stroke-width="4" />`;
      }).join('')}
      <circle cx="0" cy="0" r="24" fill="#ef4444" stroke="#1e1b4b" stroke-width="5" />
    </g>
    <!-- Circus Tent -->
    <g transform="translate(715 470)">
      <rect x="-120" y="-40" width="240" height="120" fill="#fef3c7" stroke="#1e1b4b" stroke-width="5" />
      <polygon points="-140,-40 0,-175 140,-40" fill="#ef4444" stroke="#1e1b4b" stroke-width="5" />
      <polygon points="-50,-40 0,-175 50,-40" fill="#ffffff" stroke="#1e1b4b" stroke-width="4" />
      <path d="M-32 80 L-32 10 A32 32 0 0 1 32 10 L32 80 Z" fill="#7c2d12" />
    </g>
    <circle cx="110" cy="240" r="28" fill="#38bdf8" stroke="#1e1b4b" stroke-width="4" />
    <circle cx="156" cy="205" r="28" fill="#fb7185" stroke="#1e1b4b" stroke-width="4" />`
  );

  // 9: Colorful garden (2x3)
  const sky9 = skyRect('s9', '#38bdf8', '#a5f3fc', '#fef08a');
  const scene9 = wrapSvg(
    sky9.def,
    `${sky9.rect}
    ${sunDisc(150, 115, 48)}
    ${cloud(670, 105, 1.15)}
    <path d="M0 390 Q 480 320 960 390 L 960 720 L 0 720 Z" fill="#4ade80" />
    <!-- White Picket Fence -->
    <g fill="#ffffff" stroke="#1e1b4b" stroke-width="3.5">
      <rect x="0" y="425" width="960" height="16" />
      ${Array.from({ length: 14 }, (_, i) => {
        const fx = 28 + i * 68;
        return `<path d="M${fx} 365 L${fx + 18} 342 L${fx + 36} 365 L${fx + 36} 470 L${fx} 470 Z" />`;
      }).join('')}
    </g>
    <rect y="468" width="960" height="252" fill="#22c55e" />
    <!-- Rich Flower Rows -->
    ${[120, 235, 355, 485, 610, 735, 850]
      .map((fx, i) => {
        const colors = ['#f472b6', '#fde047', '#a855f7', '#fb7185', '#38bdf8', '#fb923c', '#f43f5e'];
        return flower(fx, 535 + (i % 2) * 45, colors[i], 1.25);
      })
      .join('')}
    <!-- Watering Can -->
    <g transform="translate(475 565)">
      <rect x="-46" y="-22" width="92" height="72" rx="14" fill="#38bdf8" stroke="#1e1b4b" stroke-width="5" />
      <path d="M46 18 L92 -22 L102 -10 L56 36 Z" fill="#38bdf8" stroke="#1e1b4b" stroke-width="4" />
      <path d="M-46 -6 C-82 -6, -82 38, -46 38" fill="none" stroke="#0284c7" stroke-width="10" />
    </g>`
  );

  // 10: Cartoon village (2x3)
  const sky10 = skyRect('s10', '#0284c7', '#7dd3fc', '#fde68a');
  const scene10 = wrapSvg(
    sky10.def,
    `${sky10.rect}
    ${sunDisc(815, 105, 46)}
    ${cloud(260, 105, 1.1)}
    ${cloud(575, 130, 0.9)}
    <path d="M0 370 Q 250 280 510 365 T 960 330 L 960 720 L 0 720 Z" fill="#86efac" />
    <path d="M0 475 Q 320 420 640 475 T 960 455 L 960 720 L 0 720 Z" fill="#22c55e" />
    <path d="M0 595 Q 360 555 680 610 T 960 585 L 960 665 Q 680 685 360 635 T 0 650 Z" fill="#fde68a" stroke="#d97706" stroke-width="4" />
    ${cartoonTree(95, 445, 1.1)}
    ${cartoonTree(515, 415, 0.95)}
    ${cartoonTree(875, 445, 1.1)}
    ${house(245, 440, '#fef3c7', '#ef4444', 0.98)}
    ${house(490, 465, '#e0f2fe', '#0284c7', 0.85)}
    ${house(735, 440, '#fce7f3', '#db2777', 0.98)}
    ${flower(155, 620, '#f472b6', 0.95)}
    ${flower(620, 625, '#fb923c', 0.95)}`
  );

  return [
    scene1,
    scene2,
    scene3,
    scene4,
    scene5,
    scene6,
    scene7,
    scene8,
    scene9,
    scene10,
  ];
}
