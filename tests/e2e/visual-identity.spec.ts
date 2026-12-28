import { expect, test, type Page } from "@playwright/test";

const viewports = [320, 375, 768, 1024, 1440];
const detailPath = "/demo/topics/forum-estm-mode-emploi";
const unknownPath = "/topics/sujet-inconnu";

type ParsedColor = { channels: [number, number, number]; alpha: number };

function parseColor(value: string): ParsedColor | null {
  const match = value.match(/^rgba?\((.*)\)$/);
  if (!match) return null;
  const channels = match[1].replace("/", " ").trim().split(/[\s,]+/);
  if (channels.length < 3) return null;
  const rgb = channels.slice(0, 3).map(Number);
  if (rgb.some((channel) => !Number.isFinite(channel))) return null;
  const alphaValue = channels[3];
  const alpha = alphaValue?.endsWith("%")
    ? Number.parseFloat(alphaValue) / 100
    : Number(alphaValue);
  return {
    channels: [rgb[0], rgb[1], rgb[2]],
    alpha: Number.isFinite(alpha) ? alpha : 1,
  };
}

function composite(foreground: ParsedColor, background: ParsedColor): ParsedColor {
  const alpha = foreground.alpha + background.alpha * (1 - foreground.alpha);
  if (alpha === 0) return { channels: [0, 0, 0], alpha: 0 };
  return {
    channels: [
      (foreground.channels[0] * foreground.alpha
        + background.channels[0] * background.alpha * (1 - foreground.alpha)) / alpha,
      (foreground.channels[1] * foreground.alpha
        + background.channels[1] * background.alpha * (1 - foreground.alpha)) / alpha,
      (foreground.channels[2] * foreground.alpha
        + background.channels[2] * background.alpha * (1 - foreground.alpha)) / alpha,
    ],
    alpha,
  };
}

function luminance(channels: number[]) {
  const linear = channels.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground: string, backgroundLayers: string[]) {
  let background: ParsedColor = { channels: [255, 255, 255], alpha: 1 };
  for (const layer of backgroundLayers) {
    const parsedLayer = parseColor(layer);
    if (parsedLayer) background = composite(parsedLayer, background);
  }
  const parsedForeground = parseColor(foreground);
  if (!parsedForeground) return null;
  const visibleForeground = composite(parsedForeground, background);
  const foregroundLuminance = luminance(visibleForeground.channels);
  const backgroundLuminance = luminance(background.channels);
  return (Math.max(foregroundLuminance, backgroundLuminance) + 0.05)
    / (Math.min(foregroundLuminance, backgroundLuminance) + 0.05);
}

async function focusedOutline(page: Page) {
  const sample = await page.evaluate(() => {
    const element = document.activeElement as HTMLElement;
    const style = getComputedStyle(element);
    const backgroundLayers: string[] = [];
    for (let current: HTMLElement | null = element; current; current = current.parentElement) {
      backgroundLayers.unshift(getComputedStyle(current).backgroundColor);
    }
    return {
      style: style.outlineStyle,
      width: Number.parseFloat(style.outlineWidth),
      foreground: style.outlineColor,
      backgroundLayers,
      focusVisible: element.matches(":focus-visible"),
    };
  });
  return { ...sample, ratio: contrastRatio(sample.foreground, sample.backgroundLayers) };
}

async function expectVisibleFocusContrast(page: Page, description: string) {
  const focus = await focusedOutline(page);
  expect(focus.focusVisible, `${description} is :focus-visible`).toBe(true);
  expect(focus.style, `${description} focus style`).toBe("solid");
  expect(focus.width, `${description} focus width`).toBeGreaterThanOrEqual(3);
  expect(focus.ratio, `${description} focus outline contrast`).not.toBeNull();
  expect(focus.ratio!, `${description} focus outline contrast`).toBeGreaterThanOrEqual(3);
  return focus.ratio!;
}

