# PLAN.md — Forma Studio (Конструктор сайтов и мини-CMS)

## 1. PRD (Product Requirements Document)

### 1.1 Цель продукта
**Forma Studio** — профессиональный визуальный конструктор многостраничных сайтов и мини-CMS на базе Next.js App Router, TypeScript и Tailwind CSS. Позволяет создавать сайты уровня Tilda / Elementor, управлять статьями и товарами (с ценами в UZS), импортировать готовые HTML+Tailwind секции из Chrome-расширения, вести контент на русском и узбекском языках (латиница) с помощью ИИ-перевода и выгружать полностью автономный многостраничный сайт в ZIP-архив.

### 1.2 Ключевые модули и требования
1. **Визуальный 3-колоночный редактор + Icon Rail**
   - 4 принципиально разных стартовых шаблона с реалистичным RU/UZ контентом (без Lorem Ipsum):
     1. *Тошкент Хроника* — новостной портал (газетная сетка с антиквой).
     2. *Qadam Tech* — интернет-магазин электроники и гаджетов с ценами в `UZS`.
     3. *Vektor Studio* — бизнес-лендинг (швейцарская типографика).
     4. *Atlas Logistics* — корпоративный B2B-сайт услуг.
   - Операции с блоками: добавление, удаление, дублирование, скрытие, Drag-and-Drop перемещение с акцентной линией вставки.
   - Предпросмотр брейкпоинтов: `Desktop (1280px)` / `Tablet (768px)` / `Mobile (390px)`.
   - Независимая прокрутка колёсиком мыши во всех трёх колонках (левая панель, центральный холст, правый инспектор).
   - История изменений Undo / Redo (`Ctrl+Z` / `Ctrl+Shift+Z`).
   - Гибридное редактирование: клик по тексту на холсте правит текст на месте, полные поля и стили — в правом инспекторе.
2. **Профессиональная панель вёрстки («Дизайн») + адаптивные стили**
   - Сворачиваемые аккордеоны: *Макет и размеры*, *Отступы* (с подсветкой зон padding/margin на холсте при изменении ползунков), *Скругление, рамки и тень*, *Фон и цвета*, *Типографика* + сброс стилей.
   - Адаптивные переопределения `responsive: { tablet?: Partial<...>, mobile?: Partial<...> }` с цветной плашкой активного брейкпоинта, точкой-индикатором у изменённых полей, кнопкой сброса брейкпоинта и выгрузкой в `@media (max-width: 1024px)` и `@media (max-width: 768px)`.
3. **Интеграция с Chrome-расширением**
   - API: `POST /api/blocks/import` (CORS + `OPTIONS`, опциональный токен `x-cms-token` / `Authorization: Bearer`, флаг `autoTranslate: true`), `GET /api/blocks/custom`, `DELETE /api/blocks/custom/[id]`.
   - Санитизация HTML, персистентное хранение из коробки (`data/studio-db.json`) + готовая SQL-схема `db/schema.sql` для Neon / Supabase.
   - Вкладка «Из Chrome» в левой панели: живое мини-превью, домен источника, категория, боковая шторка с Design Prompt, DnD на холст, редактирование `data-field` на RU/UZ, тумблер «Адаптировать под палитру сайта» и локальный runtime-компилятор Tailwind-классов.
4. **Медиабиблиотека и авто-сжатие WebP**
   - API: `POST /api/media/upload` (валидация типа и размера до 10 МБ, авто-ресайз до 1600px, конвертация в `.webp` через `sharp` в `public/uploads/`), `GET /api/media`, `DELETE /api/media/[filename]`, `GET /api/media/file/[filename]` (работа без 404 в `dev` и `start`).
   - Переиспользуемый `ImageUploader` (Drag-and-Drop, вкладки «Загруженные», «Встроенные», прямой URL) в инспекторе и в Мини-CMS.
5. **Мини-CMS (Записи и категории)**
   - Плотная таблица в стиле Linear (строки 44px, фильтры-таблетки категорий, бейджи `RU ✓ / UZ !`, цены в UZS в моноширинном шрифте) + правый Slide-over редактор на RU/UZ.
   - Адаптация сущностей под нишу (статьи vs товары с ценой в UZS и бейджем), управление категориями и живая фильтрация записей в блоке ленты на сайте.
6. **Мультиязычность RU / UZ и ИИ-перевод**
   - Полный перевод интерфейса студии и страниц сайта (`RU / UZ` латиница), индикаторы полноты перевода (`RU ✓ / UZ !`).
   - Серверный Route Handler `POST /api/ai/translate` (Gemini API + автоматический fallback на Groq API, ключи в `.env`).
