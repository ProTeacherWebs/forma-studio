import { BUILT_IN_MEDIA } from "@/lib/built-in-media";
import { createDefaultDesign } from "@/lib/style-engine";
import type {
  BlockInstance,
  BlockType,
  SitePalette,
  SiteProject,
  TemplateNiche,
} from "@/types/studio";

function mediaUrl(id: string): string {
  return BUILT_IN_MEDIA.find((m) => m.id === id)?.url ?? BUILT_IN_MEDIA[0].url;
}

export interface TemplateCatalogMeta {
  id: TemplateNiche;
  name: { ru: string; uz: string };
  niche: { ru: string; uz: string };
  description: { ru: string; uz: string };
  swatches: [string, string, string];
  fontNote: string;
}

export const TEMPLATE_META: TemplateCatalogMeta[] = [
  {
    id: "news",
    name: { ru: "Тошкент Хроника", uz: "Toshkent Xronika" },
    niche: { ru: "Новостной портал", uz: "Yangiliklar portali" },
    description: {
      ru: "Газетная модульная сетка с Open UI навигацией, Hero-пилюлями, вкладками форматов, FAQ и Dia-подвалом.",
      uz: "Open UI navigatsiya, Hero-pillyulalar, format tablari, FAQ va Dia podvaliga ega gazeta tarmog'i.",
    },
    swatches: ["#FBF9F5", "#141413", "#B91C1C"],
    fontNote: "Newsreader + Open UI",
  },
  {
    id: "shop",
    name: { ru: "Qadam Tech", uz: "Qadam Tech" },
    niche: { ru: "Интернет-магазин (UZS)", uz: "Onlayn do'kon (UZS)" },
    description: {
      ru: "E-commerce витрина UZS с Avara-карточками, слайдером сравнения Dub, колодой карточек и FAQ.",
      uz: "Avara kartalari, Dub taqqoslash slayderi, karta kolodasi va FAQ bilan UZS vitrinasi.",
    },
    swatches: ["#FFFFFF", "#111827", "#0F766E"],
    fontNote: "Manrope + Open UI",
  },
  {
    id: "business",
    name: { ru: "Vektor Studio", uz: "Vektor Studio" },
    niche: { ru: "Бизнес-лендинг", uz: "Biznes-lending" },
    description: {
      ru: "Швейцарская типографика с Multigraph-вкладками, сравнением подходов, тарифами, Stripe-отзывами и 3D-CTA.",
      uz: "Multigraph tablar, taqqoslash, tariflar, Stripe sharhlari va 3D-CTA bilan Shveytsariya dizayni.",
    },
    swatches: ["#F8F8F6", "#0A0A0A", "#EA580C"],
    fontNote: "Manrope Bold + Open UI",
  },
  {
    id: "corporate",
    name: { ru: "Atlas Logistics", uz: "Atlas Logistics" },
    niche: { ru: "Корпоративный B2B", uz: "Korporativ B2B" },
    description: {
      ru: "B2B-сайт услуг с Cursor-метриками, вкладками маршрутов, лентой новостей, FAQ и Dia-подвалом.",
      uz: "Cursor ko'rsatkichlari, yo'nalish tablari, yangiliklar lentasi, FAQ va Dia podvali.",
    },
    swatches: ["#F4F6F9", "#0F172A", "#1D4ED8"],
    fontNote: "Manrope + IBM Plex Mono",
  },
];

export type BlockCatalogGroup =
  | "all"
  | "navigation"
  | "content"
  | "commerce"
  | "closing";

export interface BlockCatalogItem {
  type: Exclude<BlockType, "chrome">;
  group: Exclude<BlockCatalogGroup, "all">;
  source: "21st.dev" | "open-ui" | "namethatui";
  openUiRef: string;
  name: { ru: string; uz: string };
  description: { ru: string; uz: string };
}

export const BLOCK_CATALOG: BlockCatalogItem[] = [
  {
    type: "spotlight-hero",
    group: "navigation",
    source: "21st.dev",
    openUiRef: "21st.dev · Spotlight Hero",
    name: { ru: "Spotlight Hero (SaaS)", uz: "Spotlight Hero (SaaS)" },
    description: {
      ru: "Радиальный прожектор за курсором, сетка и форма заявки",
      uz: "Kursor ortidan nur, tarmoq va ariza shakli",
    },
  },
  {
    type: "bento",
    group: "content",
    source: "21st.dev",
    openUiRef: "21st.dev · Bento Grid",
    name: { ru: "Bento-сетка (Spotlight)", uz: "Bento tarmoq (Spotlight)" },
    description: {
      ru: "Асимметричная Bento-сетка с подсветкой карточек",
      uz: "Yorug'lik effektli assimetrik Bento tarmog'i",
    },
  },
  {
    type: "marquee",
    group: "commerce",
    source: "21st.dev",
    openUiRef: "21st.dev · Marquee",
    name: { ru: "Бегущая лента (Marquee)", uz: "Yuguruvchi lenta (Marquee)" },
    description: {
      ru: "Бесконечный поток логотипов/партнёров с паузой на hover",
      uz: "Hoverda to'xtovchi cheksiz hamkorlar lentasi",
    },
  },
  {
    type: "steps",
    group: "content",
    source: "21st.dev",
    openUiRef: "21st.dev · Feature Steps",
    name: { ru: "Шаги работы (Feature Steps)", uz: "Ish bosqichlari (Steps)" },
    description: {
      ru: "Интерактивный список этапов с живой карточкой-превью",
      uz: "Jonli karta-prevyuli interaktiv bosqichlar",
    },
  },
  {
    type: "navbar",
    group: "navigation",
    source: "open-ui",
    openUiRef: "open-ui · 051/023",
    name: { ru: "Шапка (Pill Navbar)", uz: "Yuqori menyu (Pill)" },
    description: {
      ru: "Aave pill-переключатель навигации и CTA-кнопка",
      uz: "Aave pill navigatsiya va CTA tugmasi",
    },
  },
  {
    type: "hero",
    group: "navigation",
    source: "open-ui",
    openUiRef: "open-ui · 093/078",
    name: { ru: "Обложка (Pill Tap Hero)", uz: "Muqova (Pill Tap Hero)" },
    description: {
      ru: "Graphical пилюли в заголовке + телеметрия Mintlify",
      uz: "Graphical bosiladigan pillyulalar + Mintlify telemetriyasi",
    },
  },
  {
    type: "features",
    group: "content",
    source: "open-ui",
    openUiRef: "open-ui · 045",
    name: { ru: "Колода карточек (Stack)", uz: "Karta kolodasi (Stack)" },
    description: {
      ru: "Interface Craft: перелистываемая колода или сетка",
      uz: "Interface Craft: varaqlanadigan koloda yoki tarmoq",
    },
  },
  {
    type: "tabs",
    group: "content",
    source: "open-ui",
    openUiRef: "open-ui · 067/051",
    name: { ru: "Мульти-вкладки (Tabs)", uz: "Multi-tablar (Tabs)" },
    description: {
      ru: "Ferrari Luce + Aave сегментный переключатель с HUD",
      uz: "Ferrari Luce + Aave segmentli almashgich va HUD",
    },
  },
  {
    type: "compare",
    group: "content",
    source: "open-ui",
    openUiRef: "open-ui · 018",
    name: { ru: "Сравнение (Slide Compare)", uz: "Taqqoslash (Compare)" },
    description: {
      ru: "Dub: интерактивный ползунок сравнения До / После",
      uz: "Dub: Oldin / Keyin interaktiv taqqoslash slayderi",
    },
  },
  {
    type: "feed",
    group: "commerce",
    source: "open-ui",
    openUiRef: "open-ui · 069",
    name: { ru: "Лента и витрина (Sheet)", uz: "Lenta va vitrina (Sheet)" },
    description: {
      ru: "Avara: фильтры категорий и быстрый просмотр карточки",
      uz: "Avara: toifa filtrlari va tezkor ko'rish oynasi",
    },
  },
  {
    type: "stats",
    group: "content",
    source: "open-ui",
    openUiRef: "open-ui · 035",
    name: { ru: "Метрики (Timeline Stats)", uz: "Ko'rsatkichlar (Stats)" },
    description: {
      ru: "Cursor Timeline: интерактивная шкала цифр и этапов",
      uz: "Cursor Timeline: raqamlar va bosqichlar shkalasi",
    },
  },
  {
    type: "pricing",
    group: "commerce",
    source: "open-ui",
    openUiRef: "open-ui · 051",
    name: { ru: "Тарифы (Billing Pill)", uz: "Tariflar (Billing Pill)" },
    description: {
      ru: "Aave: переключатель Месяц / Год (−20%) и планы UZS",
      uz: "Aave: Oy / Yil (−20%) almashgichi va UZS rejalari",
    },
  },
  {
    type: "testimonials",
    group: "content",
    source: "open-ui",
    openUiRef: "open-ui · 053",
    name: { ru: "Отзывы (3D Tilt Deck)", uz: "Sharhlar (3D Tilt)" },
    description: {
      ru: "Stripe Sessions: карточки с 3D-наклоном и стрелками",
      uz: "Stripe Sessions: 3D-og'ishli kartalar va o'qlar",
    },
  },
  {
    type: "faq",
    group: "closing",
    source: "open-ui",
    openUiRef: "open-ui · 004",
    name: { ru: "Вопросы (Accordion FAQ)", uz: "Savollar (Accordion)" },
    description: {
      ru: "Skiper UI: плавный аккордеон с поворотом иконки",
      uz: "Skiper UI: silliq ochiladigan akkordeon",
    },
  },
  {
    type: "cta",
    group: "closing",
    source: "open-ui",
    openUiRef: "open-ui · 087",
    name: { ru: "CTA (3D Card Reveal)", uz: "CTA (3D Card Reveal)" },
    description: {
      ru: "X Money: 3D-карточка с оффером при наведении",
      uz: "X Money: ustiga borganda ochiluvchi 3D karta",
    },
  },
  {
    type: "footer",
    group: "closing",
    source: "open-ui",
    openUiRef: "open-ui · 081",
    name: { ru: "Подвал (Dia Mesh Footer)", uz: "Podval (Dia Mesh)" },
    description: {
      ru: "Dia: типографический подвал с цветным mesh-градиентом",
      uz: "Dia: rangli mesh-gradiyentli tipografik podval",
    },
  },
  {
    type: "command-palette",
    group: "content",
    source: "namethatui",
    openUiRef: "namethatui · Command Palette",
    name: { ru: "Командная палитра (⌘K)", uz: "Buyruqlar palitrasi (⌘K)" },
    description: {
      ru: "Быстрый поиск действий по группам с горячими клавишами",
      uz: "Guruhlar va klaviatura yorliqlari bilan tezkor qidiruv",
    },
  },
  {
    type: "carousel",
    group: "content",
    source: "namethatui",
    openUiRef: "namethatui · Carousel & Dots",
    name: { ru: "Карусель слайдов (Dots)", uz: "Slaydlar karuseli (Dots)" },
    description: {
      ru: "Управляемая карусель с фото, стрелками и точками-индикаторами",
      uz: "Rasm, strelkalar va nuqtali boshqariladigan karusel",
    },
  },
  {
    type: "dock",
    group: "navigation",
    source: "namethatui",
    openUiRef: "namethatui · Dock + Popover",
    name: { ru: "Плавающий Dock + Popover", uz: "Suzuvchi Dock + Popover" },
    description: {
      ru: "Панель иконок в стиле macOS с бейджами и всплывающим Popover",
      uz: "Nishoncha va Popover oynali macOS uslubidagi panel",
    },
  },
  {
    type: "breadcrumb",
    group: "navigation",
    source: "namethatui",
    openUiRef: "namethatui · Breadcrumb",
    name: { ru: "Хлебные крошки (...)", uz: "Yo'l ko'rsatkich (...)" },
    description: {
      ru: "Навигационная цепочка со сворачиванием средних шагов в «...»",
      uz: "O'rta bosqichlarni «...» ga yig'uvchi navigatsiya zanjiri",
    },
  },
  {
    type: "liquid-glass",
    group: "closing",
    source: "namethatui",
    openUiRef: "namethatui · Liquid Glass",
    name: { ru: "Liquid Glass карточка", uz: "Liquid Glass karta" },
    description: {
      ru: "Адаптивная полупрозрачная стеклянная карточка с бликом",
      uz: "Yaltiroq qirrali moslashuvchan shisha karta",
    },
  },
];

export function createTemplateProject(niche: TemplateNiche): SiteProject {
  if (niche === "news") return createNewsTemplate();
  if (niche === "shop") return createShopTemplate();
  if (niche === "business") return createBusinessTemplate();
  return createCorporateTemplate();
}

