import { existsSync, readFileSync } from "fs";
import { readFile } from "fs/promises";
import path from "path";
import JSZip from "jszip";
import sharp from "sharp";
import { expect, test } from "@playwright/test";

function readCmsImportToken(): string {
  if (process.env.CMS_IMPORT_TOKEN?.trim()) {
    return process.env.CMS_IMPORT_TOKEN.trim();
  }
  const envPath = path.join(process.cwd(), ".env");
  if (!existsSync(envPath)) return "";
  const content = readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^\s*CMS_IMPORT_TOKEN\s*=\s*(.+)\s*$/);
    if (match) {
      return match[1].trim().replace(/^["']|["']$/g, "");
    }
  }
  return "";
}

test("Forma Studio full E2E workflow", async ({ page, request }) => {
  let importedBlockId: string | null = null;
  let uploadedFilename: string | null = null;

  try {
    await page.goto("/");
    await expect(page.getByTestId("canvas-scroll-container")).toBeVisible();

    // 1. Прокрутка холста колёсиком мыши (scrollTop > 0)
    const canvasScroll = page.getByTestId("canvas-scroll-container");
    const box = await canvasScroll.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.wheel(0, 700);
    await expect
      .poll(async () => canvasScroll.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0);

    // 2. Переключение шаблонов, брейкпоинтов, Drag-and-Drop и Undo / Redo
    await page.getByTestId("rail-templates").click();
    await page.getByTestId("apply-template-shop").click();
    await expect(page.getByTestId("canvas-block-blk-shop-hero")).toBeVisible();
    await expect(page.getByTestId("canvas-frame")).toContainText("UZS");

    await page.getByTestId("bp-tablet").click();
    await expect
      .poll(async () =>
        page.getByTestId("canvas-frame").evaluate((el) => el.style.width)
      )
      .toBe("768px");

    await page.getByTestId("bp-mobile").click();
    await expect
      .poll(async () =>
        page.getByTestId("canvas-frame").evaluate((el) => el.style.width)
      )
      .toBe("390px");

    await page.getByTestId("bp-desktop").click();
    await expect
      .poll(async () =>
        page.getByTestId("canvas-frame").evaluate((el) => el.style.width)
      )
      .toBe("1280px");

    const blocksLocator = page.locator('[data-testid^="canvas-block-"]');
    const beforeCount = await blocksLocator.count();

    await page.getByTestId("left-tab-blocks").click();
    await expect(page.getByTestId("left-panel")).toContainText("21st.dev");
    await page.getByTestId("catalog-source-21st").click();
    await expect(page.getByTestId("catalog-add-bento")).toBeVisible();
    await page.getByTestId("catalog-preview-bento").click();
    await expect(page.getByTestId("block-preview-modal")).toBeVisible();
    await page.getByTestId("btn-preview-add-block").click();
    await expect(blocksLocator).toHaveCount(beforeCount + 1);

    await page.getByTestId("left-tab-blocks").click();
    await page.getByTestId("catalog-source-ntui").click();
    await expect(page.getByTestId("catalog-add-command-palette")).toBeVisible();
    await page.getByTestId("catalog-preview-command-palette").click();
    await expect(page.getByTestId("block-preview-modal")).toBeVisible();
    await page.getByTestId("btn-preview-add-block").click();
    await expect(blocksLocator).toHaveCount(beforeCount + 2);

    // Проверка живой фильтрации в добавленном Command Palette (namethatui.com)
    const cmdInput = page.getByTestId("ntui-cmd-input");
    await cmdInput.scrollIntoViewIfNeeded();
    await cmdInput.fill("ZIP");
    await expect(page.getByTestId("ntui-cmd-status")).toContainText("1");
    await cmdInput.fill("");

    await page.getByTestId("left-tab-blocks").click();
    await page.getByTestId("catalog-source-openui").click();
    await canvasScroll.evaluate((el) => {
      el.scrollTop = 0;
    });
    await page
      .getByTestId("catalog-add-faq")
      .dragTo(page.getByTestId("canvas-block-blk-shop-hero"), {
        targetPosition: { x: 100, y: 12 },
      });
    await expect(blocksLocator).toHaveCount(beforeCount + 3);

    await page.getByTestId("btn-undo").click();
    await expect(blocksLocator).toHaveCount(beforeCount + 2);

    await page.getByTestId("btn-redo").click();
    await expect(blocksLocator).toHaveCount(beforeCount + 3);

    // Проверка предпросмотра всей страницы
    await page.getByTestId("btn-site-preview").click();
    await expect(page.getByTestId("block-preview-modal")).toBeVisible();
    await page.getByTestId("btn-close-preview-modal").click();

    // Проверка интерактивных Open UI элементов (FAQ аккордеон и Hero Pill)
    await page.getByTestId("openui-faq-btn-faq-2").click();
    await expect(page.getByTestId("openui-faq-item-faq-2")).toContainText("Tablet");
    await page.getByTestId("openui-hero-pill").click();

    // 3. Настройка ползунков и отдельных стилей под Mobile
    await page.getByTestId("canvas-block-blk-shop-hero").click();
    await page.getByTestId("inspector-tab-design").click();

    await page.getByTestId("slider-block-width-num").fill("92");
    await page.getByTestId("slider-min-height-num").fill("420");
    await page.getByTestId("acc-border").click();
    await page.getByTestId("slider-block-radius-num").fill("16");
    await page.getByTestId("align-x-center").click();

    const heroSection = page.locator('section[data-block-id="blk-shop-hero"]');
    await expect(heroSection).toHaveCSS("text-align", "center");
    await expect
      .poll(async () => heroSection.evaluate((el) => el.style.width))
      .toBe("92%");
    await expect
      .poll(async () => heroSection.evaluate((el) => el.style.minHeight))
      .toBe("420px");
    await expect
      .poll(async () => heroSection.evaluate((el) => el.style.borderRadius))
      .toBe("16px");

    await page.getByTestId("inspector-bp-mobile").click();
    await expect(page.getByTestId("responsive-mode-banner")).toBeVisible();
    await page.getByTestId("slider-padding-top-num").fill("20");
    await page.getByTestId("slider-block-width-num").fill("100");
    await expect
      .poll(async () => heroSection.evaluate((el) => el.style.width))
      .toBe("100%");

    await page.getByTestId("inspector-bp-desktop").click();
    await expect
      .poll(async () => heroSection.evaluate((el) => el.style.width))
      .toBe("92%");

    // 3b. Проверка DevTools-визуализации расстояний и редактора градиентов (radial/linear)
    await page.getByTestId("slider-padding-top-num").focus();
    await expect(page.getByTestId("devtools-overlay").first()).toBeVisible();
    await page.getByTestId("slider-gap-num").focus();
    const gapTrack = page.getByTestId("devtools-gap-track").first();
    await expect(gapTrack).toBeVisible();
    const gapBox = await gapTrack.boundingBox();
    expect(gapBox).not.toBeNull();
    expect(gapBox!.width).toBeGreaterThan(0);
    expect(gapBox!.height).toBeGreaterThan(0);

    await page.getByTestId("acc-background").click();
    await page.getByTestId("grad-type-radial").click();
    await page.getByTestId("grad-stop-color-0").fill("#ff5500");
    await page.getByTestId("grad-stop-pos-num-0").fill("20");
    await page.getByTestId("grad-stop-pos-num-1").fill("80");
    await expect
      .poll(async () => heroSection.evaluate((el) => el.style.backgroundImage))
      .toContain("radial-gradient");
    await expect
      .poll(async () => heroSection.evaluate((el) => el.style.backgroundImage))
      .toContain("20%");
    await expect
      .poll(async () => heroSection.evaluate((el) => el.style.backgroundImage))
      .toContain("80%");

    // 4. Загрузка реального PNG -> .webp и отображение без 404
    const pngBuffer = await sharp({
      create: {
        width: 240,
        height: 160,
        channels: 4,
        background: { r: 15, g: 118, b: 110, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    await page.getByTestId("inspector-tab-content").click();
    await page.getByTestId("hero-uploader-file-input").setInputFiles({
      name: "e2e-photo.png",
      mimeType: "image/png",
      buffer: pngBuffer,
    });

    const urlInput = page.getByTestId("hero-uploader-url-input");
    await expect(urlInput).toHaveValue(/^\/api\/media\/file\/.*\.webp$/);
    const webpUrl = await urlInput.inputValue();
    uploadedFilename = decodeURIComponent(webpUrl.replace("/api/media/file/", ""));

    const mediaRes = await request.get(webpUrl);
    expect(mediaRes.status()).toBe(200);
    expect(mediaRes.headers()["content-type"]).toContain("image/webp");

    await expect
      .poll(async () =>
        heroSection.locator(`img[src="${webpUrl}"]`).evaluate((img) => {
          const el = img as HTMLImageElement;
          return el.complete && el.naturalWidth > 0;
        })
      )
      .toBe(true);

    // 5. Импорт блока через POST /api/blocks/import (CORS + autoTranslate: true)
    const optionsRes = await request.fetch("/api/blocks/import", {
      method: "OPTIONS",
    });
    expect(optionsRes.status()).toBe(204);
    expect(optionsRes.headers()["access-control-allow-origin"]).toBe("*");

    const cmsToken = readCmsImportToken();
    const authHeaders = cmsToken ? { "x-cms-token": cmsToken } : undefined;

    if (cmsToken) {
      const unauthRes = await request.post("/api/blocks/import", {
        data: {
          name: "Unauthorized Check",
          html: "<section><p>blocked</p></section>",
        },
      });
      expect(unauthRes.status()).toBe(401);
    }

    const importRes = await request.post("/api/blocks/import", {
      headers: authHeaders,
      data: {
        name: "Promo Banner Chrome",
        category: "cta",
        sourceUrl: "https://stripe.com/pricing",
        html: '<section class="bg-slate-900 text-white py-12 px-8 rounded-2xl"><h2 data-field="heading" class="text-3xl font-bold">Заголовок из Chrome</h2><a data-field="cta" class="inline-block mt-4 bg-blue-600 px-5 py-2 rounded-lg text-white">Начать</a></section>',
        designPrompt: "Тёмная промо-секция с крупным заголовком и синей кнопкой CTA",
        fields: {
          ru: { heading: "Заголовок из Chrome", cta: "Начать" },
          uz: {},
        },
        autoTranslate: true,
      },
    });
    expect(importRes.status()).toBe(201);
    expect(importRes.headers()["access-control-allow-origin"]).toBe("*");
    const importJson = (await importRes.json()) as {
      ok: boolean;
      block: { id: string; sourceDomain: string };
    };
    expect(importJson.ok).toBe(true);
    expect(importJson.block.sourceDomain).toBe("stripe.com");
    importedBlockId = importJson.block.id;

    // Вкладка «Из Chrome», Design Prompt, адаптация палитры и редактирование data-field RU/UZ
    await page.getByTestId("left-tab-chrome").click();
    await page.getByTestId("btn-refresh-chrome").click();
    await expect(page.getByTestId(`chrome-card-${importedBlockId}`)).toBeVisible();

    await page.getByTestId(`chrome-prompt-${importedBlockId}`).click();
    await expect(page.getByTestId("design-prompt-drawer")).toBeVisible();
    await expect(page.getByTestId("design-prompt-drawer")).toContainText(
      "Тёмная промо-секция"
    );
    await page.getByTestId("btn-close-prompt-drawer").click();

    await page.getByTestId(`chrome-add-${importedBlockId}`).click();
    await page.getByTestId("toggle-adapt-palette").check();
    await expect(page.locator(".chrome-adapted")).toBeVisible();

    await page.getByTestId("chrome-field-heading").fill("Обновлённый RU заголовок");
    await expect(page.getByTestId("canvas-frame")).toContainText(
      "Обновлённый RU заголовок"
    );

    await page.getByTestId("lang-uz").click();
    await page.getByTestId("chrome-field-heading").fill("Yangilangan UZ sarlavha");
    await expect(page.getByTestId("canvas-frame")).toContainText(
      "Yangilangan UZ sarlavha"
    );

    await page.getByTestId("lang-ru").click();
    await expect(page.getByTestId("canvas-frame")).toContainText(
      "Обновлённый RU заголовок"
    );

    // 6. Создание категории и товара в UZS в Мини-CMS
    await page.getByTestId("rail-cms").click();
    await expect(page.getByTestId("cms-view")).toBeVisible();

    await page.getByTestId("btn-open-new-category").click();
    await page.getByTestId("cat-input-ru").fill("Смартфоны");
    await page.getByTestId("cat-input-uz").fill("Smartfonlar");
    await page.getByTestId("btn-create-category").click();
    await expect(page.getByTestId("cms-view")).toContainText("Смартфоны");

    await page.getByTestId("btn-new-cms-item").click();
    await expect(page.getByTestId("cms-slide-over")).toBeVisible();
    await page.getByTestId("cms-input-title").fill("Смартфон Qadam X1");
    await page.getByTestId("cms-input-price-uzs").fill("6490000");
    await page.getByTestId("cms-input-excerpt").fill("AMOLED 120 Гц и 256 ГБ");
    await page.getByTestId("cms-lang-uz").click();
    await page.getByTestId("cms-input-title").fill("Qadam X1 smartfoni");
    await page.getByTestId("btn-cms-save").click();

    await expect(page.getByTestId("cms-view")).toContainText("Смартфон Qadam X1");
    await expect(page.getByTestId("cms-view")).toContainText("6 490 000 UZS");

    // 7. Скачивание ZIP и проверка его содержимого
    await page.getByTestId("btn-export-zip").click();
    await expect(page.getByTestId("export-modal")).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("btn-confirm-export-zip").click(),
    ]);
    const downloadPath = await download.path();
    expect(downloadPath).not.toBeNull();

    const zipBytes = await readFile(downloadPath!);
    const zip = await JSZip.loadAsync(zipBytes);
    const fileNames = Object.keys(zip.files);

    expect(fileNames).toContain("index.html");
    expect(fileNames).toContain("styles.css");
    expect(fileNames).toContain("app.js");

    const itemFile = fileNames.find((f) =>
      f.startsWith("items/") && f.includes("qadam-x1") && f.endsWith(".html")
    );
    expect(itemFile).toBeTruthy();
    const itemHtml = await zip.file(itemFile!)!.async("string");
    expect(itemHtml).toContain("6 490 000 UZS");

    const webpAssets = fileNames.filter(
      (f) => f.startsWith("assets/") && f.endsWith(".webp")
    );
    expect(webpAssets.length).toBeGreaterThan(0);

    const stylesCss = await zip.file("styles.css")!.async("string");
    expect(stylesCss).toContain("@media (max-width: 768px)");
    expect(stylesCss).toContain("#0f172a");
    expect(stylesCss).toContain("border-radius:1rem");
    expect(stylesCss).toContain(".chrome-adapted");

    const appJs = await zip.file("app.js")!.async("string");
    expect(appJs).toContain("data-i18n-ru");
    expect(appJs).toContain("data-feed-filter");
  } finally {
    if (importedBlockId) {
      await request.delete(`/api/blocks/custom/${encodeURIComponent(importedBlockId)}`);
    }
    if (uploadedFilename) {
      await request.delete(`/api/media/${encodeURIComponent(uploadedFilename)}`);
    }
  }
});
