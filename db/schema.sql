-- Forma Studio — PostgreSQL Schema for Neon / Supabase
-- Используется для продакшн-развёртывания; локально студия работает на data/studio-db.json «из коробки».

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Проекты сайтов
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  template_id TEXT NOT NULL,
  name_ru TEXT NOT NULL,
  name_uz TEXT NOT NULL,
  palette JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Страницы сайта
CREATE TABLE IF NOT EXISTS pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title_ru TEXT NOT NULL,
  title_uz TEXT NOT NULL,
  is_home BOOLEAN NOT NULL DEFAULT FALSE,
  blocks JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(project_id, slug)
);

-- Импортированные кастомные блоки из Chrome-расширения
CREATE TABLE IF NOT EXISTS custom_blocks (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('hero', 'features', 'pricing', 'testimonials', 'cta', 'footer', 'custom')),
  source_url TEXT NOT NULL DEFAULT '',
  source_domain TEXT NOT NULL DEFAULT '',
  preview_image TEXT,
  html TEXT NOT NULL,
  design_prompt TEXT NOT NULL DEFAULT '',
  fields_ru JSONB NOT NULL DEFAULT '{}'::jsonb,
  fields_uz JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_custom_blocks_category ON custom_blocks(category);
CREATE INDEX IF NOT EXISTS idx_custom_blocks_created_at ON custom_blocks(created_at DESC);

-- Медиабиблиотека (загруженные и сжатые WebP-файлы)
CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL UNIQUE,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'image/webp',
  size_bytes INT NOT NULL,
  width INT NOT NULL,
  height INT NOT NULL,
  url TEXT NOT NULL,
  data BYTEA,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE media_assets ADD COLUMN IF NOT EXISTS data BYTEA;

-- Категории Мини-CMS
CREATE TABLE IF NOT EXISTS cms_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  name_ru TEXT NOT NULL,
  name_uz TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#2563EB',
  sort_order INT NOT NULL DEFAULT 0,
  UNIQUE(project_id, slug)
);

-- Записи Мини-CMS (статьи / товары с ценами в UZS)
CREATE TABLE IF NOT EXISTS cms_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category_id UUID REFERENCES cms_categories(id) ON DELETE SET NULL,
  kind TEXT NOT NULL CHECK (kind IN ('article', 'product')),
  slug TEXT NOT NULL,
  title_ru TEXT NOT NULL,
  title_uz TEXT NOT NULL DEFAULT '',
  excerpt_ru TEXT NOT NULL DEFAULT '',
  excerpt_uz TEXT NOT NULL DEFAULT '',
  body_ru TEXT NOT NULL DEFAULT '',
  body_uz TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  price_uzs BIGINT,
  badge_ru TEXT NOT NULL DEFAULT '',
  badge_uz TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(project_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_cms_items_project_category ON cms_items(project_id, category_id);