async function suppressNextDevTools(page: Page) {
  // The development-only toolbar is outside the application and otherwise enters Tab order.
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
}

async function openMainContentWithKeyboard(page: Page) {
  await suppressNextDevTools(page);
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Aller au contenu" });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");

  const main = page.locator("#main-content");
  await expect(main).toBeFocused();
  await expect(main).toHaveAttribute("tabindex", "-1");
  await expect(main).toHaveCSS("outline-style", "solid");
}

test("les vues de consultation partagent leur identité et des ancres réelles", async ({ page }) => {
  for (const path of ["/", detailPath, unknownPath]) {
    await page.goto(path);
    const logo = page.getByRole("img", { name: "Logo de l’ESTM" });
    await expect(logo).toBeVisible();
    await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByRole("link", { name: /blog officiel de l’estm.*accueil/i })).toHaveAttribute("href", "/");
    const navigation = page.getByRole("navigation", { name: "Navigation principale" });
    await expect(navigation.getByRole("link", { name: "Publications" })).toHaveAttribute("href", "/#contenu");
    await expect(navigation.getByRole("link", { name: "Catégories" })).toHaveAttribute("href", "/#categories");
    await expect(page.getByRole("contentinfo")).toContainText("Blog officiel de l’ESTM");
    await expect(page.getByRole("search")).toHaveCount(1);
  }

  await page.goto("/");
  await page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", { name: "Catégories" }).click();
  await expect(page).toHaveURL(/#categories$/);
  await expect(page.locator("#categories")).toBeVisible();

  await page.goto(detailPath);
  await page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", { name: "Publications" }).click();
  await expect(page).toHaveURL(/\/#contenu$/);
  await expect(page.locator("#contenu")).toBeVisible();
});

test("l’index garde l’ordre de lecture et les catégories filtrantes", async ({ page }) => {
  await page.goto("/");
  const headings = await page.locator("h1, h2").allTextContents();
  expect(headings.map((heading) => heading.trim())).toEqual([
    "Échangez, apprenez et partagez avec la communauté ESTM",
    "Sujets récents",
    "Catégories",
  ]);
  await expect(page.getByRole("article")).toHaveCount(20);
  const categoryRegion = page.getByRole("region", { name: "Catégories" });
  await expect(categoryRegion.getByRole("listitem")).toHaveCount(8);
  await expect(categoryRegion.getByRole("link")).toHaveCount(8);
});

test("les vues se redistribuent sans débordement horizontal aux largeurs cibles", async ({ page }) => {
  test.setTimeout(90_000);

  for (const width of viewports) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", detailPath, unknownPath]) {
      await page.goto(path);
      await expect(page.locator("#main-content")).toBeVisible();
      const logo = page.getByRole("img", { name: "Logo de l’ESTM" });
      await expect(logo).toBeVisible();
      const logoDimensions = await logo.evaluate((image: HTMLImageElement) => {
        const bounds = image.getBoundingClientRect();
        return {
          naturalWidth: image.naturalWidth,
          naturalHeight: image.naturalHeight,
          renderedWidth: bounds.width,
          renderedHeight: bounds.height,
        };
      });
      expect(logoDimensions.naturalWidth, `${path} source logo loads at ${width}px`).toBeGreaterThan(0);
      expect(logoDimensions.naturalWidth / logoDimensions.naturalHeight).toBeCloseTo(1, 2);
      expect(logoDimensions.renderedWidth / logoDimensions.renderedHeight).toBeCloseTo(1, 2);
      const measurements = await page.evaluate(() => {
        const main = document.querySelector<HTMLElement>("#main-content");
        const categories = document.querySelector<HTMLElement>("#categories");
        const topics = document.querySelector<HTMLElement>("#contenu");
        if (!main) throw new Error("Main content landmark is missing");
        const categoryBox = categories?.getBoundingClientRect();
        const topicBox = topics?.getBoundingClientRect();
        return {
          viewport: document.documentElement.clientWidth,
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
          mainClient: main.clientWidth,
          mainScroll: main.scrollWidth,
          categoriesX: categoryBox?.x ?? null,
          categoriesY: categoryBox?.y ?? null,
          topicsX: topicBox?.x ?? null,
          topicsBottom: topicBox?.bottom ?? null,
        };
      });

      expect(measurements.document, `${path} document overflow at ${width}px: ${JSON.stringify(measurements)}`).toBeLessThanOrEqual(width);
      expect(measurements.body, `${path} body overflow at ${width}px`).toBeLessThanOrEqual(width);
      expect(measurements.mainScroll, `${path} main overflow at ${width}px`).toBeLessThanOrEqual(measurements.mainClient);
      if (path === "/" && width <= 736) {
        expect(measurements.categoriesY).toBeGreaterThanOrEqual(measurements.topicsBottom ?? 0);
      }
      if (path === "/" && width > 736) {
        expect(measurements.categoriesX).toBeGreaterThan(measurements.topicsX ?? -1);
      }
    }
  }
});

