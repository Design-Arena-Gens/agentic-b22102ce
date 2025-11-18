function escapeXml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

export function buildThumbnailSvg(title: string): string {
  const safe = escapeXml(title).slice(0, 120);
  const id = Math.abs([...title].reduce((a, c) => a + c.charCodeAt(0), 0));
  const hue = id % 360;
  const hue2 = (hue + 60) % 360;
  const gradientA = `hsl(${hue},70%,45%)`;
  const gradientB = `hsl(${hue2},70%,45%)`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${gradientA}"/>
      <stop offset="100%" stop-color="${gradientB}"/>
    </linearGradient>
    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#0009"/>
    </filter>
  </defs>
  <rect width="1280" height="720" fill="url(#g)"/>
  <g>
    <circle cx="200" cy="120" r="70" fill="#ffffff18"/>
    <circle cx="1150" cy="650" r="60" fill="#00000018"/>
    <rect x="-40" y="560" width="400" height="400" rx="40" fill="#ffffff10" transform="rotate(-15 0 0)" />
  </g>
  <g filter="url(#shadow)">
    <rect x="80" y="120" width="1120" height="480" rx="24" fill="#0b1020cc" stroke="#ffffff22" stroke-width="2"/>
    <text x="120" y="220" font-family="Inter,Segoe UI,Roboto,Ubuntu,Arial" font-size="72" font-weight="800" fill="#ffffff">
      <tspan>${safe}</tspan>
    </text>
    <text x="120" y="280" font-family="Inter,Segoe UI,Roboto,Ubuntu,Arial" font-size="36" font-weight="600" fill="#c5cffc">
      <tspan>One-Click AI YouTube Automation</tspan>
    </text>
  </g>
  <g>
    <rect x="980" y="40" width="260" height="80" rx="14" fill="#ffffff20" stroke="#ffffff40"/>
    <text x="1010" y="95" font-family="Inter,Segoe UI,Roboto,Ubuntu,Arial" font-size="32" font-weight="700" fill="#ffffff">SUBSCRIBE</text>
  </g>
</svg>`;
}
