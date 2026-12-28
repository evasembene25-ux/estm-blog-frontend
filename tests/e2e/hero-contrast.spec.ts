import { expect, test, type Page } from "@playwright/test";

type ContrastSample = {
  title: number;
  description: number;
  titlePixels: number;
  descriptionPixels: number;
  focus?: {
    href: string;
    color: string;
    style: string;
    width: number;
    minimum: number;
    outlineMinimum: number;
    haloMinimum: number;
    points: number;
  };
};

async function waitForHero(page: Page) {
  const hero = page.locator("section[aria-labelledby='home-hero-title']");
  await expect(hero).toBeVisible();
  await expect(hero.getByRole("heading", {
    name: "Échangez, apprenez et partagez avec la communauté ESTM",
  })).toBeVisible();
  await expect(hero.locator("p")).toBeVisible();
}

async function suppressNextDevTools(page: Page) {
  // The development-only toolbar is outside the application and otherwise enters Tab order.
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
}

async function sampleHeroContrast(page: Page): Promise<ContrastSample> {
  return page.evaluate(async () => {
    const hero = document.querySelector<HTMLElement>("section[aria-labelledby='home-hero-title']");
    const content = hero?.querySelector<HTMLElement>("div");
    const title = hero?.querySelector<HTMLElement>("h1");
    const description = hero?.querySelector<HTMLElement>("p");
    if (!hero || !content || !title || !description) {
      throw new Error("HomeHero content or landmark was not found");
    }

    const image = new Image();
    image.src = "/images/estm-campus-hero.png";
    await image.decode();

    const heroStyle = getComputedStyle(hero);
    const heroBounds = hero.getBoundingClientRect();
    const contentBounds = content.getBoundingClientRect();
    const scale = Math.max(
      heroBounds.width / image.naturalWidth,
      heroBounds.height / image.naturalHeight,
    );
    const renderedWidth = image.naturalWidth * scale;
    const renderedHeight = image.naturalHeight * scale;
    const position = heroStyle.backgroundPosition.split(/\s+/);
    const fraction = (value: string | undefined) => {
      if (value?.endsWith("%")) return Number.parseFloat(value) / 100;
      if (value === "left" || value === "top") return 0;
      if (value === "right" || value === "bottom") return 1;
      return 0.5;
    };
    const offsetX = (heroBounds.width - renderedWidth) * fraction(position[0]);
    const offsetY = (heroBounds.height - renderedHeight) * fraction(position[1]);

    const backgroundCanvas = document.createElement("canvas");
    backgroundCanvas.width = image.naturalWidth;
    backgroundCanvas.height = image.naturalHeight;
    const backgroundContext = backgroundCanvas.getContext("2d", { willReadFrequently: true });
    if (!backgroundContext) throw new Error("Canvas 2D context is unavailable");
    backgroundContext.fillStyle = heroStyle.backgroundColor;
    backgroundContext.fillRect(0, 0, image.naturalWidth, image.naturalHeight);
    backgroundContext.drawImage(image, 0, 0);
    const backgroundPixels = backgroundContext.getImageData(
      0,
      0,
      image.naturalWidth,
      image.naturalHeight,
    ).data;

    function colorPixel(color: string) {
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas 2D context is unavailable");
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      return context.getImageData(0, 0, 1, 1).data;
    }

    const panelStyle = getComputedStyle(content, "::before");
    const panelColor = colorPixel(panelStyle.backgroundColor);
    const panelLeft = contentBounds.left + Number.parseFloat(panelStyle.left || "0");
    const panelTop = contentBounds.top + Number.parseFloat(panelStyle.top || "0");
    const panelRight = panelLeft + Number.parseFloat(panelStyle.width || "0");
    const panelBottom = panelTop + Number.parseFloat(panelStyle.height || "0");
    const panelExists = panelStyle.content !== "none" && panelStyle.content !== "normal";

    function relativeLuminance(red: number, green: number, blue: number) {
      const linear = [red, green, blue].map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    }

    function contrastRatio(
      foreground: ArrayLike<number>,
      background: [number, number, number],
    ) {
      const foregroundLuminance = relativeLuminance(
        foreground[0],
        foreground[1],
        foreground[2],
      );
      const backgroundLuminance = relativeLuminance(...background);
      return (Math.max(foregroundLuminance, backgroundLuminance) + 0.05)
        / (Math.min(foregroundLuminance, backgroundLuminance) + 0.05);
    }

    function backgroundAt(x: number, y: number): [number, number, number] | undefined {
      const localX = x - heroBounds.left;
      const localY = y - heroBounds.top;
      const sourceX = Math.floor((localX - offsetX) / scale);
      const sourceY = Math.floor((localY - offsetY) / scale);
      if (
        sourceX < 0
        || sourceX >= image.naturalWidth
        || sourceY < 0
        || sourceY >= image.naturalHeight
      ) return undefined;

      const index = (sourceY * image.naturalWidth + sourceX) * 4;
      let red = backgroundPixels[index];
      let green = backgroundPixels[index + 1];
      let blue = backgroundPixels[index + 2];
      if (
        panelExists
        && x >= panelLeft
        && x <= panelRight
        && y >= panelTop
        && y <= panelBottom
      ) {
        const alpha = panelColor[3] / 255;
        red = panelColor[0] * alpha + red * (1 - alpha);
        green = panelColor[1] * alpha + green * (1 - alpha);
        blue = panelColor[2] * alpha + blue * (1 - alpha);
      }

      return [red, green, blue];
    }

    function ratioFor(element: HTMLElement) {
      const style = getComputedStyle(element);
      const foreground = colorPixel(style.color);
      const range = document.createRange();
      range.selectNodeContents(element);
      const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 0 && rect.height > 0);
      let minimum = Number.POSITIVE_INFINITY;
      let pixels = 0;

      for (const rect of rects) {
        for (let x = rect.left + 1; x < rect.right; x += 3) {
          for (const y of [rect.top + rect.height * 0.3, rect.top + rect.height * 0.7]) {
            const background = backgroundAt(x, y);
            if (!background) continue;
            minimum = Math.min(minimum, contrastRatio(foreground, background));
            pixels += 1;
          }
        }
      }

      return { minimum, pixels };
    }

    const titleSample = ratioFor(title);
    const descriptionSample = ratioFor(description);
    const activeElement = document.activeElement;
    let focus: ContrastSample["focus"];
    if (
      activeElement instanceof HTMLAnchorElement
      && ["/#contenu", "/inscription"].includes(activeElement.getAttribute("href") ?? "")
    ) {
      const focusStyle = getComputedStyle(activeElement);
      const focusColor = colorPixel(focusStyle.outlineColor);
      const shadowColorMatch = focusStyle.boxShadow.match(/rgba?\([^)]*\)/);
      const shadowSpreadMatch = focusStyle.boxShadow.match(/(-?\d+(?:\.\d+)?)px\s*$/);
      if (!shadowColorMatch || !shadowSpreadMatch) {
        throw new Error("The focused CTA must expose its contrast halo");
      }
      const shadowColor = colorPixel(shadowColorMatch[0]);
      const rect = activeElement.getBoundingClientRect();
      const outlineWidth = Number.parseFloat(focusStyle.outlineWidth);
      const outlineOffset = Number.parseFloat(focusStyle.outlineOffset);
      const shadowSpread = Number.parseFloat(shadowSpreadMatch[1]);
      const adjacentDistance = Math.max(shadowSpread, outlineWidth + outlineOffset) + 1;
      const borderRadius = Number.parseFloat(focusStyle.borderTopLeftRadius) + 2;
      let minimum = Number.POSITIVE_INFINITY;
      let outlineMinimum = Number.POSITIVE_INFINITY;
      let haloMinimum = Number.POSITIVE_INFINITY;
      let points = 0;

      function recordAdjacentPoint(x: number, y: number) {
        const background = backgroundAt(x, y);
        if (!background) return;
        const outlineContrast = contrastRatio(focusColor, background);
        const haloContrast = contrastRatio(shadowColor, background);
        outlineMinimum = Math.min(outlineMinimum, outlineContrast);
        haloMinimum = Math.min(haloMinimum, haloContrast);
        minimum = Math.min(minimum, Math.max(outlineContrast, haloContrast));
        points += 1;
      }

      for (let x = rect.left + borderRadius; x < rect.right - borderRadius; x += 2) {
        recordAdjacentPoint(x, rect.top - adjacentDistance);
        recordAdjacentPoint(x, rect.bottom + adjacentDistance);
      }
      for (let y = rect.top + borderRadius; y < rect.bottom - borderRadius; y += 2) {
        recordAdjacentPoint(rect.left - adjacentDistance, y);
        recordAdjacentPoint(rect.right + adjacentDistance, y);
      }

      focus = {
        href: activeElement.getAttribute("href") ?? "",
        color: focusStyle.outlineColor,
        style: focusStyle.outlineStyle,
        width: outlineWidth,
        minimum,
        outlineMinimum,
        haloMinimum,
        points,
      };
    }

    return {
      title: titleSample.minimum,
      description: descriptionSample.minimum,
      titlePixels: titleSample.pixels,
      descriptionPixels: descriptionSample.pixels,
      focus,
    };
  });
}