test("le lien d’évitement et les liens gardent un parcours clavier visible sur les trois vues", async ({ page }) => {
  for (const path of ["/", detailPath, unknownPath]) {
    await page.goto(path);
    await openMainContentWithKeyboard(page);

    await page.goto(path);
    await suppressNextDevTools(page);
    const links = page.locator("a[href]");
    const count = await links.count();
    for (let index = 0; index < count; index += 1) {
      // Les champs de recherche et boutons s’intercalent entre les liens.
      for (let tab = 0; tab < 4; tab += 1) {
        await page.keyboard.press("Tab");
        if (await links.nth(index).evaluate((element) => element === document.activeElement)) break;
      }
      await expect(links.nth(index), `link ${index} focus order on ${path}`).toBeFocused();
      await expect(links.nth(index)).toHaveCSS("outline-style", "solid");
    }
  }
});

test("la préférence de mouvement réduit supprime les transitions décoratives", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const settings = await page.evaluate(() => ({
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    skipTransition: getComputedStyle(document.querySelector("header a[href='#main-content']")!).transitionDuration,
  }));
  expect(settings.scrollBehavior).toBe("auto");
  expect(Number.parseFloat(settings.skipTransition)).toBeLessThanOrEqual(0.001);
  await expect(page.getByRole("heading", { name: "Sujets récents" })).toBeVisible();
});

