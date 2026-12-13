export const CANVAS_W = 960;
export const CANVAS_H = 720;

export function wrapSvg(defs, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS_W}" height="${CANVAS_H}" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}">
  <defs>${defs}</defs>
  ${body}
</svg>`;
}

export function skyRect(id, topColor, midColor, botColor) {
  return {
    def: `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${topColor}" />
      <stop offset="55%" stop-color="${midColor}" />
      <stop offset="100%" stop-color="${botColor}" />
    </linearGradient>`,
    rect: `<rect width="${CANVAS_W}" height="${CANVAS_H}" fill="url(#${id})" />`,
  };
}

export function cloud(x, y, scale = 1, opacity = 0.92) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" opacity="${opacity}">
    <ellipse cx="0" cy="0" rx="58" ry="24" fill="#ffffff" />
    <circle cx="-26" cy="-12" r="24" fill="#ffffff" />
    <circle cx="10" cy="-18" r="28" fill="#ffffff" />
    <circle cx="38" cy="-8" r="20" fill="#ffffff" />
  </g>`;
}

export function sunDisc(x, y, r = 56, rayColor = '#fde047') {
  return `<g>
    <circle cx="${x}" cy="${y}" r="${r * 1.45}" fill="${rayColor}" opacity="0.25" />
    <circle cx="${x}" cy="${y}" r="${r * 1.2}" fill="${rayColor}" opacity="0.4" />
    <circle cx="${x}" cy="${y}" r="${r}" fill="#fde047" stroke="#f59e0b" stroke-width="4" />
    <circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.22}" fill="#fef9c3" opacity="0.8" />
  </g>`;
}

export function sparkle(x, y, r = 14, color = '#fde047') {
  return `<path d="M${x} ${y - r} Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y} Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r} Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y} Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r} Z" fill="${color}" />`;
}

export function cartoonTree(x, y, scale = 1, leafDark = '#15803d', leafLight = '#22c55e') {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M-14 0 L14 0 L18 78 L-18 78 Z" fill="#92400e" stroke="#451a03" stroke-width="4" stroke-linejoin="round" />
    <circle cx="0" cy="-28" r="56" fill="${leafDark}" stroke="#052e16" stroke-width="4" />
    <circle cx="-32" cy="-12" r="38" fill="${leafLight}" stroke="#052e16" stroke-width="4" />
    <circle cx="32" cy="-12" r="38" fill="${leafLight}" stroke="#052e16" stroke-width="4" />
    <circle cx="-12" cy="-42" r="14" fill="#86efac" opacity="0.45" />
  </g>`;
}

export function pineTree(x, y, scale = 1, color = '#166534', snow = false) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <rect x="-10" y="34" width="20" height="42" rx="4" fill="#78350f" stroke="#1e1b4b" stroke-width="3.5" />
    <polygon points="0,-78 -56,2 56,2" fill="${color}" stroke="#0f172a" stroke-width="4" stroke-linejoin="round" />
    <polygon points="0,-46 -64,38 64,38" fill="${color}" stroke="#0f172a" stroke-width="4" stroke-linejoin="round" />
    ${
      snow
        ? `<polygon points="0,-78 -24,-44 0,-50 24,-44" fill="#f8fafc" />
           <polygon points="-28,-6 0,-18 28,-6 18,4 -18,4" fill="#f8fafc" />`
        : ''
    }
  </g>`;
}

export function flower(x, y, petal = '#f472b6', scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M0 4 Q4 24 0 42" stroke="#15803d" stroke-width="5" fill="none" stroke-linecap="round" />
    <circle cx="0" cy="-12" r="9" fill="${petal}" stroke="#1e1b4b" stroke-width="2.5" />
    <circle cx="12" cy="-2" r="9" fill="${petal}" stroke="#1e1b4b" stroke-width="2.5" />
    <circle cx="7" cy="11" r="9" fill="${petal}" stroke="#1e1b4b" stroke-width="2.5" />
    <circle cx="-7" cy="11" r="9" fill="${petal}" stroke="#1e1b4b" stroke-width="2.5" />
    <circle cx="-12" cy="-2" r="9" fill="${petal}" stroke="#1e1b4b" stroke-width="2.5" />
    <circle cx="0" cy="0" r="8" fill="#fde047" stroke="#1e1b4b" stroke-width="2.5" />
  </g>`;
}

export function house(x, y, wall = '#fef3c7', roof = '#ef4444', scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <rect x="62" y="-58" width="24" height="44" fill="#9a3412" stroke="#1e1b4b" stroke-width="4" />
    <rect x="-78" y="0" width="156" height="106" rx="10" fill="${wall}" stroke="#1e1b4b" stroke-width="4.5" />
    <polygon points="-96,6 0,-74 96,6" fill="${roof}" stroke="#1e1b4b" stroke-width="4.5" stroke-linejoin="round" />
    <rect x="-18" y="40" width="36" height="66" rx="16" fill="#92400e" stroke="#1e1b4b" stroke-width="4" />
    <circle cx="10" cy="74" r="4" fill="#fde047" />
    <rect x="-60" y="26" width="30" height="30" rx="6" fill="#7dd3fc" stroke="#1e1b4b" stroke-width="3.5" />
    <rect x="30" y="26" width="30" height="30" rx="6" fill="#7dd3fc" stroke="#1e1b4b" stroke-width="3.5" />
  </g>`;
}

export function crystalCluster(x, y, scale = 1, c1 = '#e879f9', c2 = '#38bdf8') {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <polygon points="-38,0 -20,-86 4,-54 8,0" fill="${c1}" stroke="#1e1b4b" stroke-width="3.5" stroke-linejoin="round" />
    <polygon points="-8,0 14,-118 40,-76 34,0" fill="${c2}" stroke="#1e1b4b" stroke-width="3.5" stroke-linejoin="round" />
    <polygon points="22,0 48,-72 64,-34 52,0" fill="#c084fc" stroke="#1e1b4b" stroke-width="3.5" stroke-linejoin="round" />
    <line x1="12" y1="-100" x2="8" y2="-22" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.65" />
  </g>`;
}

export function starDots(seed = 1, count = 35, color = '#ffffff') {
  const dots = [];
  for (let i = 0; i < count; i += 1) {
    const x = ((i * 193 + seed * 71) % 920) + 20;
    const y = ((i * 137 + seed * 43) % 440) + 18;
    const r = 1.6 + (i % 4) * 0.9;
    dots.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${0.45 + (i % 5) * 0.11}" />`);
  }
  return dots.join('\n');
}