function createNewsTemplate(): SiteProject {
  const palette: SitePalette = {
    bg: "#FBF9F5",
    surface: "#FFFFFF",
    surfaceAlt: "#F2EDE3",
    text: "#141413",
    muted: "#57534E",
    accent: "#B91C1C",
    accentText: "#FFFFFF",
    border: "#D6CFC2",
    headingFont: "serif",
    bodyFont: "sans",
  };

  return {
    id: "proj-news",
    templateId: "news",
    cmsKind: "article",
    name: { ru: "Тошкент Хроника", uz: "Toshkent Xronika" },
    tagline: {
      ru: "Независимое городское и деловое издание Узбекистана",
      uz: "O'zbekistonning mustaqil shahar va biznes nashri",
    },
    palette,
    categories: [
      { id: "cat-city", slug: "city", name: { ru: "Город", uz: "Shahar" }, color: "#B91C1C" },
      { id: "cat-econ", slug: "economy", name: { ru: "Экономика", uz: "Iqtisodiyot" }, color: "#1D4ED8" },
      { id: "cat-tech", slug: "tech", name: { ru: "Технологии", uz: "Texnologiya" }, color: "#0F766E" },
    ],
    items: [
      {
        id: "art-1",
        slug: "novaya-liniya-metro-tashkenta",
        kind: "article",
        categoryId: "cat-city",
        title: {
          ru: "Как обновлённый транспортный узел меняет ритм центра Ташкента",
          uz: "Yangilangan transport tuguni Toshkent markazi ritmini qanday o'zgartirmoqda",
        },
        excerpt: {
          ru: "Репортаж о новых пересадочных станциях, пешеходных коридорах и сокращении времени в пути на 25 минут.",
          uz: "Yangi o'tish stansiyalari, piyodalar yo'laklari va yo'l vaqtini 25 daqiqaga qisqartirish haqida reportaj.",
        },
        body: {
          ru: "В 2026 году транспортная карта столицы получила три новых пересадочных контура. По данным городских аналитиков, пассажиропоток в часы пик распределился равномернее, а время доезда из Сергели до делового центра сократилось почти на треть.",
          uz: "2026-yilda poytaxt transport xaritasida uchta yangi o'tish konturi ishga tushdi. Shahar tahlilchilari ma'lumotiga ko'ra, tig'iz soatlarda yo'lovchilar oqimi muvozanatlashdi.",
        },
        imageUrl: mediaUrl("news-tashkent-metro"),
        badge: { ru: "Главный репортаж", uz: "Asosiy reportaj" },
        published: true,
        publishedAt: "2026-12-18",
      },
      {
        id: "art-2",
        slug: "eksport-it-uslug-uzbekistan",
        kind: "article",
        categoryId: "cat-tech",
        title: {
          ru: "Экспорт IT-услуг из Узбекистана вырос на 42% за год",
          uz: "O'zbekistondan IT-xizmatlar eksporti bir yilda 42 foizga oshdi",
        },
        excerpt: {
          ru: "Резиденты технопарков открывают офисы в Центральной Европе и расширяют продуктовые команды.",
          uz: "Texnopark rezidentlari Markaziy Yevropada ofislar ochib, mahsulot jamoalarini kengaytirmoqda.",
        },
        body: {
          ru: "Более 600 локальных студий и SaaS-стартапов работают с международными заказчиками. Основной рост пришёлся на финтех, промышленную автоматизацию и AI-инструменты.",
          uz: "600 dan ortiq mahalliy studiya va SaaS-startaplar xalqaro buyurtmachilar bilan ishlamoqda. Asosiy o'sish fintex va sun'iy intellekt yo'nalishlariga to'g'ri keldi.",
        },
        imageUrl: mediaUrl("business-swiss-grid"),
        badge: { ru: "Аналитика", uz: "Tahlil" },
        published: true,
        publishedAt: "2026-12-16",
      },
      {
        id: "art-3",
        slug: "investicii-v-zelenuyu-energetiku",
        kind: "article",
        categoryId: "cat-econ",
        title: {
          ru: "Солнечные электростанции в Навои вышли на проектную мощность",
          uz: "Navoiydagi quyosh elektr stansiyalari loyiha quvvatiga chiqdi",
        },
        excerpt: {
          ru: "Новые мощности покрывают до 18% промышленного потребления региона в дневные часы.",
          uz: "Yangi quvvatlar kunduzgi soatlarda hudud sanoat iste'molining 18 foizini qoplaydi.",
        },
        body: {
          ru: "Ввод накопителей энергии позволил стабилизировать вечерние пики нагрузки и снизить себестоимость генерации для промышленных предприятий области.",
          uz: "Energiya saqlash tizimlarining ishga tushirilishi kechki yuklama cho'qqilarini barqarorlashtirish imkonini berdi.",
        },
        imageUrl: mediaUrl("corporate-logistics-hub"),
        badge: { ru: "Экономика", uz: "Iqtisodiyot" },
        published: true,
        publishedAt: "2026-12-14",
      },
    ],
    pages: [
      {
        id: "page-home",
        slug: "index",
        title: { ru: "Главная", uz: "Bosh sahifa" },
        isHome: true,
        blocks: [
          {
            id: "blk-news-nav",
            type: "navbar",
            label: { ru: "Навигация (Open UI)", uz: "Navigatsiya (Open UI)" },
            content: {
              openUiRef: "open-ui · 051/023",
              title: { ru: "Тошкент Хроника", uz: "Toshkent Xronika" },
              navLinks: [
                { label: { ru: "Выпуск", uz: "Son" }, href: "#hero" },
                { label: { ru: "Лента", uz: "Lenta" }, href: "#feed" },
                { label: { ru: "Форматы", uz: "Formatlar" }, href: "#tabs" },
                { label: { ru: "FAQ", uz: "FAQ" }, href: "#faq" },
              ],
              primaryCta: { ru: "Дайджест", uz: "Dayjest" },
            },
            design: createDefaultDesign({
              paddingTop: 16,
              paddingBottom: 16,
              paddingX: 28,
              borderWidth: 1,
              borderColor: "#D6CFC2",
              headingFont: "serif",
              headingSize: 22,
              buttonRadius: 999,
            }),
          },
          {
            id: "blk-news-hero",
            type: "hero",
            label: { ru: "Hero · Pill Tap", uz: "Hero · Pill Tap" },
            content: {
              openUiRef: "open-ui · 093/078",
              eyebrow: { ru: "ВЫПУСК № 48 · ТАШКЕНТ", uz: "48-SON · TOSHKENT" },
              title: {
                ru: "Главные события города, экономики и технологий",
                uz: "Shahar, iqtisodiyot va texnologiyalarning asosiy voqealari",
              },
              heroPills: [
                { ru: "без шума", uz: "shovqinsiz" },
                { ru: "с фактами", uz: "faktlar bilan" },
                { ru: "на RU и UZ", uz: "RU va UZ tilida" },
              ],
              subtitle: {
                ru: "Ежедневные репортажи, разборы реформ и интервью с архитекторами и предпринимателями Узбекистана.",
                uz: "Kundalik reportajlar, islohotlar tahlili hamda O'zbekiston me'morlari va tadbirkorlari bilan suhbatlar.",
              },
              primaryCta: { ru: "Читать выпуск", uz: "Sonni o'qish" },
              primaryCtaHref: "#feed",
              secondaryCta: { ru: "Подписаться", uz: "Obuna bo'lish" },
              secondaryCtaHref: "#cta",
              imageUrl: mediaUrl("news-tashkent-metro"),
              imageAlt: { ru: "Архитектурный выпуск", uz: "Arxitektura soni" },
            },
            design: createDefaultDesign({
              paddingTop: 56,
              paddingBottom: 56,
              headingFont: "serif",
              headingSize: 48,
              headingWeight: 700,
              blockRadius: 0,
              cardRadius: 2,
              buttonRadius: 2,
              borderWidth: 1,
              borderColor: "#D6CFC2",
              layoutMode: "text-left",
            }),
          },
          {
            id: "blk-news-feed",
            type: "feed",
            label: { ru: "Лента статей (Avara)", uz: "Maqolalar lentasi (Avara)" },
            content: {
              openUiRef: "open-ui · 069",
              eyebrow: { ru: "СВЕЖИЕ МАТЕРИАЛЫ", uz: "SO'NGGI MATERIALLAR" },
              title: { ru: "Редакционная лента", uz: "Tahririyat lentasi" },
              subtitle: {
                ru: "Фильтруйте материалы по рубрикам и открывайте быстрый просмотр карточки.",
                uz: "Materiallarni ruknlar bo'yicha saralang va tezkor ko'rish oynasini oching.",
              },
              feedCategoryFilter: "all",
              feedLimit: 6,
            },
            design: createDefaultDesign({
              columns: 3,
              gap: 24,
              cardRadius: 4,
              buttonRadius: 999,
              headingFont: "serif",
              headingSize: 34,
            }),
          },
          {
            id: "blk-news-tabs",
            type: "tabs",
            label: { ru: "Форматы (Multigraph)", uz: "Formatlar (Multigraph)" },
            content: {
              openUiRef: "open-ui · 067/051",
              eyebrow: { ru: "ФОРМАТЫ ИЗДАНИЯ", uz: "NASHR FORMATLARI" },
              title: { ru: "Как устроена редакция", uz: "Tahririyat qanday ishlaydi" },
              tabs: [
                {
                  id: "tb-rep",
                  label: { ru: "Репортажи", uz: "Reportajlar" },
                  badge: { ru: "ВЫХОД 3 РАЗА В НЕДЕЛЮ", uz: "HAFTADA 3 MARTA" },
                  heading: { ru: "Истории с мест без переписывания пресс-релизов", uz: "Press-relizsiz joylardan jonli hikoyalar" },
                  body: { ru: "Журналисты выезжают в районы Ташкента, Самарканда и Навои, общаются с жителями и проверяют цифры по открытым реестрам.", uz: "Jurnalistlar Toshkent, Samarqand va Navoiy hududlariga borib, raqamlarni ochiq manbalardan tekshiradi." },
                  metricValue: { ru: "148", uz: "148" },
                  metricLabel: { ru: "выпусков за год", uz: "yillik sonlar" },
                },
                {
                  id: "tb-data",
                  label: { ru: "Разборы данных", uz: "Ma'lumot tahlili" },
                  badge: { ru: "АНАЛИТИКА", uz: "TAHLIL" },
                  heading: { ru: "Экономика и городская среда в таблицах и графиках", uz: "Iqtisodiyot va shahar muhiti jadvallarda" },
                  body: { ru: "Переводим сухие статистические отчёты в понятные выводы для предпринимателей и городских команд.", uz: "Statistik hisobotlarni tadbirkorlar uchun tushunarli xulosalarga aylantiramiz." },
                  metricValue: { ru: "18.4K", uz: "18.4K" },
                  metricLabel: { ru: "читателей дайджеста", uz: "dayjest o'quvchilari" },
                },
              ],
            },
            design: createDefaultDesign({
              sectionTheme: "muted",
              headingFont: "serif",
              cardRadius: 8,
              buttonRadius: 999,
            }),
          },
          {
            id: "blk-news-faq",
            type: "faq",
            label: { ru: "Вопросы (Accordion)", uz: "Savollar (Accordion)" },
            content: {
              openUiRef: "open-ui · 004",
              eyebrow: { ru: "ВОПРОСЫ ЧИТАТЕЛЕЙ", uz: "O'QUVCHILAR SAVOLLARI" },
              title: { ru: "Частые вопросы о подписке", uz: "Obuna bo'yicha savollar" },
              faqs: [
                {
                  id: "fq1",
                  question: { ru: "Как часто выходит утренний дайджест?", uz: "Ertalabki dayjest qanchalik tez-tez chiqadi?" },
                  answer: { ru: "Пять главных материалов недели отправляются каждую пятницу в 09:00 по Ташкенту.", uz: "Haftaning beshta muhim materiali har juma soat 09:00 da yuboriladi." },
                },
                {
                  id: "fq2",
                  question: { ru: "Есть ли полная версия на узбекском языке?", uz: "O'zbek tilidagi to'liq versiyasi bormi?" },
                  answer: { ru: "Да, все ключевые репортажи и аналитика выходят параллельно на русском и узбекском (латиница).", uz: "Ha, barcha asosiy reportajlar rus va o'zbek (lotin) tillarida parallel chiqadi." },
                },
              ],
            },
            design: createDefaultDesign({ headingFont: "serif", cardRadius: 6 }),
          },
          {
            id: "blk-news-cta",
            type: "cta",
            label: { ru: "Подписка (3D Reveal)", uz: "Obuna (3D Reveal)" },
            content: {
              openUiRef: "open-ui · 087",
              eyebrow: { ru: "УТРЕННИЙ ДАЙДЖЕСТ", uz: "ERTALABKI DAYJEST" },
              title: {
                ru: "Пять главных материалов недели — в одном письме",
                uz: "Haftaning beshta muhim materiali — bitta xatda",
              },
              subtitle: {
                ru: "Более 18 400 читателей в Ташкенте, Самарканде и Бухаре уже получают подборку.",
                uz: "Toshkent, Samarqand va Buxorodagi 18 400 dan ortiq o'quvchi allaqachon obuna bo'lgan.",
              },
              primaryCta: { ru: "Оформить подписку", uz: "Obuna bo'lish" },
              primaryCtaHref: "#footer",
            },
            design: createDefaultDesign({
              sectionTheme: "dark",
              alignX: "center",
              headingFont: "serif",
              headingSize: 36,
              buttonRadius: 4,
              paddingTop: 56,
              paddingBottom: 56,
            }),
          },
          {
            id: "blk-news-footer",
            type: "footer",
            label: { ru: "Подвал (Dia Mesh)", uz: "Podval (Dia Mesh)" },
            content: {
              openUiRef: "open-ui · 081",
              footerCopyright: {
                ru: "© 2026 Тошкент Хроника. Все права защищены.",
                uz: "© 2026 Toshkent Xronika. Barcha huquqlar himoyalangan.",
              },
              footerNote: {
                ru: "Ташкент, ул. Тараса Шевченко, 24 · desk@toshkentxronika.uz",
                uz: "Toshkent, Taras Shevchenko ko'chasi, 24 · desk@toshkentxronika.uz",
              },
              footerLinks: [
                { label: { ru: "Главная", uz: "Bosh sahifa" }, href: "index.html" },
                { label: { ru: "О редакции", uz: "Tahririyat haqida" }, href: "about.html" },
              ],
            },
            design: createDefaultDesign({
              sectionTheme: "muted",
              paddingTop: 40,
              paddingBottom: 24,
              headingSize: 22,
            }),
          },
        ],
      },
      {
        id: "page-about",
        slug: "about",
        title: { ru: "О редакции", uz: "Tahririyat haqida" },
        blocks: [
          {
            id: "blk-news-about-hero",
            type: "hero",
            label: { ru: "О редакции", uz: "Tahririyat haqida" },
            content: {
              openUiRef: "open-ui · 093/078",
              eyebrow: { ru: "ПРИНЦИПЫ РЕДАКЦИИ", uz: "TAHRIRIYAT TAMOYILLARI" },
              title: {
                ru: "Факты, контекст и уважение ко времени читателя",
                uz: "Faktlar, kontekst va o'quvchi vaqtiga hurmat",
              },
              subtitle: {
                ru: "Мы проверяем каждую цифру по двум источникам и публикуем материалы на русском и узбекском языках.",
                uz: "Har bir raqamni ikki manbadan tekshiramiz va materiallarni rus hamda o'zbek tillarida chop etamiz.",
              },
              primaryCta: { ru: "На главную", uz: "Bosh sahifaga" },
              primaryCtaHref: "index.html",
              imageUrl: mediaUrl("news-tashkent-metro"),
            },
            design: createDefaultDesign({
              headingFont: "serif",
              headingSize: 42,
              layoutMode: "stacked",
              alignX: "left",
            }),
          },
        ],
      },
    ],
  };
}

