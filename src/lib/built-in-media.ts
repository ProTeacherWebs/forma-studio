// Встроенная векторная графика (работает мгновенно, оффлайн и копируется в ZIP без внешних ссылок)

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export interface BuiltInMediaItem {
  id: string;
  label: { ru: string; uz: string };
  category: string;
  url: string;
}

export const BUILT_IN_MEDIA: BuiltInMediaItem[] = [
  {
    id: "news-tashkent-metro",
    label: { ru: "Архитектура Ташкента — редакция", uz: "Toshkent arxitekturasi — tahririyat" },
    category: "news",
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760" fill="none">
        <rect width="1200" height="760" fill="#EAE4D7"/>
        <rect x="64" y="64" width="1072" height="632" fill="#FBF9F5" stroke="#1F1D1A" stroke-width="2"/>
        <path d="M64 460H1136" stroke="#1F1D1A" stroke-width="1.5"/>
        <path d="M180 460V210C180 170 220 140 280 140C340 140 380 170 380 210V460" fill="#D4C9B4" stroke="#1F1D1A" stroke-width="2"/>
        <path d="M440 460V180C440 135 500 100 580 100C660 100 720 135 720 180V460" fill="#B91C1C" fill-opacity="0.14" stroke="#1F1D1A" stroke-width="2"/>
        <path d="M780 460V230C780 190 830 160 890 160C950 160 1000 190 1000 230V460" fill="#C7BBA6" stroke="#1F1D1A" stroke-width="2"/>
        <circle cx="580" cy="240" r="56" fill="#B91C1C"/>
        <rect x="110" y="510" width="380" height="18" fill="#1F1D1A"/>
        <rect x="110" y="548" width="260" height="12" fill="#6B655D"/>
        <rect x="110" y="576" width="320" height="12" fill="#6B655D"/>
        <rect x="780" y="510" width="280" height="110" fill="#1F1D1A"/>
        <text x="815" y="562" fill="#FBF9F5" font-family="Georgia, serif" font-size="28" letter-spacing="2">EDITION 04</text>
        <text x="815" y="596" fill="#D4C9B4" font-family="monospace" font-size="16">41.2995 N · 69.2401 E</text>
      </svg>
    `),
  },
  {
    id: "shop-audio-studio",
    label: { ru: "Наушники Qadam Pro — студийное фото", uz: "Qadam Pro quloqchinlari — studiya" },
    category: "shop",
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" fill="none">
        <rect width="1200" height="800" fill="#F3F4F6"/>
        <circle cx="600" cy="410" r="260" fill="#E5E7EB"/>
        <path d="M405 430V380C405 272 492 185 600 185C708 185 795 272 795 380V430" stroke="#111827" stroke-width="34" stroke-linecap="round"/>
        <rect x="355" y="395" width="96" height="190" rx="48" fill="#111827"/>
        <rect x="749" y="395" width="96" height="190" rx="48" fill="#111827"/>
        <rect x="378" y="425" width="26" height="130" rx="13" fill="#0F766E"/>
        <rect x="796" y="425" width="26" height="130" rx="13" fill="#0F766E"/>
        <rect x="88" y="76" width="210" height="36" rx="18" fill="#111827"/>
        <text x="116" y="100" fill="#FFFFFF" font-family="monospace" font-size="16">ANC · 48H BATTERY</text>
      </svg>
    `),
  },
  {
    id: "shop-laptop-air",
    label: { ru: "Ноутбук Ultrabook 14 — каталог", uz: "Ultrabook 14 noutbuki — katalog" },
    category: "shop",
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" fill="none">
        <rect width="1200" height="800" fill="#EEF2F3"/>
        <rect x="230" y="150" width="740" height="440" rx="22" fill="#111827"/>
        <rect x="254" y="174" width="692" height="392" rx="10" fill="#1F2937"/>
        <rect x="290" y="218" width="240" height="24" rx="4" fill="#0F766E"/>
        <rect x="290" y="264" width="420" height="16" rx="4" fill="#4B5563"/>
        <rect x="290" y="296" width="340" height="16" rx="4" fill="#374151"/>
        <rect x="290" y="360" width="180" height="140" rx="10" fill="#111827" stroke="#374151" stroke-width="2"/>
        <rect x="494" y="360" width="180" height="140" rx="10" fill="#111827" stroke="#374151" stroke-width="2"/>
        <rect x="698" y="360" width="180" height="140" rx="10" fill="#0F766E" fill-opacity="0.3" stroke="#0F766E" stroke-width="2"/>
        <path d="M150 594H1050L1012 636H188L150 594Z" fill="#CBD5E1"/>
        <rect x="520" y="594" width="160" height="12" rx="6" fill="#94A3B8"/>
      </svg>
    `),
  },
  {
    id: "shop-watch-titanium",
    label: { ru: "Смарт-часы Titanium — каталог", uz: "Titanium aqlli soat — katalog" },
    category: "shop",
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" fill="none">
        <rect width="1200" height="800" fill="#F4F4F5"/>
        <rect x="525" y="95" width="150" height="610" rx="34" fill="#27272A"/>
        <rect x="445" y="235" width="310" height="330" rx="68" fill="#18181B" stroke="#71717A" stroke-width="10"/>
        <rect x="475" y="265" width="250" height="270" rx="46" fill="#09090B"/>
        <circle cx="600" cy="400" r="88" stroke="#0F766E" stroke-width="14" stroke-dasharray="420 120"/>
        <text x="536" y="416" fill="#FAFAFA" font-family="monospace" font-size="44" font-weight="700">10:09</text>
      </svg>
    `),
  },
  {
    id: "business-swiss-grid",
    label: { ru: "Швейцарская модульная композиция", uz: "Shveytsariya modul kompozitsiyasi" },
    category: "business",
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" fill="none">
        <rect width="1200" height="800" fill="#121212"/>
        <path d="M0 200H1200M0 400H1200M0 600H1200M300 0V800M600 0V800M900 0V800" stroke="#262626" stroke-width="2"/>
        <rect x="300" y="200" width="300" height="200" fill="#EA580C"/>
        <circle cx="750" cy="500" r="145" fill="#F8F8F6"/>
        <rect x="120" y="460" width="140" height="220" fill="#F8F8F6"/>
        <rect x="930" y="90" width="180" height="180" stroke="#EA580C" stroke-width="8"/>
        <text x="90" y="140" fill="#F8F8F6" font-family="sans-serif" font-size="56" font-weight="800">VEKTOR / 26</text>
      </svg>
    `),
  },
  {
    id: "corporate-logistics-hub",
    label: { ru: "Логистический терминал B2B", uz: "B2B logistika terminali" },
    category: "corporate",
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" fill="none">
        <rect width="1200" height="800" fill="#0F172A"/>
        <path d="M80 620L320 420L560 490L840 250L1120 310" stroke="#38BDF8" stroke-width="5"/>
        <circle cx="320" cy="420" r="12" fill="#38BDF8"/>
        <circle cx="560" cy="490" r="12" fill="#38BDF8"/>
        <circle cx="840" cy="250" r="14" fill="#F8FAFC" stroke="#1D4ED8" stroke-width="6"/>
        <rect x="96" y="110" width="380" height="150" rx="12" fill="#1E293B" stroke="#334155" stroke-width="2"/>
        <text x="128" y="164" fill="#94A3B8" font-family="monospace" font-size="18">TRANSIT CORRIDOR</text>
        <text x="128" y="216" fill="#F8FAFC" font-family="sans-serif" font-size="38" font-weight="700">99.4% SLA</text>
        <rect x="740" y="540" width="360" height="148" rx="12" fill="#1E293B" stroke="#334155" stroke-width="2"/>
        <text x="772" y="594" fill="#94A3B8" font-family="monospace" font-size="18">ACTIVE ROUTES</text>
        <text x="772" y="646" fill="#38BDF8" font-family="monospace" font-size="38" font-weight="700">TAS ↔ EU / CN</text>
      </svg>
    `),
  },
];
