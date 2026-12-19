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
      ru: "Газетная модульная сетка с антиквой, рубрикатором и редакционной лентой статей.",
      uz: "Antikva shriftli gazeta tarmog'i, ruknlar va tahririyat maqolalari lentasi.",
    },
    swatches: ["#FBF9F5", "#141413", "#B91C1C"],
    fontNote: "Newsreader + Manrope",
  },
  {
    id: "shop",
    name: { ru: "Qadam Tech", uz: "Qadam Tech" },
    niche: { ru: "Интернет-магазин (UZS)", uz: "Onlayn do'kon (UZS)" },
    description: {
      ru: "Чистый коммерческий минимализм с каталогом товаров, бейджами и ценниками в UZS.",
      uz: "Tovarlar katalogi, nishonlar va UZS narxlari bilan toza e-commerce dizayn.",
    },
    swatches: ["#FFFFFF", "#111827", "#0F766E"],
    fontNote: "Manrope + IBM Plex Mono",
  },
  {
    id: "business",
    name: { ru: "Vektor Studio", uz: "Vektor Studio" },
    niche: { ru: "Бизнес-лендинг", uz: "Biznes-lending" },
    description: {
      ru: "Смелая швейцарская типографика, контрастные акценты, тарифы и отзывы клиентов.",
      uz: "Jasur Shveytsariya tipografikasi, kontrastli aksentlar, tariflar va sharhlar.",
    },
    swatches: ["#F8F8F6", "#0A0A0A", "#EA580C"],
    fontNote: "Manrope Bold + Mono",
  },
  {
    id: "corporate",
    name: { ru: "Atlas Logistics", uz: "Atlas Logistics" },
    niche: { ru: "Корпоративный B2B", uz: "Korporativ B2B" },
    description: {
      ru: "Сдержанный строгий B2B-стиль для логистики и услуг с SLA-метриками и кейсами.",
      uz: "Logistika va xizmatlar uchun qat'iy B2B uslubi, SLA ko'rsatkichlari va keyslar.",
    },
    swatches: ["#F4F6F9", "#0F172A", "#1D4ED8"],
    fontNote: "Manrope + IBM Plex Mono",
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
            id: "blk-news-hero",
            type: "hero",
            label: { ru: "Редакционный выпуск", uz: "Tahririyat soni" },
            content: {
              eyebrow: { ru: "ВЫПУСК № 48 · ТАШКЕНТ", uz: "48-SON · TOSHKENT" },
              title: {
                ru: "Главные события города, экономики и технологий — без шума",
                uz: "Shahar, iqtisodiyot va texnologiyalarning asosiy voqealari — shovqinsiz",
              },
              subtitle: {
                ru: "Ежедневные репортажи, разборы реформ и интервью с архитекторами и предпринимателями Узбекистана.",
                uz: "Kundalik reportajlar, islohotlar tahlili hamda O'zbekiston me'morlari va tadbirkorlari bilan suhbatlar.",
              },
              primaryCta: { ru: "Читать выпуск", uz: "Sonni o'qish" },
              primaryCtaHref: "#feed",
              secondaryCta: { ru: "Подписаться на дайджест", uz: "Dayjestga obuna" },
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
            label: { ru: "Лента статей", uz: "Maqolalar lentasi" },
            content: {
              eyebrow: { ru: "СВЕЖИЕ МАТЕРИАЛЫ", uz: "SO'NGGI MATERIALLAR" },
              title: { ru: "Редакционная лента", uz: "Tahririyat lentasi" },
              subtitle: {
                ru: "Фильтруйте материалы по рубрикам — все статьи синхронизируются с Мини-CMS.",
                uz: "Materiallarni ruknlar bo'yicha saralang — barcha maqolalar Mini-CMS bilan bog'langan.",
              },
              feedCategoryFilter: "all",
              feedLimit: 6,
            },
            design: createDefaultDesign({
              columns: 3,
              gap: 24,
              cardRadius: 2,
              buttonRadius: 2,
              headingFont: "serif",
              headingSize: 34,
              sectionTheme: "inherit",
            }),
          },
          {
            id: "blk-news-cta",
            type: "cta",
            label: { ru: "Подписка на дайджест", uz: "Dayjestga obuna" },
            content: {
              eyebrow: { ru: "УТРЕННИЙ ДАЙДЖЕСТ", uz: "ERTALABKI DAYJEST" },
              title: {
                ru: "Пять главных материалов недели — каждую пятницу в 09:00",
                uz: "Haftaning beshta muhim materiali — har juma soat 09:00 da",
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
              buttonRadius: 2,
              paddingTop: 56,
              paddingBottom: 56,
            }),
          },
          {
            id: "blk-news-footer",
            type: "footer",
            label: { ru: "Подвал редакции", uz: "Tahririyat podvali" },
            content: {
              footerCopyright: {
                ru: "© 2026 Тошкент Хроника. Все права защищены.",
                uz: "© 2026 Toshkent Xronika. Barcha huquqlar himoyalangan.",
              },
              footerNote: {
                ru: "Ташкент, ул. Тараса Шевченко, 24 · Редакция: desk@toshkentxronika.uz",
                uz: "Toshkent, Taras Shevchenko ko'chasi, 24 · Tahririyat: desk@toshkentxronika.uz",
              },
              footerLinks: [
                { label: { ru: "Главная", uz: "Bosh sahifa" }, href: "index.html" },
                { label: { ru: "О редакции", uz: "Tahririyat haqida" }, href: "about.html" },
              ],
            },
            design: createDefaultDesign({
              sectionTheme: "muted",
              paddingTop: 36,
              paddingBottom: 36,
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
            id: "blk-shop-hero",
            type: "hero",
            label: { ru: "Витрина магазина", uz: "Do'kon vitrinasi" },
            content: {
              eyebrow: { ru: "ОФИЦИАЛЬНАЯ ГАРАНТИЯ · ДОСТАВКА ЗА 3 ЧАСА", uz: "RASMIY KAFOLAT · 3 SOATDA YETKAZIB BERISH" },
              title: {
                ru: "Техника, которая работает тихо, быстро и без лишних деталей",
                uz: "Sokin, tezkor va ortiqcha detalsiz ishlaydigan texnika",
              },
              subtitle: {
                ru: "Подборка проверенных наушников, ноутбуков и часов с прозрачными ценами в UZS и рассрочкой 0%.",
                uz: "Shaffof UZS narxlari va 0% muddatli to'lov bilan sinalgan quloqchin, noutbuk va soatlar to'plami.",
              },
              primaryCta: { ru: "Смотреть каталог", uz: "Katalogni ko'rish" },
              primaryCtaHref: "#feed",
              secondaryCta: { ru: "Условия доставки", uz: "Yetkazib berish shartlari" },
              secondaryCtaHref: "#features",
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
            label: { ru: "Каталог товаров (UZS)", uz: "Mahsulotlar katalogi (UZS)" },
            content: {
              eyebrow: { ru: "ВИТРИНА ТОВАРОВ", uz: "MAHSULOTLAR VITRINASI" },
              title: { ru: "Актуальные модели в наличии", uz: "Sotuvdagi dolzarb modellar" },
              subtitle: {
                ru: "Цены указаны в узбекских сумах (UZS). Выберите категорию для быстрой фильтрации.",
                uz: "Narxlar o'zbek so'mida (UZS) ko'rsatilgan. Tezkor saralash uchun toifani tanlang.",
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
            id: "blk-shop-features",
            type: "features",
            label: { ru: "Преимущества сервиса", uz: "Servis afzalliklari" },
            content: {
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
              sectionTheme: "muted",
              columns: 3,
              gap: 20,
              cardRadius: 14,
              headingSize: 32,
            }),
          },
          {
            id: "blk-shop-footer",
            type: "footer",
            label: { ru: "Подвал магазина", uz: "Do'kon podvali" },
            content: {
              footerCopyright: {
                ru: "© 2026 Qadam Tech. Интернет-магазин электроники.",
                uz: "© 2026 Qadam Tech. Elektronika onlayn do'koni.",
              },
              footerNote: {
                ru: "Шоурум: Ташкент, Ц-1, ул. Шахрисабзская, 12 · +998 (71) 200-44-10",
                uz: "Shourum: Toshkent, M-1, Shahrisabz ko'chasi, 12 · +998 (71) 200-44-10",
              },
              footerLinks: [
                { label: { ru: "Каталог", uz: "Katalog" }, href: "index.html" },
              ],
            },
            design: createDefaultDesign({
              sectionTheme: "dark",
              paddingTop: 40,
              paddingBottom: 40,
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
            id: "blk-biz-hero",
            type: "hero",
            label: { ru: "Швейцарский Hero", uz: "Shveytsariya Hero" },
            content: {
              eyebrow: { ru: "VEKTOR STUDIO · ТАШКЕНТ / АЛМАТЫ", uz: "VEKTOR STUDIO · TOSHKENT / OLMOTA" },
              title: {
                ru: "Проектируем сайты и SaaS-продукты, которые продают без лишнего декора",
                uz: "Ortiqcha bezaksiz sotadigan saytlar va SaaS-mahsulotlarni loyihalaymiz",
              },
              subtitle: {
                ru: "Чёткая архитектура, измеримая конверсия и запуск на продакшн за 4 недели фиксированными спринтами.",
                uz: "Aniq arxitektura, o'lchanadigan konversiya va 4 hafta ichida belgilangan sprintlarda ishga tushirish.",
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
            id: "blk-biz-pricing",
            type: "pricing",
            label: { ru: "Тарифы спринтов", uz: "Sprint tariflari" },
            content: {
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
            label: { ru: "Отзывы клиентов", uz: "Mijozlar fikrlari" },
            content: {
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
              cardRadius: 4,
              headingSize: 32,
            }),
          },
          {
            id: "blk-biz-footer",
            type: "footer",
            label: { ru: "Подвал", uz: "Podval" },
            content: {
              footerCopyright: { ru: "© 2026 Vektor Studio", uz: "© 2026 Vektor Studio" },
              footerNote: { ru: "hello@vektor.uz · Telegram: @vektor_studio", uz: "hello@vektor.uz · Telegram: @vektor_studio" },
              footerLinks: [{ label: { ru: "Главная", uz: "Bosh sahifa" }, href: "index.html" }],
            },
            design: createDefaultDesign({ sectionTheme: "dark", paddingTop: 36, paddingBottom: 36 }),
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
            id: "blk-corp-hero",
            type: "hero",
            label: { ru: "Корпоративный Hero", uz: "Korporativ Hero" },
            content: {
              eyebrow: { ru: "ATLAS LOGISTICS · ISO 9001:2015", uz: "ATLAS LOGISTICS · ISO 9001:2015" },
              title: {
                ru: "Международная логистика и ВЭД с гарантированным SLA",
                uz: "Kafolatlangan SLA bilan xalqaro logistika va tashqi savdo",
              },
              subtitle: {
                ru: "Доставляем промышленные грузы между Узбекистаном, Китаем, Турцией и ЕС с полным таможенным сопровождением.",
                uz: "O'zbekiston, Xitoy, Turkiya va Yevropa o'rtasida to'liq bojxona hamrohligi bilan sanoat yuklarini yetkazamiz.",
              },
              primaryCta: { ru: "Рассчитать ставку", uz: "Tarifni hisoblash" },
              primaryCtaHref: "#cta",
              secondaryCta: { ru: "Наши направления", uz: "Yo'nalishlarimiz" },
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
            label: { ru: "Ключевые показатели", uz: "Asosiy ko'rsatkichlar" },
            content: {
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
            id: "blk-corp-feed",
            type: "feed",
            label: { ru: "Новости и маршруты", uz: "Yangiliklar va yo'nalishlar" },
            content: {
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
            id: "blk-corp-footer",
            type: "footer",
            label: { ru: "Корпоративный подвал", uz: "Korporativ podval" },
            content: {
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
            design: createDefaultDesign({ sectionTheme: "dark", paddingTop: 36, paddingBottom: 36 }),
          },
        ],
      },
    ],
  };
}

export interface BlockCatalogItem {
  type: Exclude<BlockType, "chrome">;
  name: { ru: string; uz: string };
  description: { ru: string; uz: string };
}

export const BLOCK_CATALOG: BlockCatalogItem[] = [
  {
    type: "hero",
    name: { ru: "Обложка (Hero)", uz: "Muqova (Hero)" },
    description: { ru: "Заголовок, оффер, 2 кнопки и фото", uz: "Sarlavha, taklif, 2 tugma va rasm" },
  },
  {
    type: "features",
    name: { ru: "Преимущества (Сетка)", uz: "Afzalliklar (Tarmoq)" },
    description: { ru: "Карточки с тегами и описаниями (1–4 колонки)", uz: "Teg va tavsifli kartalar (1–4 ustun)" },
  },
  {
    type: "feed",
    name: { ru: "Лента записей CMS", uz: "CMS yozuvlar lentasi" },
    description: { ru: "Динамический вывод статей или товаров с фильтром", uz: "Maqola yoki tovarlarni filtr bilan chiqarish" },
  },
  {
    type: "stats",
    name: { ru: "Показатели и цифры", uz: "Ko'rsatkichlar va raqamlar" },
    description: { ru: "Ключевые метрики компании в моноширинном стиле", uz: "Kompaniyaning asosiy ko'rsatkichlari" },
  },
  {
    type: "pricing",
    name: { ru: "Тарифы и планы", uz: "Tariflar va rejalar" },
    description: { ru: "Сравнение пакетов услуг с ценами в UZS", uz: "UZS narxlari bilan paketlarni taqqoslash" },
  },
  {
    type: "testimonials",
    name: { ru: "Отзывы клиентов", uz: "Mijozlar sharhlari" },
    description: { ru: "Цитаты клиентов с должностью и компанией", uz: "Lavozim va kompaniya bilan mijoz iqtiboslari" },
  },
  {
    type: "cta",
    name: { ru: "Призыв к действию (CTA)", uz: "Harakatga chaqiruv (CTA)" },
    description: { ru: "Контрастная секция с кнопкой захвата", uz: "Kontrastli bo'lim va asosiy tugma" },
  },
  {
    type: "footer",
    name: { ru: "Подвал сайта (Footer)", uz: "Sayt podvali (Footer)" },
    description: { ru: "Копирайт, контакты и навигационные ссылки", uz: "Mualliflik huquqi, kontaktlar va havolalar" },
  },
];

export function createBlockFromCatalog(type: Exclude<BlockType, "chrome">): BlockInstance {
  const id = `blk-${type}-${Math.random().toString(36).slice(2, 8)}`;
  switch (type) {
    case "hero":
      return {
        id,
        type: "hero",
        label: { ru: "Обложка (Hero)", uz: "Muqova (Hero)" },
        content: {
          eyebrow: { ru: "НОВЫЙ РАЗДЕЛ", uz: "YANGI BO'LIM" },
          title: {
            ru: "Сильный заголовок с конкретным предложением",
            uz: "Aniq taklifga ega kuchli sarlavha",
          },
          subtitle: {
            ru: "Кликните по любому тексту на холсте, чтобы отредактировать его прямо на месте, или настройте вёрстку справа.",
            uz: "Joyida tahrirlash uchun holstdagi istalgan matnni bosing yoki o'ng panelda dizaynni sozlang.",
          },
          primaryCta: { ru: "Начать работу", uz: "Ishni boshlash" },
          primaryCtaHref: "#",
          secondaryCta: { ru: "Узнать больше", uz: "Batafsil" },
          secondaryCtaHref: "#",
          imageUrl: mediaUrl("business-swiss-grid"),
        },
        design: createDefaultDesign({ headingSize: 44, paddingTop: 64, paddingBottom: 64 }),
      };
    case "features":
      return {
        id,
        type: "features",
        label: { ru: "Преимущества", uz: "Afzalliklar" },
        content: {
          eyebrow: { ru: "ПРЕИМУЩЕСТВА", uz: "AFZALLIKLAR" },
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
    case "feed":
      return {
        id,
        type: "feed",
        label: { ru: "Лента записей CMS", uz: "CMS yozuvlar lentasi" },
        content: {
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
        label: { ru: "Показатели", uz: "Ko'rsatkichlar" },
        content: {
          eyebrow: { ru: "В ЦИФРАХ", uz: "RAQAMLARDA" },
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
        label: { ru: "Тарифы", uz: "Tariflar" },
        content: {
          eyebrow: { ru: "ТАРИФЫ", uz: "TARIFLAR" },
          title: { ru: "Выберите подходящий план", uz: "Mos rejani tanlang" },
          tiers: [
            {
              id: "pr-1",
              name: { ru: "Старт", uz: "Start" },
              price: { ru: "4 500 000 UZS", uz: "4 500 000 UZS" },
              period: { ru: "разово", uz: "bir martalik" },
              description: { ru: "Базовый запуск для малого бизнеса.", uz: "Kichik biznes uchun asosiy ishga tushirish." },
              ctaLabel: { ru: "Выбрать", uz: "Tanlash" },
              features: [{ ru: "До 5 страниц", uz: "5 tagacha sahifa" }, { ru: "RU / UZ локализация", uz: "RU / UZ lokalizatsiya" }],
            },
            {
              id: "pr-2",
              name: { ru: "Бизнес", uz: "Biznes" },
              price: { ru: "11 900 000 UZS", uz: "11 900 000 UZS" },
              period: { ru: "разово", uz: "bir martalik" },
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
        label: { ru: "Отзывы", uz: "Sharhlar" },
        content: {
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
          ],
        },
        design: createDefaultDesign({ columns: 2, gap: 24, headingSize: 32 }),
      };
    case "cta":
      return {
        id,
        type: "cta",
        label: { ru: "Призыв к действию", uz: "Harakatga chaqiruv" },
        content: {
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
        label: { ru: "Подвал сайта", uz: "Sayt podvali" },
        content: {
          footerCopyright: { ru: "© 2026 Ваша компания", uz: "© 2026 Sizning kompaniyangiz" },
          footerNote: { ru: "Ташкент, Узбекистан · info@example.uz", uz: "Toshkent, O'zbekiston · info@example.uz" },
          footerLinks: [{ label: { ru: "Главная", uz: "Bosh sahifa" }, href: "index.html" }],
        },
        design: createDefaultDesign({ sectionTheme: "dark", paddingTop: 36, paddingBottom: 36 }),
      };
  }
}