function createShopTemplate(): SiteProject {
  const palette: SitePalette = {
    bg: "#FFFFFF",
    surface: "#F8FAFC",
    surfaceAlt: "#F1F5F9",
    text: "#111827",
    muted: "#4B5563",
    accent: "#0F766E",
    accentText: "#FFFFFF",
    border: "#E2E8F0",
    headingFont: "sans",
    bodyFont: "sans",
  };

  return {
    id: "proj-shop",
    templateId: "shop",
    cmsKind: "product",
    name: { ru: "Qadam Tech", uz: "Qadam Tech" },
    tagline: {
      ru: "Магазин минималистичной электроники с доставкой по Узбекистану",
      uz: "O'zbekiston bo'ylab yetkazib berish bilan minimalistik elektronika do'koni",
    },
    palette,
    categories: [
      { id: "cat-audio", slug: "audio", name: { ru: "Аудио", uz: "Audio" }, color: "#0F766E" },
      { id: "cat-laptops", slug: "laptops", name: { ru: "Ноутбуки", uz: "Noutbuklar" }, color: "#2563EB" },
      { id: "cat-wearables", slug: "wearables", name: { ru: "Часы и гаджеты", uz: "Soat va gadjetlar" }, color: "#D97706" },
    ],
    items: [
      {
        id: "prod-1",
        slug: "qadam-pro-anc",
        kind: "product",
        categoryId: "cat-audio",
        title: { ru: "Наушники Qadam Pro ANC", uz: "Qadam Pro ANC quloqchinlari" },
        excerpt: {
          ru: "Гибридное шумоподавление до 46 дБ, 48 часов автономности, амбушюры с эффектом памяти.",
          uz: "46 dB gacha gibrid shovqinni bostirish, 48 soat ishlash vaqti, yumshoq yostiqchalar.",
        },
        body: {
          ru: "Студийный звук с поддержкой LDAC, мгновенное переключение между ноутбуком и смартфоном, официальная гарантия 12 месяцев в Ташкенте.",
          uz: "LDAC qo'llab-quvvatlovchi studiya ovozi, noutbuk va smartfon o'rtasida tezkor almashish, Toshkentda 12 oylik rasmiy kafolat.",
        },
        imageUrl: mediaUrl("shop-audio-studio"),
        priceUzs: 3890000,
        badge: { ru: "Хит продаж", uz: "Eng ko'p sotilgan" },
        published: true,
        publishedAt: "2026-12-18",
      },
      {
        id: "prod-2",
        slug: "ultrabook-air-14-oled",
        kind: "product",
        categoryId: "cat-laptops",
        title: { ru: "Ноутбук Ultrabook Air 14 OLED", uz: "Ultrabook Air 14 OLED noutbuki" },
        excerpt: {
          ru: "Алюминиевый корпус 1.18 кг, 32 ГБ ОЗУ, SSD 1 ТБ и дисплей 2.8K 120 Гц.",
          uz: "1.18 kg alyuminiy korpus, 32 GB operativ xotira, 1 TB SSD va 2.8K 120 Hz displey.",
        },
        body: {
          ru: "Идеален для разработчиков, дизайнеров и командировок. Бесшумное охлаждение, зарядка по USB-C 100W и 16 часов работы без розетки.",
          uz: "Dasturchilar, dizaynerlar va safarlar uchun ideal. Shovqinsiz sovutish va 16 soatgacha avtonom ishlash.",
        },
        imageUrl: mediaUrl("shop-laptop-air"),
        priceUzs: 14450000,
        badge: { ru: "Новинка", uz: "Yangi" },
        published: true,
        publishedAt: "2026-12-15",
      },
      {
        id: "prod-3",
        slug: "smart-watch-titanium-s2",
        kind: "product",
        categoryId: "cat-wearables",
        title: { ru: "Смарт-часы Titanium S2", uz: "Titanium S2 aqlli soati" },
        excerpt: {
          ru: "Титановый корпус Grade 5, двухчастотный GPS, сапфировое стекло и 14 дней заряда.",
          uz: "Grade 5 titan korpus, ikki chastotali GPS, sapfir oyna va 14 kunlik batareya.",
        },
        body: {
          ru: "Водозащита 10 ATM, точный мониторинг пульса и сна, бесконтактная оплата и сменные ремешки из фторэластомера.",
          uz: "10 ATM suvdan himoya, yurak urishi va uyquning aniq monitoringi, almashtiriladigan kamarlar.",
        },
        imageUrl: mediaUrl("shop-watch-titanium"),
        priceUzs: 5290000,
        badge: { ru: "В наличии", uz: "Mavjud" },
        published: true,
        publishedAt: "2026-12-12",
      },
    ],
    pages: [
      {
        id: "page-home",
        slug: "index",
        title: { ru: "Каталог", uz: "Katalog" },
        isHome: true,
        blocks: [
          {
            id: "blk-shop-nav",
            type: "navbar",
            label: { ru: "Навигация (Open UI)", uz: "Navigatsiya (Open UI)" },
            content: {
              openUiRef: "open-ui · 051/023",
              title: { ru: "Qadam Tech", uz: "Qadam Tech" },
              navLinks: [
                { label: { ru: "Каталог", uz: "Katalog" }, href: "#feed" },
                { label: { ru: "Сравнение", uz: "Taqqoslash" }, href: "#compare" },
                { label: { ru: "Сервис", uz: "Servis" }, href: "#features" },
              ],
              primaryCta: { ru: "Корзина", uz: "Savat" },
            },
            design: createDefaultDesign({
              paddingTop: 16,
              paddingBottom: 16,
              paddingX: 28,
              borderWidth: 1,
              borderColor: "#E2E8F0",
              buttonRadius: 999,
            }),
          },
          {
            id: "blk-shop-hero",
            type: "hero",
            label: { ru: "Hero · Pill Tap", uz: "Hero · Pill Tap" },
            content: {
              openUiRef: "open-ui · 093/078",
              eyebrow: {
                ru: "ОФИЦИАЛЬНАЯ ГАРАНТИЯ · ДОСТАВКА ЗА 3 ЧАСА",
                uz: "RASMIY KAFOLAT · 3 SOATDA YETKAZIB BERISH",
              },
              title: {
                ru: "Техника, которая работает тихо, быстро и точно",
                uz: "Sokin, tezkor va aniq ishlaydigan texnika",
              },
              heroPills: [
                { ru: "Qadam Pro", uz: "Qadam Pro" },
                { ru: "Ultrabook 14", uz: "Ultrabook 14" },
                { ru: "Titanium S2", uz: "Titanium S2" },
              ],
              subtitle: {
                ru: "Подборка проверенных наушников, ноутбуков и часов с прозрачными ценами в UZS и рассрочкой 0%.",
                uz: "Shaffof UZS narxlari va 0% muddatli to'lov bilan sinalgan quloqchin, noutbuk va soatlar to'plami.",
              },
              primaryCta: { ru: "Смотреть каталог", uz: "Katalogni ko'rish" },
              primaryCtaHref: "#feed",
              secondaryCta: { ru: "Сравнить", uz: "Taqqoslash" },
              secondaryCtaHref: "#compare",
              imageUrl: mediaUrl("shop-audio-studio"),
            },
            design: createDefaultDesign({
              paddingTop: 64,
              paddingBottom: 64,
              headingSize: 46,
              cardRadius: 16,
              buttonRadius: 10,
              layoutMode: "text-left",
            }),
          },
          {
            id: "blk-shop-feed",
            type: "feed",
            label: { ru: "Каталог UZS (Avara)", uz: "UZS katalogi (Avara)" },
            content: {
              openUiRef: "open-ui · 069",
              eyebrow: { ru: "ВИТРИНА ТОВАРОВ", uz: "MAHSULOTLAR VITRINASI" },
              title: { ru: "Актуальные модели в наличии", uz: "Sotuvdagi dolzarb modellar" },
              subtitle: {
                ru: "Цены указаны в узбекских сумах (UZS). Нажмите «Обзор» на карточке для деталей.",
                uz: "Narxlar o'zbek so'mida (UZS) ko'rsatilgan. Batafsil ma'lumot uchun «Ko'rish» tugmasini bosing.",
              },
              feedCategoryFilter: "all",
              feedLimit: 8,
            },
            design: createDefaultDesign({
              columns: 3,
              gap: 24,
              cardRadius: 14,
              buttonRadius: 10,
              headingSize: 34,
            }),
          },
          {
            id: "blk-shop-compare",
            type: "compare",
            label: { ru: "Сравнение (Dub Slide)", uz: "Taqqoslash (Dub Slide)" },
            content: {
              openUiRef: "open-ui · 018",
              eyebrow: { ru: "СЛАЙДЕР СРАВНЕНИЯ", uz: "TAQQOSLASH SLAYDERI" },
              title: { ru: "Обычный магазин vs Qadam Tech", uz: "Oddiy do'kon vs Qadam Tech" },
              compare: {
                leftLabel: { ru: "Обычный", uz: "Oddiy" },
                rightLabel: { ru: "Qadam Tech", uz: "Qadam Tech" },
                leftTitle: { ru: "Покупка без гарантии", uz: "Kafolatsiz xarid" },
                rightTitle: { ru: "Официальный сервис", uz: "Rasmiy servis" },
                leftPoints: [
                  { ru: "Ожидание курьера 1–3 дня", uz: "Kuryerni 1–3 kun kutish" },
                  { ru: "Нет подменного устройства", uz: "Almashtirish qurilmasi yo'q" },
                  { ru: "Скрытые наценки за рассрочку", uz: "Bo'lib to'lashda yashirin ustama" },
                ],
                rightPoints: [
                  { ru: "Экспресс-доставка за 3 часа по Ташкенту", uz: "Toshkentda 3 soatda tezkor yetkazish" },
                  { ru: "12 месяцев гарантии и подменный фонд", uz: "12 oy kafolat va almashtirish fondi" },
                  { ru: "Честные цены в UZS и рассрочка 0%", uz: "Halol UZS narxlari va 0% muddatli to'lov" },
                ],
              },
            },
            design: createDefaultDesign({
              sectionTheme: "muted",
              cardRadius: 16,
              buttonRadius: 999,
            }),
          },
          {
            id: "blk-shop-features",
            type: "features",
            label: { ru: "Колода сервиса (Stack)", uz: "Servis kolodasi (Stack)" },
            content: {
              openUiRef: "open-ui · 045",
              eyebrow: { ru: "ПОЧЕМУ QADAM TECH", uz: "NEGA QADAM TECH" },
              title: { ru: "Честный сервис после покупки", uz: "Xariddan keyingi halol servis" },
              items: [
                {
                  id: "f1",
                  tag: { ru: "01 · ДОСТАВКА", uz: "01 · YETKAZISH" },
                  title: { ru: "Экспресс по Ташкенту за 3 часа", uz: "Toshkent bo'ylab 3 soatda" },
                  description: {
                    ru: "Курьер привезёт заказ к удобному окну, можно проверить устройство до оплаты.",
                    uz: "Kuryer buyurtmani qulay vaqtda yetkazadi, to'lovdan oldin tekshirishingiz mumkin.",
                  },
                },
                {
                  id: "f2",
                  tag: { ru: "02 · ГАРАНТИЯ", uz: "02 · KAFOLAT" },
                  title: { ru: "Собственный сервис-центр", uz: "O'z servis markazimiz" },
                  description: {
                    ru: "12 месяцев прямой гарантии с подменным устройством на время диагностики.",
                    uz: "Diagnostika davrida almashtirish qurilmasi bilan 12 oylik rasmiy kafolat.",
                  },
                },
                {
                  id: "f3",
                  tag: { ru: "03 · ОПЛАТА", uz: "03 · TO'LOV" },
                  title: { ru: "Payme, Click, Uzum и безнал", uz: "Payme, Click, Uzum va pul o'tkazma" },
                  description: {
                    ru: "Выставляем счёт с НДС для корпоративных закупок и IT-команд.",
                    uz: "Korporativ xaridlar va IT-jamoalar uchun QQS bilan hisob-faktura taqdim etamiz.",
                  },
                },
              ],
            },
            design: createDefaultDesign({
              columns: 3,
              gap: 20,
              cardRadius: 14,
              headingSize: 32,
            }),
          },
          {
            id: "blk-shop-footer",
            type: "footer",
            label: { ru: "Подвал (Dia Mesh)", uz: "Podval (Dia Mesh)" },
            content: {
              openUiRef: "open-ui · 081",
              footerCopyright: {
                ru: "© 2026 Qadam Tech. Интернет-магазин электроники.",
                uz: "© 2026 Qadam Tech. Elektronika onlayn do'koni.",
              },
              footerNote: {
                ru: "Шоурум: Ташкент, Ц-1, ул. Шахрисабзская, 12 · +998 (71) 200-44-10",
                uz: "Shourum: Toshkent, M-1, Shahrisabz ko'chasi, 12 · +998 (71) 200-44-10",
              },
              footerLinks: [{ label: { ru: "Каталог", uz: "Katalog" }, href: "index.html" }],
            },
            design: createDefaultDesign({
              sectionTheme: "dark",
              paddingTop: 40,
              paddingBottom: 24,
            }),
          },
        ],
      },
    ],
  };
}

