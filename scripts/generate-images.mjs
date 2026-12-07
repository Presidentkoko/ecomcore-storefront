// Generates the illustrated product images in public/products.
// Run with: node scripts/generate-images.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const ink = "#1c1917";

const shapes = {
  bag: (c) => `
    <path d="M150 130 h100 l18 40 v170 a12 12 0 0 1 -12 12 h-112 a12 12 0 0 1 -12 -12 v-170 z" fill="${c}"/>
    <path d="M150 130 h100 l18 40 h-136 z" fill="#000" opacity=".15"/>
    <rect x="160" y="210" width="80" height="70" rx="6" fill="#fff" opacity=".92"/>
    <ellipse cx="200" cy="245" rx="16" ry="22" fill="${ink}" opacity=".85"/>
    <path d="M200 225 q-6 20 0 40" stroke="#fff" stroke-width="3" fill="none"/>`,
  mug: (c) => `
    <rect x="130" y="160" width="120" height="150" rx="18" fill="${c}"/>
    <path d="M250 195 h22 a30 30 0 0 1 0 60 h-22" stroke="${c}" stroke-width="18" fill="none"/>
    <rect x="130" y="160" width="120" height="18" rx="9" fill="#000" opacity=".15"/>
    <path d="M170 120 q10 -15 0 -30 M200 125 q10 -15 0 -30 M230 120 q10 -15 0 -30" stroke="${ink}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".35"/>`,
  glasses: (c) => `
    <path d="M100 160 h80 l-8 150 h-64 z" fill="#fff" opacity=".55" stroke="${ink}" stroke-opacity=".25" stroke-width="3"/>
    <path d="M112 220 h56 l-4 82 h-48 z" fill="${c}"/>
    <path d="M220 160 h80 l-8 150 h-64 z" fill="#fff" opacity=".55" stroke="${ink}" stroke-opacity=".25" stroke-width="3"/>
    <path d="M232 220 h56 l-4 82 h-48 z" fill="${c}"/>`,
  dripper: (c) => `
    <path d="M120 150 h160 l-50 110 h-60 z" fill="${c}"/>
    <rect x="110" y="140" width="180" height="16" rx="8" fill="${c}"/>
    <path d="M150 170 l25 70 M200 170 v75 M250 170 l-25 70" stroke="#fff" stroke-width="4" opacity=".45"/>
    <rect x="150" y="262" width="100" height="14" rx="7" fill="${ink}" opacity=".7"/>
    <path d="M160 285 h80 v40 a10 10 0 0 1 -10 10 h-60 a10 10 0 0 1 -10 -10 z" fill="#fff" opacity=".6"/>`,
  filters: (c) => `
    <g fill="${c}" stroke="#fff" stroke-width="3">
      <path d="M110 150 h140 l-45 160 h-50 z" transform="rotate(-8 180 230)"/>
      <path d="M140 150 h140 l-45 160 h-50 z" />
      <path d="M170 150 h140 l-45 160 h-50 z" transform="rotate(8 240 230)"/>
    </g>`,
  kettle: (c) => `
    <path d="M140 180 h120 l20 130 h-160 z" fill="${c}"/>
    <path d="M140 180 q60 -50 120 0" fill="${c}"/>
    <path d="M150 250 q-60 -10 -70 -80" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M262 200 q40 0 40 50 t-20 50" stroke="${ink}" stroke-width="12" fill="none" opacity=".8"/>
    <circle cx="200" cy="140" r="10" fill="${ink}" opacity=".8"/>`,
  grinder: (c) => `
    <rect x="160" y="170" width="80" height="150" rx="14" fill="${c}"/>
    <rect x="160" y="220" width="80" height="10" fill="#000" opacity=".15"/>
    <rect x="190" y="130" width="20" height="40" fill="${ink}" opacity=".8"/>
    <path d="M200 135 h80" stroke="${ink}" stroke-width="10" stroke-linecap="round" opacity=".8"/>
    <circle cx="282" cy="150" r="14" fill="${ink}"/>`,
  press: (c) => `
    <rect x="145" y="150" width="110" height="170" rx="10" fill="#fff" opacity=".55" stroke="${ink}" stroke-opacity=".25" stroke-width="3"/>
    <rect x="149" y="210" width="102" height="106" rx="6" fill="${c}"/>
    <rect x="135" y="140" width="130" height="16" rx="6" fill="${ink}" opacity=".8"/>
    <rect x="196" y="100" width="8" height="45" fill="${ink}" opacity=".8"/>
    <circle cx="200" cy="96" r="12" fill="${ink}"/>
    <path d="M255 180 h20 v100 h-20" stroke="${ink}" stroke-width="10" fill="none" opacity=".8"/>`,
};

const products = [
  ["nk-bean-001", "bag", "#8a5a2b", "#efe4d2"],
  ["nk-bean-002", "bag", "#9b3b2f", "#f1e2dc"],
  ["nk-bean-003", "bag", "#56704a", "#e5eadc"],
  ["nk-mug-001", "mug", "#2f5d7c", "#dfe7ea"],
  ["nk-mug-002", "glasses", "#6b3f22", "#ece6df"],
  ["nk-brew-001", "dripper", "#f7f4ee", "#d9e4dc"],
  ["nk-brew-002", "filters", "#cfb48a", "#f0eadc"],
  ["nk-brew-003", "kettle", "#9c968d", "#e3e3dd"],
  ["nk-grind-001", "grinder", "#3b3732", "#eee3d6"],
  ["nk-brew-004", "press", "#6e3418", "#e4e8e6"],
];

mkdirSync("public/products", { recursive: true });
for (const [file, shape, color, bg] of products) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="75%">
      <stop offset="0" stop-color="#fff" stop-opacity=".7"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".12"/>
    </filter>
  </defs>
  <rect width="400" height="400" fill="${bg}"/>
  <rect width="400" height="400" fill="url(#bg)"/>
  <ellipse cx="200" cy="345" rx="110" ry="10" fill="#000" opacity=".07"/>
  <g filter="url(#shadow)">${shapes[shape](color)}</g>
</svg>
`;
  writeFileSync(`public/products/${file}.svg`, svg);
}
console.log(`Wrote ${products.length} images`);