7. **Экспорт в автономный ZIP-архив**
   - Модальное окно с проверкой локализации `RU / UZ`, списком файлов и выгрузкой: `index.html`, доп. страницы, `items/<slug>.html`, `styles.css` (стили ползунков, `@media`, скомпилированный Tailwind и бренд-адаптация Chrome-блоков), автономный `app.js` (переключатель `RU / UZ` и фильтрация категорий), папка `assets/` со всеми загруженными `.webp`-фото и переписанными путями.

---

## 2. SPEC (Техническая спецификация)

### 2.1 Стек технологий
- **Framework**: Next.js 15 (App Router), React 19, TypeScript (strict).
- **Styling**: Tailwind CSS v4 + CSS-переменные дизайн-системы.
- **Media Processing**: `sharp` (ресайз ≤ 1600px, WebP quality 82).
- **Archive Export**: `jszip`.
- **Icons**: `lucide-react`.
- **Persistence**: Локальное атомарное JSON-хранилище `data/studio-db.json` (из коробки, без внешних сервисов) + SQL-схема `db/schema.sql` для Neon / Supabase PostgreSQL.
- **Testing**: ESLint, `tsc --noEmit`, `next build`, Playwright E2E.

### 2.2 Структура проекта (`d:\Миша\15-00\forma-studio`)
- `db/schema.sql` — PostgreSQL-схема (Neon / Supabase).
- `src/app/layout.tsx`, `src/app/globals.css` — шрифты (`Manrope`, `IBM Plex Mono`, `Newsreader`), токены Carbon & Precision.
- `src/app/page.tsx` — главная страница студии.
- `src/app/api/media/upload/route.ts`, `src/app/api/media/route.ts`, `src/app/api/media/[filename]/route.ts`, `src/app/api/media/file/[filename]/route.ts` — медиабиблиотека.
- `src/app/api/blocks/import/route.ts`, `src/app/api/blocks/custom/route.ts`, `src/app/api/blocks/custom/[id]/route.ts` — API Chrome-расширения.
- `src/app/api/ai/translate/route.ts` — серверный ИИ-перевод (Gemini + Groq fallback).
- `src/types/studio.ts` — полная типобезопасная модель данных.
- `src/lib/i18n.ts` — словарь интерфейса студии `RU / UZ`.
- `src/lib/templates.ts` — 4 стартовых шаблона с богатым RU/UZ контентом.
- `src/lib/style-engine.ts` — вычисление эффективных стилей с учётом брейкпоинтов и генерация CSS (`@media (max-width: 1024px)` и `@media (max-width: 768px)`).
- `src/lib/tailwind-compiler.ts` — локальный runtime-компилятор Tailwind-классов для Chrome-блоков.
- `src/lib/sanitize.ts` — санитизация импортируемого HTML и парсинг `data-field`.
- `src/lib/export-zip.ts` — сборка автономного многостраничного ZIP-архива.
- `src/lib/server/db.ts` — локальная персистентная БД.
- `src/lib/server/translate.ts` — общая функция ИИ-перевода (используется и в `/api/ai/translate`, и в `/api/blocks/import` при `autoTranslate: true`).
- `src/components/studio/` — `StudioApp`, `IconRail`, `TopToolbar`, `LeftPanel`, `CanvasArea`, `BlockRenderer`, `RightInspector`, `DesignControls`, `ImageUploader`, `CmsView`, `CmsSlideOver`, `ExportModal`, `DesignPromptDrawer`.

### 2.3 API-контракты
- `POST /api/blocks/import`: CORS (`*`, `OPTIONS`), опциональная проверка `CMS_IMPORT_TOKEN` через `x-cms-token` или `Authorization: Bearer`. Принимает `{ name, category, sourceUrl, previewImage, html, designPrompt, fields: { ru, uz }, autoTranslate?: boolean }`. Возвращает `{ ok: true, block }`.
- `POST /api/media/upload`: `multipart/form-data` (`file`), проверка MIME (`image/png`, `image/jpeg`, `image/webp`, `image/avif`) и размера `≤ 10MB`, конвертация через `sharp` -> `public/uploads/<slug>-<ts>.webp`, возвращает `{ ok: true, file: { filename, url: "/api/media/file/...", width, height, size } }`.
- `POST /api/ai/translate`: принимает `{ sourceLang, targetLang, fields: Record<string, string>, context?: string }`, вызывает Gemini API (`GEMINI_API_KEY`), при ошибке/отсутствии ключа автоматически переключается на Groq API (`GROQ_API_KEY`).