function createBusinessTemplate(): SiteProject {
  const palette: SitePalette = {
    bg: "#F8F8F6",
    surface: "#FFFFFF",
    surfaceAlt: "#EFECE6",
    text: "#0A0A0A",
    muted: "#52525B",
    accent: "#EA580C",
    accentText: "#FFFFFF",
    border: "#D4D4D8",
    headingFont: "sans",
    bodyFont: "sans",
  };

  return {
    id: "proj-business",
    templateId: "business",
    cmsKind: "article",
    name: { ru: "Vektor Studio", uz: "Vektor Studio" },
    tagline: {
      ru: "Продуктовый дизайн и быстрый запуск цифровых сервисов",
      uz: "Mahsulot dizayni va raqamli servislarni tezkor ishga tushirish",
    },
    palette,
    categories: [
      { id: "cat-cases", slug: "cases", name: { ru: "Кейсы", uz: "Keyslar" }, color: "#EA580C" },
      { id: "cat-notes", slug: "notes", name: { ru: "Заметки", uz: "Qaydlar" }, color: "#18181B" },
    ],
    items: [
      {
        id: "case-1",
        slug: "redizayn-finteh-kabineta",
        kind: "article",
        categoryId: "cat-cases",
        title: { ru: "Редизайн B2B-кабинета для платёжного шлюза", uz: "To'lov shlyuzi uchun B2B kabinet redizayni" },
        excerpt: {
          ru: "Ускорили онбординг мерчантов в 2.4 раза и собрали единую систему компонентов за 6 недель.",
          uz: "Merchantlar ulanishini 2.4 baravar tezlashtirdik va 6 haftada yagona komponentlar tizimini qurdik.",
        },
        body: {
          ru: "Команда провела 14 интервью с финансовыми директорами, сократила форму подключения с 38 до 11 полей и внедрила строгую типографику для таблиц транзакций.",
          uz: "Jamoa moliyaviy direktorlar bilan 14 ta suhbat o'tkazib, ulanish shaklini 38 tadan 11 ta maydongacha qisqartirdi.",
        },
        imageUrl: mediaUrl("business-swiss-grid"),
        badge: { ru: "+41% конверсия", uz: "+41% konversiya" },
        published: true,
        publishedAt: "2026-12-10",
      },
      {
        id: "case-2",
        slug: "design-system-for-retail",
        kind: "article",
        categoryId: "cat-notes",
        title: { ru: "Как дизайн-система экономит 300 часов разработки в квартал", uz: "Dizayn tizimi kvartalda 300 soat dasturlashni qanday tejaydi" },
        excerpt: {
          ru: "Практический разбор токенов, переменных Tailwind и автотестов контрастности.",
          uz: "Tokenlar, Tailwind o'zgaruvchilari va kontrast avtotestlarining amaliy tahlili.",
        },
        body: {
          ru: "Вместо ручного согласования отступов команды переходят на единый контракт токенов между Figma и кодовой базой Next.js.",
          uz: "Oraliqlarni qo'lda kelishish o'rniga jamoalar Figma va Next.js kodi o'rtasida yagona token shartnomasiga o'tmoqda.",
        },
        imageUrl: mediaUrl("shop-laptop-air"),
        badge: { ru: "Гайд", uz: "Qo'llanma" },
        published: true,
        publishedAt: "2026-12-04",
      },
    ],
    pages: [
      {
        id: "page-home",
        slug: "index",
        title: { ru: "Главная", uz: "Bosh sahifa" },
        isHome: true,
        blocks: [
          {
            id: "blk-biz-nav",
            type: "navbar",
            label: { ru: "Навигация (Open UI)", uz: "Navigatsiya (Open UI)" },
            content: {
              openUiRef: "open-ui · 051/023",
              title: { ru: "VEKTOR / 26", uz: "VEKTOR / 26" },
              navLinks: [
                { label: { ru: "Процесс", uz: "Jarayon" }, href: "#tabs" },
                { label: { ru: "Тарифы", uz: "Tariflar" }, href: "#pricing" },
                { label: { ru: "Отзывы", uz: "Sharhlar" }, href: "#testimonials" },
              ],
              primaryCta: { ru: "Обсудить", uz: "Muhokama" },
            },
            design: createDefaultDesign({
              paddingTop: 16,
              paddingBottom: 16,
              borderWidth: 1,
              borderColor: "#D4D4D8",
              buttonRadius: 4,
            }),
          },
          {
            id: "blk-biz-hero",
            type: "hero",
            label: { ru: "Hero · Pill Tap", uz: "Hero · Pill Tap" },
            content: {
              openUiRef: "open-ui · 093/078",
              eyebrow: { ru: "VEKTOR STUDIO · ТАШКЕНТ / АЛМАТЫ", uz: "VEKTOR STUDIO · TOSHKENT / OLMOTA" },
              title: {
                ru: "Проектируем сайты и SaaS-продукты, которые продают",
                uz: "Sotadigan saytlar va SaaS-mahsulotlarni loyihalaymiz",
              },
              heroPills: [
                { ru: "за 4 недели", uz: "4 haftada" },
                { ru: "на токенах", uz: "tokenlar bilan" },
                { ru: "под ключ", uz: "kalit ostida" },
              ],
              subtitle: {
                ru: "Чёткая архитектура, измеримая конверсия и запуск на продакшн фиксированными спринтами.",
                uz: "Aniq arxitektura, o'lchanadigan konversiya va belgilangan sprintlarda ishga tushirish.",
              },
              primaryCta: { ru: "Обсудить проект", uz: "Loyihani muhokama qilish" },
              primaryCtaHref: "#pricing",
              secondaryCta: { ru: "Смотреть тарифы", uz: "Tariflarni ko'rish" },
              secondaryCtaHref: "#pricing",
              imageUrl: mediaUrl("business-swiss-grid"),
            },
            design: createDefaultDesign({
              headingSize: 52,
              headingWeight: 800,
              letterSpacing: -0.03,
              blockRadius: 0,
              cardRadius: 4,
              buttonRadius: 4,
              paddingTop: 72,
              paddingBottom: 72,
            }),
          },
          {
            id: "blk-biz-marquee",
            type: "marquee",
            label: { ru: "Партнёры (21st.dev Marquee)", uz: "Hamkorlar (Marquee)" },
            content: {
              sourceBadge: "21st.dev",
              openUiRef: "21st.dev · Marquee",
              eyebrow: { ru: "НАМ ДОВЕРЯЮТ", uz: "BIZGA ISHONISHADI" },
              marqueeItems: [
                { id: "m1", label: { ru: "PayLink UZ", uz: "PayLink UZ" }, note: { ru: "Финтех", uz: "Fintex" } },
                { id: "m2", label: { ru: "Uzum Retail", uz: "Uzum Retail" }, note: { ru: "E-commerce", uz: "E-commerce" } },
                { id: "m3", label: { ru: "SilkWay Group", uz: "SilkWay Group" }, note: { ru: "Логистика", uz: "Logistika" } },
                { id: "m4", label: { ru: "Tashkent Hub", uz: "Tashkent Hub" }, note: { ru: "SaaS", uz: "SaaS" } },
                { id: "m5", label: { ru: "Samarkand Cloud", uz: "Samarkand Cloud" }, note: { ru: "Инфраструктура", uz: "Infratuzilma" } },
              ],
            },
            design: createDefaultDesign({ sectionTheme: "muted", paddingTop: 32, paddingBottom: 32, cardRadius: 10 }),
          },
          {
            id: "blk-biz-pricing",
            type: "pricing",
            label: { ru: "Тарифы (Billing Pill)", uz: "Tariflar (Billing Pill)" },
            content: {
              openUiRef: "open-ui · 051",
              eyebrow: { ru: "ПРОЗРАЧНЫЕ ФОРМАТЫ", uz: "SHAFFOF FORMATLAR" },
              title: { ru: "Фиксированный бюджет и сроки", uz: "Belgilangan byudjet va muddat" },
              tiers: [
                {
                  id: "t1",
                  name: { ru: "Лендинг-спринт", uz: "Lending-sprint" },
                  price: { ru: "18 000 000 UZS", uz: "18 000 000 UZS" },
                  period: { ru: "за 2 недели", uz: "2 hafta uchun" },
                  description: {
                    ru: "Запуск продающего сайта на RU/UZ с аналитикой и админкой.",
                    uz: "Analitika va adminka bilan RU/UZ sotuvchi saytni ishga tushirish.",
                  },
                  ctaLabel: { ru: "Выбрать спринт", uz: "Sprintni tanlash" },
                  features: [
                    { ru: "Аудит оффера и прототип", uz: "Taklif auditi va prototip" },
                    { ru: "Дизайн + адаптивная вёрстка", uz: "Dizayn + moslashuvchan verstka" },
                    { ru: "Подключение форм и CRM", uz: "Shakllar va CRM ulash" },
                  ],
                },
                {
                  id: "t2",
                  name: { ru: "Продуктовый релиз", uz: "Mahsulot relizi" },
                  price: { ru: "44 000 000 UZS", uz: "44 000 000 UZS" },
                  period: { ru: "за 5 недель", uz: "5 hafta uchun" },
                  highlighted: true,
                  description: {
                    ru: "Многостраничный сервис, дизайн-система и интеграция с API.",
                    uz: "Ko'p sahifali servis, dizayn tizimi va API integratsiyasi.",
                  },
                  ctaLabel: { ru: "Забронировать слот", uz: "Slot band qilish" },
                  features: [
                    { ru: "Дизайн-система на токенах", uz: "Tokenli dizayn tizimi" },
                    { ru: "Next.js + CMS + локализация", uz: "Next.js + CMS + lokalizatsiya" },
                    { ru: "E2E-тесты и передача команде", uz: "E2E testlar va jamoaga topshirish" },
                  ],
                },
                {
                  id: "t3",
                  name: { ru: "Поддержка и рост", uz: "Qo'llab-quvvatlash" },
                  price: { ru: "12 000 000 UZS", uz: "12 000 000 UZS" },
                  period: { ru: "в месяц", uz: "oyiga" },
                  description: {
                    ru: "Выделенный дизайнер и фронтенд-инженер для A/B-гипотез.",
                    uz: "A/B gipotezalar uchun biriktirilgan dizayner va frontend muhandis.",
                  },
                  ctaLabel: { ru: "Обсудить ретейнер", uz: "Reteynerni muhokama qilish" },
                  features: [
                    { ru: "Еженедельные релизы", uz: "Haftalik relizlar" },
                    { ru: "Оптимизация скорости и SEO", uz: "Tezlik va SEO optimizatsiyasi" },
                    { ru: "Прямой чат с арт-директором", uz: "Art-direktor bilan to'g'ridan-to'g'ri chat" },
                  ],
                },
              ],
            },
            design: createDefaultDesign({
              columns: 3,
              gap: 20,
              cardRadius: 4,
              buttonRadius: 4,
              headingSize: 36,
            }),
          },
          {
            id: "blk-biz-testimonials",
            type: "testimonials",
            label: { ru: "Отзывы (3D Tilt)", uz: "Sharhlar (3D Tilt)" },
            content: {
              openUiRef: "open-ui · 053",
              eyebrow: { ru: "ОТЗЫВЫ", uz: "FIKRLAR" },
              title: { ru: "Что говорят руководители продуктов", uz: "Mahsulot rahbarlari nima deydi" },
              testimonials: [
                {
                  id: "ts1",
                  quote: {
                    ru: "Впервые подрядчик не тратил три недели на мудборды, а сразу показал рабочую структуру и поднял конверсию заявок на 38%.",
                    uz: "Ilk bor pudratchi uch hafta mudbordga vaqt sarflamay, darhol ishchi strukturani ko'rsatdi va arizalarni 38% ga oshirdi.",
                  },
                  author: { ru: "Тимур Рахимов", uz: "Timur Rahimov" },
                  role: { ru: "Коммерческий директор", uz: "Tijorat direktori" },
                  company: { ru: "PayLink UZ", uz: "PayLink UZ" },
                },
                {
                  id: "ts2",
                  quote: {
                    ru: "Чистый код, быстрая загрузка и идеальный узбекский интерфейс без машинных ошибок. Команда осталась в восторге.",
                    uz: "Toza kod, tezkor yuklanish va xatosiz o'zbek interfeysi. Jamoamiz natijadan juda mamnun.",
                  },
                  author: { ru: "Малика Каримова", uz: "Malika Karimova" },
                  role: { ru: "Head of Digital", uz: "Head of Digital" },
                  company: { ru: "Samarqand Retail", uz: "Samarqand Retail" },
                },
              ],
            },
            design: createDefaultDesign({
              sectionTheme: "muted",
              columns: 2,
              gap: 24,
              cardRadius: 8,
              headingSize: 32,
            }),
          },
          {
            id: "blk-biz-cta",
            type: "cta",
            label: { ru: "CTA (3D Card Reveal)", uz: "CTA (3D Card Reveal)" },
            content: {
              openUiRef: "open-ui · 087",
              eyebrow: { ru: "БРОНИРОВАНИЕ СЛОТА", uz: "SLOT BAND QILISH" },
              title: { ru: "Запустите релиз с фиксированной сметой", uz: "Belgilangan smeta bilan relizni boshlang" },
              subtitle: { ru: "Покажем прототип первого экрана за 48 часов до подписания договора.", uz: "Shartnomadan oldin 48 soat ichida birinchi ekran prototipini ko'rsatamiz." },
              primaryCta: { ru: "Запросить расчёт", uz: "Hisob-kitob so'rash" },
            },
            design: createDefaultDesign({ sectionTheme: "dark", alignX: "center", buttonRadius: 4 }),
          },
          {
            id: "blk-biz-footer",
            type: "footer",
            label: { ru: "Подвал (Dia Mesh)", uz: "Podval (Dia Mesh)" },
            content: {
              openUiRef: "open-ui · 081",
              footerCopyright: { ru: "© 2026 Vektor Studio", uz: "© 2026 Vektor Studio" },
              footerNote: { ru: "hello@vektor.uz · Telegram: @vektor_studio", uz: "hello@vektor.uz · Telegram: @vektor_studio" },
              footerLinks: [{ label: { ru: "Главная", uz: "Bosh sahifa" }, href: "index.html" }],
            },
            design: createDefaultDesign({ sectionTheme: "dark", paddingTop: 36, paddingBottom: 24 }),
          },
        ],
      },
    ],
  };
}