test("le texte de HomeHero garde son contraste sur le fond réellement composité", async ({ page }) => {
  test.setTimeout(90_000);

  for (const width of [736, 737, 744, 751, 752, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await waitForHero(page);
    const sample = await sampleHeroContrast(page);
    console.log(JSON.stringify({ width, ...sample }));
    expect(sample.titlePixels, `title pixels sampled at ${width}px`).toBeGreaterThan(0);
    expect(sample.descriptionPixels, `description pixels sampled at ${width}px`).toBeGreaterThan(0);
    expect(sample.title, `large title contrast at ${width}px`).toBeGreaterThanOrEqual(3);
    expect(sample.description, `body description contrast at ${width}px`).toBeGreaterThanOrEqual(4.5);
  }
});

test("les anneaux clavier de deux CTA gardent 3:1 sur la photo et le panneau", async ({ page }) => {
  test.setTimeout(90_000);

  for (const width of [320, 375, 752, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await waitForHero(page);
    await suppressNextDevTools(page);

    for (const [tabCount, name, href] of [
      [20, "Découvrir les sujets", "/#contenu"],
      [1, "Rejoindre la communauté", "/inscription"],
    ] as const) {
      const action = page.getByRole("link", { name });
      // tabCount est un maximum : on s’arrête dès que l’action reçoit le focus.
      for (let tab = 0; tab < tabCount; tab += 1) {
        await page.keyboard.press("Tab");
        if (await action.evaluate((element) => element === document.activeElement)) break;
      }
      await expect(action).toBeFocused();
      await expect(action).toHaveAttribute("href", href);
      await expect(action).toHaveCSS("outline-style", "solid");
      const sample = await sampleHeroContrast(page);
      expect(sample.focus, `focused CTA ring sample at ${width}px`).toBeDefined();
      expect(sample.focus!.points, `adjacent pixels sampled at ${width}px`).toBeGreaterThan(0);
      console.log(JSON.stringify({ width, action: name, focus: sample.focus }));
      expect(sample.focus!.minimum, `${name} focus contrast at ${width}px`)
        .toBeGreaterThanOrEqual(3);
    }
  }
});