---

## 3. DESIGN (Визуальная система без нейрослопа)

### 3.1 Принципы и палитра «Carbon & Precision»
- **Фон студии**: угольный `#0E0F11` (основная подложка и холст-велл), панели `#16181C`, возвышенные контролы `#1E2128`, тонкие чёткие границы `1px solid #272B33`.
- **Текст студии**: основной `#F3F4F6`, вторичный `#9CA3AF`, приглушённый `#6B7280`.
- **Акценты**:
  - Инженерный кобальт `#2563EB` (hover `#3B82F6`) — активные состояния, рамка выделения блока, линия вставки DnD, основные CTA.
  - Тёплый янтарь `#D97706` — индикаторы незаполненного перевода `UZ !` и плашка режима `Mobile ≤ 768px`.
  - Фиолетово-индиговый технический акцент `#6366F1` — плашка режима `Tablet ≤ 1024px`.
  - Изумрудный `#10B981` — индикатор `RU ✓ / UZ ✓` и подсветка зоны `padding` на холсте; янтарный — подсветка зоны `margin` на холсте.
- **Типографика студии**: `Manrope` (UI, идеальная кириллица и узбекская латиница) + `IBM Plex Mono` (`font-variant-numeric: tabular-nums` для всех px, %, цен UZS, брейкпоинтов).
- **Компоновка**:
  - Левый Icon Rail `48px` (режимы: Слои/Блоки, Chrome-блоки, Мини-CMS, Медиа, Шаблоны).
  - Верхняя полоса `48px`: выбор страницы, брейкпоинты (`1280 / 768 / 390`), `RU / UZ`, Undo/Redo, «Экспорт ZIP».
  - Левая панель `288px` с вкладками «Слои», «Блоки», «Из Chrome» (независимый скролл).
  - Центральный холст с тёмной подложкой `#0E0F11` и независимым скроллом, плавающим тулбаром блока и подсветкой зон отступов при работе с ползунками.
  - Правый инспектор `320px` (воздушная редакторская плотность Tilda/Framer, крупные сегмент-кнопки, независимый скролл).
- **4 непохожих стартовых шаблона**:
  1. *Новости* (`#FBF9F5`, `#141413`, `#B91C1C`, антиква `Newsreader` + `Manrope`, строгие газетные линейки).
  2. *Интернет-магазин UZS* (`#FFFFFF`, `#111827`, `#0F766E`, чистые карточки товаров, ценники `IBM Plex Mono`).
  3. *Бизнес-лендинг* (`#F8F8F6`, `#0A0A0A`, `#EA580C`, смелая швейцарская модульная сетка и крупный гротеск).
  4. *Корпоративный B2B* (`#F4F6F9`, `#0F172A`, `#1D4ED8`, сдержанная деловая строгость, метрики и услуги).

---

## 4. Пошаговый план реализации

### Шаг 1 — Инициализация, дизайн-система и визуальный каркас студии
- **1.1** Создать Next.js App Router проект в папке `forma-studio`, установить зависимости (`lucide-react`, `sharp`, `jszip`), настроить `tsconfig.json`, ESLint и `next.config.ts`.
- **1.2** Создать `PLAN.md`, `.env.example`, `.env` и `db/schema.sql` (Neon / Supabase).
- **1.3** Реализовать дизайн-систему Carbon & Precision (`globals.css`, шрифты `Manrope`, `IBM Plex Mono`, `Newsreader`), словарь локализации `RU / UZ` (`src/lib/i18n.ts`), полную модель типов (`src/types/studio.ts`) и 4 стартовых шаблона с реалистичным RU/UZ контентом (`src/lib/templates.ts`).
- **1.4** Сверстать 3-колоночную студию с левым Icon Rail (`48px`), верхней панелью (`48px`), левой панелью с 3 вкладками, центральным холстом с рендером блоков и правым инспектором (`320px`) с независимой прокруткой во всех трёх колонках.
- **1.5** Прогнать `npm run lint`, `npx tsc --noEmit`, `npm run build`, сделать первый коммит и отправить в GitHub через CLI.