function createCorporateTemplate(): SiteProject {
  const palette: SitePalette = {
    bg: "#F4F6F9",
    surface: "#FFFFFF",
    surfaceAlt: "#E8EEF5",
    text: "#0F172A",
    muted: "#475569",
    accent: "#1D4ED8",
    accentText: "#FFFFFF",
    border: "#CBD5E1",
    headingFont: "sans",
    bodyFont: "sans",
  };

  return {
    id: "proj-corporate",
    templateId: "corporate",
    cmsKind: "article",
    name: { ru: "Atlas Logistics", uz: "Atlas Logistics" },
    tagline: {
      ru: "Мультимодальные грузоперевозки и таможенный сервис B2B",
      uz: "Multimodal yuk tashish va B2B bojxona xizmati",
    },
    palette,
    categories: [
      { id: "cat-routes", slug: "routes", name: { ru: "Направления", uz: "Yo'nalishlar" }, color: "#1D4ED8" },
      { id: "cat-updates", slug: "updates", name: { ru: "Новости компании", uz: "Kompaniya yangiliklari" }, color: "#0F766E" },
    ],
    items: [
      {
        id: "corp-1",
        slug: "koridor-tashkent-varshava",
        kind: "article",
        categoryId: "cat-routes",
        title: { ru: "Запущен регулярный контейнерный маршрут Ташкент — Варшава", uz: "Toshkent — Varshava muntazam konteyner yo'nalishi ochildi" },
        excerpt: {
          ru: "Среднее транзитное время 11 дней с полным GPS-трекингом и электронным таможенным оформлением.",
          uz: "To'liq GPS-kuzatuv va elektron bojxona rasmiylashtiruvi bilan o'rtacha 11 kunlik tranzit.",
        },
        body: {
          ru: "Новый коридор позволяет экспортёрам текстиля и оборудования отгружать сборные и полные контейнеры каждую среду без перегрузки на границе.",
          uz: "Yangi yo'lak to'qimachilik va uskunalar eksportchilariga har chorshanba kuni chegarada qayta yuklamasdan jo'natish imkonini beradi.",
        },
        imageUrl: mediaUrl("corporate-logistics-hub"),
        badge: { ru: "11 дней SLA", uz: "11 kun SLA" },
        published: true,
        publishedAt: "2026-12-17",
      },
      {
        id: "corp-2",
        slug: "sklad-klassa-a-sergeli",
        kind: "article",
        categoryId: "cat-updates",
        title: { ru: "Открытие таможенного склада класса A в промзоне Сергели", uz: "Sergeli sanoat zonasida A-sinf bojxona ombori ochildi" },
        excerpt: {
          ru: "12 000 м² стеллажного хранения с температурным контролем и WMS-интеграцией.",
          uz: "Harorat nazorati va WMS integratsiyasiga ega 12 000 m² ombor maydoni.",
        },
        body: {
          ru: "Клиенты Atlas Logistics получают круглосуточный доступ к остаткам через API и автоматическую отгрузку по заявкам из 1С и SAP.",
          uz: "Atlas Logistics mijozlari API orqali qoldiqlarni 24/7 ko'rish va 1C hamda SAP tizimlaridan avtomatik yuklash imkoniga ega.",
        },
        imageUrl: mediaUrl("news-tashkent-metro"),
        badge: { ru: "Инфраструктура", uz: "Infratuzilma" },
        published: true,
        publishedAt: "2026-12-11",
      },
    ],
    pages: [
      {
        id: "page-home",
        slug: "index",
        title: { ru: "Главная", uz: "Bosh sahifa" },
        isHome: true,
        blocks: [
          {
            id: "blk-corp-nav",
            type: "navbar",
            label: { ru: "Навигация (Open UI)", uz: "Navigatsiya (Open UI)" },
            content: {
              openUiRef: "open-ui · 051/023",
              title: { ru: "Atlas Logistics", uz: "Atlas Logistics" },
              navLinks: [
                { label: { ru: "Метрики", uz: "Ko'rsatkichlar" }, href: "#stats" },
                { label: { ru: "Маршруты", uz: "Yo'nalishlar" }, href: "#feed" },
                { label: { ru: "FAQ", uz: "FAQ" }, href: "#faq" },
              ],
              primaryCta: { ru: "Ставка", uz: "Tarif" },
            },
            design: createDefaultDesign({
              sectionTheme: "dark",
              paddingTop: 16,
              paddingBottom: 16,
              buttonRadius: 6,
            }),
          },
          {
            id: "blk-corp-hero",
            type: "hero",
            label: { ru: "Hero · Pill Tap", uz: "Hero · Pill Tap" },
            content: {
              openUiRef: "open-ui · 093/078",
              eyebrow: { ru: "ATLAS LOGISTICS · ISO 9001:2015", uz: "ATLAS LOGISTICS · ISO 9001:2015" },
              title: {
                ru: "Международная логистика и ВЭД с гарантией",
                uz: "Kafolatli xalqaro logistika va tashqi savdo",
              },
              heroPills: [
                { ru: "99.4% SLA", uz: "99.4% SLA" },
                { ru: "TAS ↔ EU", uz: "TAS ↔ EU" },
                { ru: "24/7 трекинг", uz: "24/7 kuzatuv" },
              ],
              subtitle: {
                ru: "Доставляем промышленные грузы между Узбекистаном, Китаем, Турцией и ЕС с полным таможенным сопровождением.",
                uz: "O'zbekiston, Xitoy, Turkiya va Yevropa o'rtasida to'liq bojxona hamrohligi bilan sanoat yuklarini yetkazamiz.",
              },
              primaryCta: { ru: "Рассчитать ставку", uz: "Tarifni hisoblash" },
              primaryCtaHref: "#faq",
              secondaryCta: { ru: "Направления", uz: "Yo'nalishlar" },
              secondaryCtaHref: "#feed",
              imageUrl: mediaUrl("corporate-logistics-hub"),
            },
            design: createDefaultDesign({
              sectionTheme: "dark",
              headingSize: 44,
              cardRadius: 10,
              buttonRadius: 6,
              paddingTop: 72,
              paddingBottom: 72,
            }),
          },
          {
            id: "blk-corp-stats",
            type: "stats",
            label: { ru: "Метрики (Cursor Timeline)", uz: "Ko'rsatkichlar (Timeline)" },
            content: {
              openUiRef: "open-ui · 035",
              eyebrow: { ru: "ЦИФРЫ КОМПАНИИ", uz: "KOMPANIYA RAQAMLARI" },
              title: { ru: "Надёжность, подтверждённая договорами", uz: "Shartnomalar bilan tasdiqlangan ishonchlilik" },
              stats: [
                {
                  id: "s1",
                  value: { ru: "99.4%", uz: "99.4%" },
                  label: { ru: "Соблюдение сроков SLA", uz: "SLA muddatlariga rioya" },
                  note: { ru: "По итогам 4 200 рейсов за 2026 год", uz: "2026-yildagi 4 200 reys natijasiga ko'ra" },
                },
                {
                  id: "s2",
                  value: { ru: "12 000 м²", uz: "12 000 m²" },
                  label: { ru: "Склады класса A", uz: "A-sinf omborlari" },
                  note: { ru: "Ташкент, Навои и Алматы", uz: "Toshkent, Navoiy va Olmota" },
                },
                {
                  id: "s3",
                  value: { ru: "24/7", uz: "24/7" },
                  label: { ru: "Диспетчерский контроль", uz: "Dispetcherlik nazorati" },
                  note: { ru: "Персональный менеджер и GPS-трекинг", uz: "Shaxsiy menejer va GPS kuzatuv" },
                },
              ],
            },
            design: createDefaultDesign({
              columns: 3,
              gap: 20,
              cardRadius: 10,
              paddingTop: 52,
              paddingBottom: 52,
            }),
          },
          {
            id: "blk-corp-bento",
            type: "bento",
            label: { ru: "Возможности (21st.dev Bento)", uz: "Imkoniyatlar (Bento)" },
            content: {
              sourceBadge: "21st.dev",
              openUiRef: "21st.dev · Bento Grid",
              eyebrow: { ru: "ИНФРАСТРУКТУРА B2B", uz: "B2B INFRATUZILMA" },
              title: { ru: "Собственные терминалы и контроль маршрутов", uz: "O'z terminallarimiz va marshrut nazorati" },
              bentoCards: [
                {
                  id: "bc1",
                  span: 2,
                  tag: { ru: "GPS · ТЕЛЕМЕТРИЯ", uz: "GPS · TELEMETRIYA" },
                  title: { ru: "Онлайн-позиция каждого контейнера", uz: "Har bir konteynerning onlayn holati" },
                  description: { ru: "Интеграция с 1С и SAP, уведомления о пересечении границ и прогнозируемое время прибытия.", uz: "1C va SAP bilan integratsiya, chegara bildirishnomalari va aniq yetib kelish vaqti." },
                  metric: { ru: "99.4% SLA", uz: "99.4% SLA" },
                },
                {
                  id: "bc2",
                  span: 1,
                  tag: { ru: "ТАМОЖНЯ", uz: "BOJXONA" },
                  title: { ru: "Электронное декларирование", uz: "Elektron deklaratsiya" },
                  description: { ru: "Оформление импорта и экспорта за 4 часа.", uz: "Import va eksportni 4 soatda rasmiylashtirish." },
                  metric: { ru: "4 ч", uz: "4 s" },
                },
                {
                  id: "bc3",
                  span: 1,
                  tag: { ru: "СКЛАДЫ A-КЛАССА", uz: "A-SINF OMBOR" },
                  title: { ru: "Температурный контроль", uz: "Harorat nazorati" },
                  description: { ru: "12 000 м² стеллажного хранения в Сергели.", uz: "Sergelida 12 000 m² ombor maydoni." },
                  metric: { ru: "12 000 м²", uz: "12 000 m²" },
                },
                {
                  id: "bc4",
                  span: 2,
                  tag: { ru: "МЕЖДУНАРОДНЫЕ КОРИДОРЫ", uz: "XALQARO YO'LAKLAR" },
                  title: { ru: "Регулярные рейсы из Китая, Турции и ЕС", uz: "Xitoy, Turkiya va Yevropadan muntazam reyslar" },
                  description: { ru: "Выход каждую среду без перегрузки на границе с полным CMR-страхованием.", uz: "Har chorshanba chegarada qayta yuklamasdan CMR sug'urtasi bilan jo'natish." },
                  metric: { ru: "11 дней", uz: "11 kun" },
                },
              ],
            },
            design: createDefaultDesign({ sectionTheme: "muted", cardRadius: 14, gap: 16 }),
          },
          {
            id: "blk-corp-feed",
            type: "feed",
            label: { ru: "Новости и маршруты", uz: "Yangiliklar va yo'nalishlar" },
            content: {
              openUiRef: "open-ui · 069",
              eyebrow: { ru: "ПРЕСС-ЦЕНТР", uz: "MATBUOT MARKAZI" },
              title: { ru: "Новые коридоры и события компании", uz: "Yangi yo'laklar va kompaniya yangiliklari" },
              feedCategoryFilter: "all",
              feedLimit: 4,
            },
            design: createDefaultDesign({
              columns: 2,
              gap: 24,
              cardRadius: 10,
              headingSize: 32,
            }),
          },
          {
            id: "blk-corp-faq",
            type: "faq",
            label: { ru: "Вопросы B2B (Accordion)", uz: "B2B savollar (Accordion)" },
            content: {
              openUiRef: "open-ui · 004",
              eyebrow: { ru: "ЧАСТЫЕ ВОПРОСЫ", uz: "SAVOLLAR" },
              title: { ru: "Условия перевозки и ВЭД", uz: "Tashish va bojxona shartlari" },
              faqs: [
                {
                  id: "cf1",
                  question: { ru: "Работаете ли вы с НДС и безналичной оплатой?", uz: "QQS va pul o'tkazma bilan ishlaysizmi?" },
                  answer: { ru: "Да, предоставляем полный пакет закрывающих документов и электронную счёт-фактуру.", uz: "Ha, barcha yopuvchi hujjatlar va elektron hisob-faktura taqdim etamiz." },
                },
                {
                  id: "cf2",
                  question: { ru: "Застрахованы ли грузы на всём маршруте?", uz: "Yuklar butun yo'l davomida sug'urtalanadimi?" },
                  answer: { ru: "Каждый контейнер покрывается полисом CMR и дополнительным страхованием от всех рисков.", uz: "Har bir konteyner CMR polisi va qo'shimcha sug'urta bilan qoplanadi." },
                },
              ],
            },
            design: createDefaultDesign({ sectionTheme: "muted", cardRadius: 8 }),
          },
          {
            id: "blk-corp-footer",
            type: "footer",
            label: { ru: "Подвал (Dia Mesh)", uz: "Podval (Dia Mesh)" },
            content: {
              openUiRef: "open-ui · 081",
              footerCopyright: {
                ru: "© 2026 Atlas Logistics LLC. Все права защищены.",
                uz: "© 2026 Atlas Logistics MChJ. Barcha huquqlar himoyalangan.",
              },
              footerNote: {
                ru: "Ташкент, БЦ «Атлас», пр. Амира Темура, 107Б · b2b@atlaslogistics.uz",
                uz: "Toshkent, «Atlas» BM, Amir Temur shoh ko'chasi, 107B · b2b@atlaslogistics.uz",
              },
              footerLinks: [{ label: { ru: "Главная", uz: "Bosh sahifa" }, href: "index.html" }],
            },
            design: createDefaultDesign({ sectionTheme: "dark", paddingTop: 36, paddingBottom: 24 }),
          },
        ],
      },
    ],
  };
}