test("les contrastes du texte, des catégories et du focus sont vérifiés sur les trois vues", async ({ page }) => {
  for (const route of ["/", detailPath, unknownPath]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await suppressNextDevTools(page);
    const halfAlphaBlack = parseColor("rgba(0, 0, 0, 0.5)");
    const opaqueWhite = parseColor("rgb(255, 255, 255)");
    expect(halfAlphaBlack).not.toBeNull();
    expect(opaqueWhite).not.toBeNull();
    expect(composite(halfAlphaBlack!, opaqueWhite!)).toEqual({
      channels: [127.5, 127.5, 127.5],
      alpha: 1,
    });
    const textResults = await page.evaluate(() => {
      const categoryLabelSelector = location.pathname === "/"
        ? "#categories li p"
        : location.pathname === "/demo/topics/forum-estm-mode-emploi"
          ? "main article > p:first-of-type"
          : "#categories li p, main article > p:first-of-type";
      const selectors = [
        ["brand link", "header > div > a"],
        ["navigation link", "nav[aria-label='Navigation principale'] a"],
        ["page heading", "h1"],
        ["section heading", "h2"],
        ["main paragraph", "main p"],
        ["category label", categoryLabelSelector],
        ["footer text", "footer p"],
        ["content link", "main a"],
      ] as const;
      const output: Array<{ label: string; foreground: string; backgroundLayers: string[]; fontSize: number; fontWeight: string }> = [];
      for (const [label, selector] of selectors) {
        const elements = document.querySelectorAll<HTMLElement>(selector);
        for (const element of elements) {
          const textRange = document.createRange();
          textRange.selectNodeContents(element);
          const hasVisibleText = Array.from(textRange.getClientRects())
            .some((rect) => rect.width > 0 && rect.height > 0);
          if (!hasVisibleText) continue;
          const style = getComputedStyle(element);
          const backgroundLayers: string[] = [];
          for (let current: HTMLElement | null = element; current; current = current.parentElement) {
            backgroundLayers.unshift(getComputedStyle(current).backgroundColor);
          }
          output.push({
            label,
            foreground: style.color,
            backgroundLayers,
            fontSize: Number.parseFloat(style.fontSize),
            fontWeight: style.fontWeight,
          });
        }
      }
      return output;
    });

    const counts = (label: string) => textResults.filter((result) => result.label === label).length;
    const categoryLabelCount = route === "/"
      ? 8
      : route === detailPath
        ? 1
        : 0;
    const sectionHeadingCount = route === "/" ? 2 : route === detailPath ? 1 : 0;
    expect(counts("category label"), `${route} visible category labels`).toBe(categoryLabelCount);
    expect(counts("section heading"), `${route} visible h2 samples`).toBe(sectionHeadingCount);
    for (const [label, minimum] of [
      ["brand link", 1],
      ["navigation link", 2],
      ["page heading", 1],
      ["main paragraph", 1],
      ["footer text", 1],
      ...(route === "/" ? [] : [["content link", 1] as [string, number]]),
    ] as Array<[string, number]>) {
      expect(counts(label), `${route} has actual ${label} contrast samples`).toBeGreaterThanOrEqual(minimum);
    }
    const textRatios = textResults.map((result) => {
      const isLargeText = result.fontSize >= 24
        || (result.fontSize >= 18.6666667 && Number(result.fontWeight) >= 700);
      const ratio = contrastRatio(result.foreground, result.backgroundLayers);
      expect(ratio, `${route} ${result.label}: ${result.foreground} against its composited background`)
        .not.toBeNull();
      expect(ratio!, `${route} ${result.label}`).toBeGreaterThanOrEqual(
        isLargeText ? 3 : 4.5,
      );
      return ratio!;
    });

    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Aller au contenu" });
    await expect(skipLink).toBeFocused();
    const skipFocusContrast = await expectVisibleFocusContrast(page, `${route} skip link`);

    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
    const mainFocusContrast = await expectVisibleFocusContrast(page, `${route} main`);

    await page.goto(route);
    await suppressNextDevTools(page);
    const navigationLink = page.getByRole("navigation", { name: "Navigation principale" })
      .getByRole("link", { name: "Publications" });
    for (let tab = 0; tab < 15; tab += 1) {
      await page.keyboard.press("Tab");
      if (await navigationLink.evaluate((element) => element === document.activeElement)) break;
    }
    await expect(navigationLink).toBeFocused();
    const navigationFocusContrast = await expectVisibleFocusContrast(
      page,
      `${route} Publications navigation link on blue`,
    );
    console.log(JSON.stringify({
      route,
      measuredTextPairs: textRatios.length,
      minTextContrast: Math.min(...textRatios),
      measuredCategoryLabels: counts("category label"),
      skipLinkFocusContrast: skipFocusContrast,
      mainFocusContrast,
      navigationFocusContrast,
    }));
  }
});

test("captures non-identifiantes de l’index aux formats desktop et mobile", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Une paire de captures suffit, sans écriture concurrente.");
  await page.goto("/");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({
    path: testInfo.outputPath("visual-identity-home-1440.png"),
    fullPage: true,
    style: "[class*='meta'] { visibility: hidden !important; }",
  });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({
    path: testInfo.outputPath("visual-identity-home-375.png"),
    fullPage: true,
    style: "[class*='meta'] { visibility: hidden !important; }",
  });
});