### Шаг 2 — Drag-and-Drop, гибридное редактирование, Undo/Redo и инспектор «Дизайн»
- **2.1** Реализовать Drag-and-Drop (из библиотеки на холст и перестановка на холсте/в слоях) с линией вставки, плавающий тулбар блока, переключение брейкпоинтов (`1280 / 768 / 390`) и историю Undo/Redo (`Ctrl+Z` / `Ctrl+Shift+Z`).
- **2.2** Реализовать гибридное inline-редактирование текста на холсте с синхронизацией в RU/UZ и инспектор контента.
- **2.3** Реализовать все 5 аккордеонов панели «Дизайн» (Макет и размеры, Отступы с подсветкой padding/margin на холсте, Скругление/рамки/тень, Фон и цвета, Типографика + сброс).
- **2.4** Реализовать адаптивные переопределения (`responsive.tablet` / `responsive.mobile`), цветную плашку режима, точки-индикаторы на изменённых полях, сброс брейкпоинта и движок CSS-генерации (`src/lib/style-engine.ts`).
- **2.5** Проверить `lint`, `tsc --noEmit` и `build`.

### Шаг 3 — Медиабиблиотека и авто-сжатие в WebP (`sharp`)
- **3.1** Реализовать API `/api/media/upload`, `/api/media`, `/api/media/[filename]`, `/api/media/file/[filename]` с валидацией (до 10 МБ), авто-ресайзом до 1600px и конвертацией в `.webp`.
- **3.2** Создать `ImageUploader` (Drag-and-Drop, «Загруженные», «Встроенные», прямой URL) и встроить его в правый инспектор и вкладку «Медиа».
- **3.3** Проверить `lint`, `tsc --noEmit` и `build`.

### Шаг 4 — Интеграция с Chrome-расширением и runtime-компилятор Tailwind
- **4.1** Реализовать персистентное хранилище (`src/lib/server/db.ts`), санитизацию HTML (`src/lib/sanitize.ts`) и API `POST /api/blocks/import` (CORS + `OPTIONS`, опциональный токен, `autoTranslate: true`), `GET /api/blocks/custom`, `DELETE /api/blocks/custom/[id]`.
- **4.2** Реализовать локальный runtime-компилятор Tailwind-классов (`src/lib/tailwind-compiler.ts`) для точного рендера на холсте и оффлайн-экспорта.
- **4.3** Подключить вкладку «Из Chrome» в левой панели (мини-превью, домен, категория, боковая шторка Design Prompt), DnD на холст, редактирование `data-field` на RU/UZ и тумблер «Адаптировать под палитру сайта».
- **4.4** Проверить `lint`, `tsc --noEmit` и `build`.

### Шаг 5 — Мини-CMS (записи и категории), RU/UZ локализация и ИИ-перевод
- **5.1** Реализовать раздел Мини-CMS: плотная таблица в стиле Linear (строки 44px, фильтры-таблетки категорий, бейджи `RU ✓ / UZ !`, цены в UZS), управление категориями и правый Slide-over редактор с `ImageUploader`.
- **5.2** Связать записи и категории с блоком ленты на холсте (живая фильтрация категорий, динамическое отображение статей и товаров UZS).
- **5.3** Реализовать `POST /api/ai/translate` (Gemini + Groq fallback) и кнопки «Перевести через ИИ (RU ↔ UZ)» для блока, страницы и карточки записи.
- **5.4** Проверить `lint`, `tsc --noEmit` и `build`.

### Шаг 6 — Экспорт в автономный многостраничный ZIP-архив
- **6.1** Реализовать генератор ZIP (`src/lib/export-zip.ts`): `index.html`, доп. страницы, `items/<slug>.html`, `styles.css` (стили ползунков, `@media (max-width: 1024px)` / `@media (max-width: 768px)`, скомпилированный Tailwind и бренд-адаптация Chrome-блоков), автономный `app.js` (переключатель `RU / UZ` + фильтрация категорий) и копирование всех загруженных `.webp`-фото в `assets/` с переписыванием путей.
- **6.2** Создать модальное окно экспорта с проверкой полноты перевода `RU / UZ`, списком файлов и скачиванием архива.
- **6.3** Проверить `lint`, `tsc --noEmit` и `build`.

### Шаг 7 — Финальная проверка и E2E-тесты Playwright
- **7.1** Установить и настроить Playwright, написать полный E2E-сценарий, покрывающий все требования раздела 7 (скролл холста `scrollTop > 0`, шаблоны/брейкпоинты/DnD/Undo-Redo, ползунки + Mobile, загрузка PNG -> `.webp` без 404, импорт Chrome-блока с CORS и `autoTranslate: true` + Design Prompt + бренд-адаптация + `data-field` RU/UZ, категория и товар UZS в Мини-CMS, скачивание и валидация содержимого ZIP).
- **7.2** Прогнать `npm run lint`, `npx tsc --noEmit`, `npm run build` и `npx playwright test`, зафиксировать зелёный результат и выполнить финальный коммит.