export function createBlockFromCatalog(type: Exclude<BlockType, "chrome">): BlockInstance {
  const id = `blk-${type}-${Math.random().toString(36).slice(2, 8)}`;
  switch (type) {
    case "spotlight-hero":
      return {
        id,
        type: "spotlight-hero",
        label: { ru: "Spotlight Hero (21st.dev)", uz: "Spotlight Hero (21st.dev)" },
        content: {
          sourceBadge: "21st.dev",
          openUiRef: "21st.dev · Spotlight Hero",
          eyebrow: { ru: "NEW RELEASE · V2.4", uz: "YANGI RELIZ · V2.4" },
          title: {
            ru: "Создавайте интерфейсы уровня лучших SaaS-продуктов",
            uz: "Eng yaxshi SaaS mahsulotlari darajasida interfeys yarating",
          },
          subtitle: {
            ru: "Радиальный прожектор реагирует на движение мыши. Оставьте email — пришлём стартовый набор компонентов.",
            uz: "Radial nur sichqoncha harakatiga javob beradi. Email qoldiring — boshlang'ich to'plamni yuboramiz.",
          },
          waitlistPlaceholder: { ru: "name@company.uz", uz: "ism@kompaniya.uz" },
          primaryCta: { ru: "Получить доступ", uz: "Kirish olish" },
          secondaryCta: { ru: "Документация", uz: "Hujjatlar" },
        },
        design: createDefaultDesign({
          sectionTheme: "dark",
          alignX: "center",
          headingSize: 50,
          headingWeight: 800,
          buttonRadius: 10,
          paddingTop: 84,
          paddingBottom: 84,
        }),
      };
    case "bento":
      return {
        id,
        type: "bento",
        label: { ru: "Bento-сетка (21st.dev)", uz: "Bento tarmoq (21st.dev)" },
        content: {
          sourceBadge: "21st.dev",
          openUiRef: "21st.dev · Bento Grid",
          eyebrow: { ru: "BENTO GRID · SPOTLIGHT", uz: "BENTO GRID · SPOTLIGHT" },
          title: {
            ru: "Всё необходимое для запуска продукта в одной сетке",
            uz: "Mahsulotni ishga tushirish uchun kerakli hamma narsa",
          },
          bentoCards: [
            {
              id: "b1",
              span: 2,
              tag: { ru: "01 · ВИЗУАЛЬНЫЙ РЕДАКТОР", uz: "01 · VIZUAL MUHARRIR" },
              title: { ru: "Настройка вёрстки с DevTools-линейками", uz: "DevTools chizg'ichlari bilan verstka" },
              description: {
                ru: "Регулируйте отступы, ширину, скругления и gap с точной визуализацией прямо на холсте.",
                uz: "Oraliqlar, kenglik va gapni to'g'ridan-to'g'ri holstda ko'rib sozlang.",
              },
              metric: { ru: "1280 / 768 / 390", uz: "1280 / 768 / 390" },
            },
            {
              id: "b2",
              span: 1,
              tag: { ru: "02 · WEBP", uz: "02 · WEBP" },
              title: { ru: "Авто-сжатие фото", uz: "Foto avto-siqish" },
              description: {
                ru: "Ресайз до 1600px через sharp.",
                uz: "Sharp orqali 1600px gacha o'lcham.",
              },
              metric: { ru: "-78%", uz: "-78%" },
            },
            {
              id: "b3",
              span: 1,
              tag: { ru: "03 · RU / UZ", uz: "03 · RU / UZ" },
              title: { ru: "Двуязычность", uz: "Ikki tillilik" },
              description: {
                ru: "ИИ-перевод Gemini + Groq.",
                uz: "Gemini + Groq AI tarjima.",
              },
              metric: { ru: "2 языка", uz: "2 til" },
            },
            {
              id: "b4",
              span: 2,
              tag: { ru: "04 · ЭКСПОРТ", uz: "04 · EKSPORT" },
              title: { ru: "Автономный многостраничный ZIP", uz: "Avtonom ko'p sahifali ZIP" },
              description: {
                ru: "Чистые HTML, CSS с @media, app.js и папка assets/ — работает даже локально без сервера.",
                uz: "Toza HTML, CSS @media, app.js va assets/ papkasi — serversiz ishlaydi.",
              },
              metric: { ru: "0 зависимостей", uz: "0 bog'liqlik" },
            },
          ],
        },
        design: createDefaultDesign({
          gap: 16,
          cardRadius: 16,
          paddingTop: 64,
          paddingBottom: 64,
        }),
      };
    case "marquee":
      return {
        id,
        type: "marquee",
        label: { ru: "Бегущая лента (21st.dev)", uz: "Yuguruvchi lenta (21st.dev)" },
        content: {
          sourceBadge: "21st.dev",
          openUiRef: "21st.dev · Marquee",
          eyebrow: { ru: "КОМПАНИИ И ПАРТНЁРЫ", uz: "KOMPANIYALAR VA HAMKORLAR" },
          marqueeItems: [
            { id: "mq-1", label: { ru: "PayLink UZ", uz: "PayLink UZ" }, note: { ru: "Финтех", uz: "Fintex" } },
            { id: "mq-2", label: { ru: "Qadam Tech", uz: "Qadam Tech" }, note: { ru: "Ритейл", uz: "Riteyl" } },
            { id: "mq-3", label: { ru: "Atlas Logistics", uz: "Atlas Logistics" }, note: { ru: "B2B", uz: "B2B" } },
            { id: "mq-4", label: { ru: "Vektor Studio", uz: "Vektor Studio" }, note: { ru: "Дизайн", uz: "Dizayn" } },
            { id: "mq-5", label: { ru: "SilkWay Cloud", uz: "SilkWay Cloud" }, note: { ru: "SaaS", uz: "SaaS" } },
          ],
        },
        design: createDefaultDesign({
          sectionTheme: "muted",
          paddingTop: 36,
          paddingBottom: 36,
          cardRadius: 10,
        }),
      };
    case "steps":
      return {
        id,
        type: "steps",
        label: { ru: "Шаги работы (21st.dev)", uz: "Ish bosqichlari (21st.dev)" },
        content: {
          sourceBadge: "21st.dev",
          openUiRef: "21st.dev · Feature Steps",
          eyebrow: { ru: "КАК ЭТО РАБОТАЕТ", uz: "BU QANDAY ISHLAYDI" },
          title: { ru: "От идеи до готового сайта за три шага", uz: "G'oyadan tayyor saytgacha uch qadam" },
          steps: [
            {
              id: "stp-1",
              step: "01",
              title: { ru: "Выберите шаблон и блоки", uz: "Shablon va bloklarni tanlang" },
              description: {
                ru: "Сочетайте готовые компоненты 21st.dev, 21ar/open-ui и свои блоки из Chrome-расширения.",
                uz: "21st.dev, 21ar/open-ui va Chrome bloklarini birlashtiring.",
              },
              highlight: { ru: "16 готовых секций", uz: "16 ta tayyor bo'lim" },
              metric: { ru: "2 мин", uz: "2 daq" },
            },
            {
              id: "stp-2",
              step: "02",
              title: { ru: "Настройте дизайн и контент RU/UZ", uz: "Dizayn va RU/UZ kontentini sozlang" },
              description: {
                ru: "Меняйте градиенты, отступы с DevTools-сеткой, адаптив для планшетов и смартфонов.",
                uz: "Gradiyentlar, DevTools oraliqlari va mobil stillarni sozlang.",
              },
              highlight: { ru: "Desktop / Tablet / Mobile", uz: "Desktop / Tablet / Mobile" },
              metric: { ru: "100%", uz: "100%" },
            },
            {
              id: "stp-3",
              step: "03",
              title: { ru: "Выгрузите автономный ZIP", uz: "Avtonom ZIP yuklab oling" },
              description: {
                ru: "Получите готовые HTML, CSS, JS и сжатые .webp-изображения без привязки к платформе.",
                uz: "Platformaga bog'lanmagan HTML, CSS, JS va .webp fayllarni oling.",
              },
              highlight: { ru: "Готово к GitHub Pages", uz: "GitHub Pages ga tayyor" },
              metric: { ru: "1 клик", uz: "1 bosish" },
            },
          ],
        },
        design: createDefaultDesign({
          gap: 24,
          cardRadius: 14,
          paddingTop: 64,
          paddingBottom: 64,
        }),
      };
    case "navbar":
      return {
        id,
        type: "navbar",
        label: { ru: "Шапка (Pill Navbar)", uz: "Yuqori menyu (Pill)" },
        content: {
          openUiRef: "open-ui · 051/023",
          title: { ru: "Forma Brand", uz: "Forma Brand" },
          navLinks: [
            { label: { ru: "Продукт", uz: "Mahsulot" }, href: "#features" },
            { label: { ru: "Тарифы", uz: "Tariflar" }, href: "#pricing" },
            { label: { ru: "Вопросы", uz: "Savollar" }, href: "#faq" },
          ],
          primaryCta: { ru: "Начать", uz: "Boshlash" },
        },
        design: createDefaultDesign({
          paddingTop: 16,
          paddingBottom: 16,
          paddingX: 28,
          buttonRadius: 999,
          borderWidth: 1,
          borderColor: "#E5E7EB",
        }),
      };
    case "hero":
      return {
        id,
        type: "hero",
        label: { ru: "Обложка (Pill Tap Hero)", uz: "Muqova (Pill Tap Hero)" },
        content: {
          openUiRef: "open-ui · 093/078",
          eyebrow: { ru: "OPEN UI · HERO", uz: "OPEN UI · HERO" },
          title: {
            ru: "Создавайте сайты, которые реагируют на каждый жест",
            uz: "Har bir harakatga javob beruvchi saytlar yarating",
          },
          heroPills: [
            { ru: "быстрее", uz: "tezroq" },
            { ru: "точнее", uz: "aniqroq" },
            { ru: "без кода", uz: "kodsiz" },
          ],
          subtitle: {
            ru: "Нажимайте на цветную пилюлю в заголовке, чтобы переключить акцент — паттерн из Graphical 093.",
            uz: "Aksentni almashtirish uchun sarlavhadagi pillyulani bosing — Graphical 093 namunasi.",
          },
          primaryCta: { ru: "Начать работу", uz: "Ishni boshlash" },
          primaryCtaHref: "#",
          secondaryCta: { ru: "Подробнее", uz: "Batafsil" },
          secondaryCtaHref: "#",
          imageUrl: mediaUrl("business-swiss-grid"),
        },
        design: createDefaultDesign({ headingSize: 44, paddingTop: 64, paddingBottom: 64 }),
      };
    case "features":
      return {
        id,
        type: "features",
        label: { ru: "Колода карточек (Stack)", uz: "Karta kolodasi (Stack)" },
        content: {
          openUiRef: "open-ui · 045",
          eyebrow: { ru: "CARD STACK", uz: "CARD STACK" },
          title: { ru: "Три причины выбрать наш подход", uz: "Bizning yondashuvni tanlashning uch sababi" },
          items: [
            {
              id: "fi-1",
              tag: { ru: "01 · СКОРОСТЬ", uz: "01 · TEZLIK" },
              title: { ru: "Запуск за считанные дни", uz: "Bir necha kunda ishga tushirish" },
              description: { ru: "Готовая модульная архитектура без лишних согласований.", uz: "Ortiqcha kechikishlarsiz tayyor modul arxitekturasi." },
            },
            {
              id: "fi-2",
              tag: { ru: "02 · КАЧЕСТВО", uz: "02 · SIFAT" },
              title: { ru: "Адаптивность на всех экранах", uz: "Barcha ekranlarga moslashuv" },
              description: { ru: "Точная настройка Desktop, Tablet и Mobile в одном интерфейсе.", uz: "Desktop, Tablet va Mobile uchun aniq sozlash." },
            },
            {
              id: "fi-3",
              tag: { ru: "03 · АВТОНОМНОСТЬ", uz: "03 · AVTONOMLIK" },
              title: { ru: "Выгрузка в чистый ZIP", uz: "Toza ZIP eksport" },
              description: { ru: "Статический сайт без привязки к платформе и серверам.", uz: "Serverga bog'liq bo'lmagan mustaqil statik sayt." },
            },
          ],
        },
        design: createDefaultDesign({ columns: 3, gap: 20, headingSize: 34 }),
      };
    case "tabs":
      return {
        id,
        type: "tabs",
        label: { ru: "Мульти-вкладки (Tabs)", uz: "Multi-tablar (Tabs)" },
        content: {
          openUiRef: "open-ui · 067/051",
          eyebrow: { ru: "MULTIGRAPH TABS", uz: "MULTIGRAPH TABS" },
          title: { ru: "Переключайтесь между режимами продукта", uz: "Mahsulot rejimlari o'rtasida almashing" },
          tabs: [
            {
              id: "tb-1",
              label: { ru: "Скорость", uz: "Tezlik" },
              badge: { ru: "CORE ENGINE", uz: "CORE ENGINE" },
              heading: { ru: "Мгновенная реакция на каждый клик и жест", uz: "Har bir bosishga bir zumda javob" },
              body: { ru: "Переключение с плавным переходом без рывков макета — по паттерну Ferrari Luce 067 и Aave 051.", uz: "Ferrari Luce 067 va Aave 051 namunalari bo'yicha silliq almashish." },
              metricValue: { ru: "60 FPS", uz: "60 FPS" },
              metricLabel: { ru: "плавность анимации", uz: "animatsiya silliqligi" },
            },
            {
              id: "tb-2",
              label: { ru: "Контроль", uz: "Nazorat" },
              badge: { ru: "DESIGN TOKENS", uz: "DESIGN TOKENS" },
              heading: { ru: "Единая система стилей для всех экранов", uz: "Barcha ekranlar uchun yagona stil tizimi" },
              body: { ru: "Меняйте палитру, отступы и адаптив Desktop/Tablet/Mobile в одном инспекторе.", uz: "Ranglar va oraliqlarni bitta inspektorda boshqaring." },
              metricValue: { ru: "100%", uz: "100%" },
              metricLabel: { ru: "автономный ZIP-экспорт", uz: "avtonom ZIP eksport" },
            },
          ],
        },
        design: createDefaultDesign({ sectionTheme: "muted", cardRadius: 12, buttonRadius: 999 }),
      };
    case "compare":
      return {
        id,
        type: "compare",
        label: { ru: "Сравнение (Slide Compare)", uz: "Taqqoslash (Compare)" },
        content: {
          openUiRef: "open-ui · 018",
          eyebrow: { ru: "SLIDE TO COMPARE", uz: "SLIDE TO COMPARE" },
          title: { ru: "Сравните подходы ползунком", uz: "Yondashuvlarni slayder bilan solishtiring" },
          compare: {
            leftLabel: { ru: "До", uz: "Oldin" },
            rightLabel: { ru: "После", uz: "Keyin" },
            leftTitle: { ru: "Шаблонная ручная сборка", uz: "Shablonli qo'lda yig'ish" },
            rightTitle: { ru: "Сборка на Open UI блоках", uz: "Open UI bloklarida yig'ish" },
            leftPoints: [
              { ru: "Две недели на базовую вёрстку", uz: "Asosiy verstka uchun ikki hafta" },
              { ru: "Разрозненные отступы и стили", uz: "Tarqoq oraliqlar va stillar" },
              { ru: "Нет перевода RU / UZ", uz: "RU / UZ tarjimasi yo'q" },
            ],
            rightPoints: [
              { ru: "Готовый прототип за один вечер", uz: "Bir kechada tayyor prototip" },
              { ru: "DevTools-контроль всех расстояний", uz: "Barcha oraliqlarning DevTools nazorati" },
              { ru: "Двуязычный автономный ZIP в 1 клик", uz: "1 bosishda ikki tilli avtonom ZIP" },
            ],
          },
        },
        design: createDefaultDesign({ cardRadius: 14, buttonRadius: 999 }),
      };
    case "feed":
      return {
        id,
        type: "feed",
        label: { ru: "Лента и витрина (Sheet)", uz: "Lenta va vitrina (Sheet)" },
        content: {
          openUiRef: "open-ui · 069",
          eyebrow: { ru: "КАТАЛОГ / ЛЕНТА", uz: "KATALOG / LENTA" },
          title: { ru: "Актуальные записи", uz: "Dolzarb yozuvlar" },
          feedCategoryFilter: "all",
          feedLimit: 6,
        },
        design: createDefaultDesign({ columns: 3, gap: 24, headingSize: 34 }),
      };
    case "stats":
      return {
        id,
        type: "stats",
        label: { ru: "Метрики (Timeline Stats)", uz: "Ko'rsatkichlar (Stats)" },
        content: {
          openUiRef: "open-ui · 035",
          eyebrow: { ru: "TIMELINE & METRICS", uz: "TIMELINE & METRICS" },
          title: { ru: "Измеримые результаты", uz: "O'lchanadigan natijalar" },
          stats: [
            { id: "st-1", value: { ru: "98%", uz: "98%" }, label: { ru: "Довольных клиентов", uz: "Mamnun mijozlar" }, note: { ru: "По опросам 2026 года", uz: "2026-yil so'rovlariga ko'ra" } },
            { id: "st-2", value: { ru: "2.4x", uz: "2.4x" }, label: { ru: "Рост скорости запуска", uz: "Ishga tushirish tezligi" }, note: { ru: "По сравнению с прошлым годом", uz: "O'tgan yilga nisbatan" } },
            { id: "st-3", value: { ru: "24/7", uz: "24/7" }, label: { ru: "Поддержка команд", uz: "Jamoalarni qo'llab-quvvatlash" }, note: { ru: "Средний ответ за 12 минут", uz: "O'rtacha javob 12 daqiqa" } },
          ],
        },
        design: createDefaultDesign({ columns: 3, gap: 20, headingSize: 32 }),
      };
    case "pricing":
      return {
        id,
        type: "pricing",
        label: { ru: "Тарифы (Billing Pill)", uz: "Tariflar (Billing Pill)" },
        content: {
          openUiRef: "open-ui · 051",
          eyebrow: { ru: "ТАРИФЫ", uz: "TARIFLAR" },
          title: { ru: "Выберите подходящий план", uz: "Mos rejani tanlang" },
          tiers: [
            {
              id: "pr-1",
              name: { ru: "Старт", uz: "Start" },
              price: { ru: "4 500 000 UZS", uz: "4 500 000 UZS" },
              period: { ru: "в месяц", uz: "oyiga" },
              description: { ru: "Базовый запуск для малого бизнеса.", uz: "Kichik biznes uchun asosiy ishga tushirish." },
              ctaLabel: { ru: "Выбрать", uz: "Tanlash" },
              features: [{ ru: "До 5 страниц", uz: "5 tagacha sahifa" }, { ru: "RU / UZ локализация", uz: "RU / UZ lokalizatsiya" }],
            },
            {
              id: "pr-2",
              name: { ru: "Бизнес", uz: "Biznes" },
              price: { ru: "11 900 000 UZS", uz: "11 900 000 UZS" },
              period: { ru: "в месяц", uz: "oyiga" },
              highlighted: true,
              description: { ru: "Полный комплект с каталогом и SEO.", uz: "Katalog va SEO bilan to'liq to'plam." },
              ctaLabel: { ru: "Заказать", uz: "Buyurtma" },
              features: [{ ru: "Неограниченно записей", uz: "Cheksiz yozuvlar" }, { ru: "Адаптивный дизайн", uz: "Moslashuvchan dizayn" }],
            },
          ],
        },
        design: createDefaultDesign({ columns: 2, gap: 24, headingSize: 34 }),
      };
    case "testimonials":
      return {
        id,
        type: "testimonials",
        label: { ru: "Отзывы (3D Tilt Deck)", uz: "Sharhlar (3D Tilt)" },
        content: {
          openUiRef: "open-ui · 053",
          eyebrow: { ru: "ОТЗЫВЫ", uz: "SHARHLAR" },
          title: { ru: "Опыт наших клиентов", uz: "Mijozlarimiz tajribasi" },
          testimonials: [
            {
              id: "tm-1",
              quote: { ru: "Собрали и выгрузили корпоративный портал за один вечер без привлечения отдельной студии.", uz: "Alohida studiyani jalb qilmasdan bir kechada korporativ portalni yig'ib eksport qildik." },
              author: { ru: "Азизбек Назаров", uz: "Azizbek Nazarov" },
              role: { ru: "Операционный директор", uz: "Operatsion direktor" },
              company: { ru: "SilkWay Group", uz: "SilkWay Group" },
            },
            {
              id: "tm-2",
              quote: { ru: "Новые интерактивные блоки Open UI выглядят на голову выше стандартных конструкторов.", uz: "Yangi Open UI interaktiv bloklari oddiy konstruktorlardan ancha ustun ko'rinadi." },
              author: { ru: "Дилноза Умарова", uz: "Dilnoza Umarova" },
              role: { ru: "Дизайн-лид", uz: "Dizayn-lid" },
              company: { ru: "Tashkent Digital", uz: "Tashkent Digital" },
            },
          ],
        },
        design: createDefaultDesign({ columns: 2, gap: 24, headingSize: 32 }),
      };
    case "faq":
      return {
        id,
        type: "faq",
        label: { ru: "Вопросы (Accordion FAQ)", uz: "Savollar (Accordion)" },
        content: {
          openUiRef: "open-ui · 004",
          eyebrow: { ru: "FAQ · ACCORDION", uz: "FAQ · ACCORDION" },
          title: { ru: "Ответы на частые вопросы", uz: "Ko'p so'raladigan savollar" },
          faqs: [
            {
              id: "faq-1",
              question: { ru: "Можно ли выгрузить сайт без привязки к платформе?", uz: "Saytni platformasiz eksport qilish mumkinmi?" },
              answer: { ru: "Да, нажмите «Экспорт ZIP» — вы получите чистые HTML, CSS, JS и все .webp-изображения.", uz: "Ha, «ZIP eksport» tugmasini bosing — toza HTML, CSS, JS va barcha .webp rasmlarni olasiz." },
            },
            {
              id: "faq-2",
              question: { ru: "Работают ли интерактивные блоки в мобильной версии?", uz: "Interaktiv bloklar mobil versiyada ishlaydimi?" },
              answer: { ru: "Все 12 блоков Open UI адаптивны и поддерживают отдельные стили для Tablet и Mobile.", uz: "Barcha 12 ta Open UI bloki Tablet va Mobile uchun alohida stillarni qo'llab-quvvatlaydi." },
            },
          ],
        },
        design: createDefaultDesign({ cardRadius: 10 }),
      };
    case "cta":
      return {
        id,
        type: "cta",
        label: { ru: "CTA (3D Card Reveal)", uz: "CTA (3D Card Reveal)" },
        content: {
          openUiRef: "open-ui · 087",
          eyebrow: { ru: "ГОТОВЫ НАЧАТЬ?", uz: "BOSHLASHGA TAYYORMISIZ?" },
          title: { ru: "Запустите обновлённый сайт уже на этой неделе", uz: "Yangilangan saytni shu haftaning o'zida ishga tushiring" },
          subtitle: { ru: "Оставьте заявку — мы подготовим расчёт и прототип за 24 часа.", uz: "Ariza qoldiring — 24 soat ichida hisob-kitob va prototip tayyorlaymiz." },
          primaryCta: { ru: "Оставить заявку", uz: "Ariza qoldirish" },
          primaryCtaHref: "#",
        },
        design: createDefaultDesign({ sectionTheme: "dark", alignX: "center", headingSize: 36 }),
      };
    case "footer":
      return {
        id,
        type: "footer",
        label: { ru: "Подвал (Dia Mesh Footer)", uz: "Podval (Dia Mesh)" },
        content: {
          openUiRef: "open-ui · 081",
          footerCopyright: { ru: "© 2026 Ваша компания", uz: "© 2026 Sizning kompaniyangiz" },
          footerNote: { ru: "Ташкент, Узбекистан · info@example.uz", uz: "Toshkent, O'zbekiston · info@example.uz" },
          footerLinks: [{ label: { ru: "Главная", uz: "Bosh sahifa" }, href: "index.html" }],
        },
        design: createDefaultDesign({ sectionTheme: "dark", paddingTop: 36, paddingBottom: 24 }),
      };
    case "command-palette":
      return {
        id,
        type: "command-palette",
        label: { ru: "Командная палитра (⌘K)", uz: "Buyruqlar palitrasi (⌘K)" },
        content: {
          sourceBadge: "namethatui",
          openUiRef: "namethatui · Command Palette",
          eyebrow: { ru: "COMMAND PALETTE · ⌘K", uz: "COMMAND PALETTE · ⌘K" },
          title: {
            ru: "Мгновенная навигация по командам",
            uz: "Buyruqlar bo'ylab tezkor navigatsiya",
          },
          subtitle: {
            ru: "Начните вводить запрос, чтобы отфильтровать действия, страницы и горячие клавиши.",
            uz: "Amallar, sahifalar va yorliqlarni filtrlash uchun so'rov kiriting.",
          },
          commandPlaceholder: {
            ru: "Поиск команды или раздела...",
            uz: "Buyruq yoki bo'limni qidirish...",
          },
          commands: [
            {
              id: "cmd-1",
              group: { ru: "Навигация", uz: "Navigatsiya" },
              label: { ru: "Открыть каталог товаров", uz: "Mahsulotlar katalogini ochish" },
              shortcut: "G C",
            },
            {
              id: "cmd-2",
              group: { ru: "Навигация", uz: "Navigatsiya" },
              label: { ru: "Перейти к новостям и статьям", uz: "Yangiliklar va maqolalarga o'tish" },
              shortcut: "G N",
            },
            {
              id: "cmd-3",
              group: { ru: "Действия", uz: "Amallar" },
              label: { ru: "Создать новую страницу", uz: "Yangi sahifa yaratish" },
              shortcut: "⌘ N",
            },
            {
              id: "cmd-4",
              group: { ru: "Действия", uz: "Amallar" },
              label: { ru: "Экспортировать сайт в ZIP", uz: "Saytni ZIP formatda eksport qilish" },
              shortcut: "⌘ E",
            },
            {
              id: "cmd-5",
              group: { ru: "Язык", uz: "Til" },
              label: { ru: "Переключить язык RU / UZ", uz: "RU / UZ tilini almashtirish" },
              shortcut: "⌘ L",
            },
          ],
        },
        design: createDefaultDesign({
          sectionTheme: "muted",
          cardRadius: 14,
          paddingTop: 56,
          paddingBottom: 56,
        }),
      };
    case "carousel":
      return {
        id,
        type: "carousel",
        label: { ru: "Карусель слайдов (Dots)", uz: "Slaydlar karuseli (Dots)" },
        content: {
          sourceBadge: "namethatui",
          openUiRef: "namethatui · Carousel & Dots",
          eyebrow: { ru: "CAROUSEL & PAGINATION DOTS", uz: "CAROUSEL & PAGINATION DOTS" },
          title: {
            ru: "Ключевые проекты и кейсы",
            uz: "Asosiy loyihalar va keyslar",
          },
          slides: [
            {
              id: "sld-1",
              tag: { ru: "01 · МЕДИА", uz: "01 · MEDIA" },
              title: {
                ru: "Городской портал «Тошкент Хроника»",
                uz: "«Toshkent Xronika» shahar portali",
              },
              description: {
                ru: "Модульная редакционная сетка, быстрый просмотр материалов и двуязычный архив RU/UZ.",
                uz: "Modulli tahririyat tarmog'i, materiallarni tezkor ko'rish va RU/UZ arxivi.",
              },
              imageUrl: mediaUrl("news-tashkent-metro"),
            },
            {
              id: "sld-2",
              tag: { ru: "02 · E-COMMERCE", uz: "02 · E-COMMERCE" },
              title: {
                ru: "Витрина электроники Qadam Tech",
                uz: "Qadam Tech elektronika vitrinasi",
              },
              description: {
                ru: "Карточки товаров с ценами в UZS, фильтрация по категориям и сравнение характеристик.",
                uz: "UZS narxli mahsulot kartalari, toifa filtrlari va xususiyatlarni taqqoslash.",
              },
              imageUrl: mediaUrl("shop-audio-studio"),
            },
            {
              id: "sld-3",
              tag: { ru: "03 · B2B ЛОГИСТИКА", uz: "03 · B2B LOGISTIKA" },
              title: {
                ru: "Корпоративная платформа Atlas Logistics",
                uz: "Atlas Logistics korporativ platformasi",
              },
              description: {
                ru: "Интерактивные маршруты, KPI-метрики и мгновенная выгрузка автономной версии.",
                uz: "Interaktiv yo'nalishlar, KPI ko'rsatkichlari va avtonom versiya eksporti.",
              },
              imageUrl: mediaUrl("corporate-logistics-hub"),
            },
          ],
        },
        design: createDefaultDesign({
          cardRadius: 16,
          buttonRadius: 999,
          gap: 24,
          paddingTop: 56,
          paddingBottom: 56,
        }),
      };
    case "dock":
      return {
        id,
        type: "dock",
        label: { ru: "Плавающий Dock + Popover", uz: "Suzuvchi Dock + Popover" },
        content: {
          sourceBadge: "namethatui",
          openUiRef: "namethatui · Dock + Popover",
          eyebrow: { ru: "DOCK & POPOVER", uz: "DOCK & POPOVER" },
          title: {
            ru: "Панель быстрого доступа",
            uz: "Tezkor kirish paneli",
          },
          subtitle: {
            ru: "Нажмите на любую иконку в доке, чтобы открыть контекстное окно Popover с деталями.",
            uz: "Tafsilotlar bilan Popover oynasini ochish uchun dokdagi istalgan belgini bosing.",
          },
          dockItems: [
            {
              id: "dk-mail",
              icon: "✉",
              label: { ru: "Входящие", uz: "Kiruvchi" },
              popoverTitle: { ru: "Новые заявки", uz: "Yangi arizalar" },
              popoverBody: {
                ru: "3 запроса от корпоративных клиентов ждут ответа менеджера.",
                uz: "3 ta korporativ mijoz so'rovi menejer javobini kutmoqda.",
              },
              badgeCount: 3,
            },
            {
              id: "dk-layers",
              icon: "❖",
              label: { ru: "Блоки", uz: "Bloklar" },
              popoverTitle: { ru: "Библиотека секций", uz: "Bo'limlar kutubxonasi" },
              popoverBody: {
                ru: "Объединяйте 21st.dev, open-ui и namethatui на одном холсте.",
                uz: "21st.dev, open-ui va namethatui bloklarini bitta holstda birlashtiring.",
              },
            },
            {
              id: "dk-globe",
              icon: "◎",
              label: { ru: "RU / UZ", uz: "RU / UZ" },
              popoverTitle: { ru: "Локализация", uz: "Lokalizatsiya" },
              popoverBody: {
                ru: "Мгновенный перевод блоков и записей с индикаторами полноты.",
                uz: "To'liqlik ko'rsatkichlari bilan bloklarni bir zumda tarjima qilish.",
              },
            },
            {
              id: "dk-chart",
              icon: "▲",
              label: { ru: "Аналитика", uz: "Tahlil" },
              popoverTitle: { ru: "Конверсия за неделю", uz: "Haftalik konversiya" },
              popoverBody: {
                ru: "Рост заявок с мобильных устройств на +28% после адаптива.",
                uz: "Moslashuvdan keyin mobil qurilmalardan arizalar +28% ga oshdi.",
              },
              badgeCount: 1,
            },
            {
              id: "dk-zip",
              icon: "↓",
              label: { ru: "Экспорт", uz: "Eksport" },
              popoverTitle: { ru: "Автономный ZIP", uz: "Avtonom ZIP" },
              popoverBody: {
                ru: "HTML, CSS, JS и сжатые .webp-изображения без привязки к бэкенду.",
                uz: "Bekkendsiz HTML, CSS, JS va siqilgan .webp rasmlar.",
              },
            },
          ],
        },
        design: createDefaultDesign({
          sectionTheme: "muted",
          alignX: "center",
          cardRadius: 18,
          buttonRadius: 14,
          paddingTop: 64,
          paddingBottom: 64,
        }),
      };
    case "breadcrumb":
      return {
        id,
        type: "breadcrumb",
        label: { ru: "Хлебные крошки (...)", uz: "Yo'l ko'rsatkich (...)" },
        content: {
          sourceBadge: "namethatui",
          openUiRef: "namethatui · Breadcrumb",
          primaryCta: { ru: "Назад в каталог", uz: "Katalogga qaytish" },
          primaryCtaHref: "#feed",
          breadcrumbs: [
            { id: "bc-1", label: { ru: "Главная", uz: "Bosh sahifa" }, href: "index.html" },
            { id: "bc-2", label: { ru: "Каталог", uz: "Katalog" }, href: "#feed" },
            { id: "bc-3", label: { ru: "Электроника", uz: "Elektronika" }, href: "#feed" },
            { id: "bc-4", label: { ru: "Аудиосистемы", uz: "Audio tizimlar" }, href: "#feed" },
            { id: "bc-5", label: { ru: "Qadam Pro ANC", uz: "Qadam Pro ANC" } },
          ],
        },
        design: createDefaultDesign({
          paddingTop: 18,
          paddingBottom: 18,
          paddingX: 28,
          borderWidth: 1,
          borderColor: "#E2E8F0",
          buttonRadius: 999,
        }),
      };
    case "liquid-glass":
      return {
        id,
        type: "liquid-glass",
        label: { ru: "Liquid Glass карточка", uz: "Liquid Glass karta" },
        content: {
          sourceBadge: "namethatui",
          openUiRef: "namethatui · Liquid Glass",
          eyebrow: { ru: "LIQUID GLASS · NAME THAT VIBE", uz: "LIQUID GLASS · NAME THAT VIBE" },
          title: {
            ru: "Ощущение глубины и чистого света",
            uz: "Chuqurlik va sof yorug'lik hissi",
          },
          subtitle: {
            ru: "Полупрозрачный адаптивный материал с размытием фона, зеркальной кромкой и мягкой тенью — готов к экспорту в ZIP.",
            uz: "Orqa fonni xiralashtiruvchi, yaltiroq qirrali va yumshoq soyali shisha material — ZIP eksportga tayyor.",
          },
          glassPills: [
            { ru: "blur(22px)", uz: "blur(22px)" },
            { ru: "saturate(180%)", uz: "saturate(180%)" },
            { ru: "specular edge", uz: "specular edge" },
          ],
          primaryCta: { ru: "Попробовать в деле", uz: "Amalda sinab ko'rish" },
          primaryCtaHref: "#cta",
        },
        design: createDefaultDesign({
          alignX: "center",
          cardRadius: 24,
          buttonRadius: 999,
          headingSize: 38,
          paddingTop: 72,
          paddingBottom: 72,
        }),
      };
  }
}
