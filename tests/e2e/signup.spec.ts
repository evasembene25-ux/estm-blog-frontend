import { expect, test } from "@playwright/test";

test("la bannière charge son fond et expose les CTA dans l’ordre clavier", async ({ page }) => {
  await page.goto("/");

  const imageResponse = await page.request.get("/images/estm-campus-hero.png");
  expect(imageResponse.ok()).toBe(true);
  expect(imageResponse.headers()["content-type"]).toContain("image/png");
  await expect(page.getByRole("heading", {
    level: 1,
    name: "Échangez, apprenez et partagez avec la communauté ESTM",
  })).toBeVisible();
  await expect(page.getByRole("region", {
    name: "Échangez, apprenez et partagez avec la communauté ESTM",
  })).toHaveCSS("background-image", /estm-campus-hero\.png/);
  await expect(page.getByText(
    "Un espace de discussion, de partage de connaissances et d’actualités pour les étudiants, enseignants et alumni.",
  )).toBeVisible();
  await expect(page.getByRole("link", { name: "Découvrir les sujets" })).toHaveAttribute(
    "href",
    "/#contenu",
  );
  await expect(page.getByRole("link", { name: "Rejoindre la communauté" })).toHaveAttribute(
    "href",
    "/inscription",
  );

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Aller au contenu" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Se connecter" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Découvrir les sujets" })).toBeFocused();
  await expect(page.getByRole("link", { name: "Découvrir les sujets" }))
    .toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Rejoindre la communauté" })).toBeFocused();
});

test("les CTA et le formulaire restent utilisables au mobile étroit", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Rejoindre la communauté" })).toBeVisible();
  await page.getByRole("link", { name: "Rejoindre la communauté" }).click();
  await expect(page).toHaveURL(/\/inscription$/);

  const measurements = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    main: document.querySelector("main")?.scrollWidth ?? 0,
    mainClient: document.querySelector("main")?.clientWidth ?? 0,
  }));
  expect(measurements.document).toBeLessThanOrEqual(measurements.viewport);
  expect(measurements.main).toBeLessThanOrEqual(measurements.mainClient);
  await expect(page.getByRole("heading", { name: "Rejoindre la communauté ESTM" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Adresse électronique" })).toBeVisible();
});

test("le navigateur empêche l’envoi sans adresse valide", async ({ page }) => {
  let requestCount = 0;
  await page.route("**/api/signup", async (route) => {
    requestCount += 1;
    await route.fulfill({ status: 202, contentType: "application/json", body: "{}" });
  });
  await page.goto("/inscription");
  const email = page.getByRole("textbox", { name: "Adresse électronique" });
  await email.fill("not-an-email");
  await page.getByRole("button", { name: "Continuer" }).click();

  await expect(email).toHaveJSProperty("validity.valid", false);
  expect(requestCount).toBe(0);
});

test("le parcours d’inscription n’annonce la création qu’après 201", async ({ page }) => {
  const sentBodies: unknown[] = [];
  let callCount = 0;
  await page.route("**/api/signup", async (route) => {
    sentBodies.push(route.request().postDataJSON());
    callCount += 1;
    if (callCount === 1) {
      await route.fulfill({
        status: 202,
        contentType: "application/json",
        body: JSON.stringify({
          message: "La demande a été acceptée. Cette réponse ne confirme pas l’envoi d’un courriel.",
        }),
      });
    } else {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ message: "Votre compte a été créé." }),
      });
    }
  });

  await page.goto("/inscription");
  await page.getByRole("textbox", { name: "Adresse électronique" }).fill("member@example.test");
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(page.getByRole("textbox", { name: "Code de confirmation" })).toBeVisible();
  await expect(page.getByText(/ne confirme pas qu’un courriel a été envoyé/)).toBeVisible();
  await page.getByRole("textbox", { name: "Code de confirmation" }).fill("123456");
  await page.getByRole("textbox", { name: "Nom affiché" }).fill("Membre de test");
  await page.getByLabel("Mot de passe").fill("synthetic-test-password");
  await page.getByRole("button", { name: "Confirmer l’inscription" }).click();
  await expect(page.getByRole("status")).toHaveText("Votre compte a été créé. Vous pouvez maintenant quitter cette page.");

  expect(sentBodies).toEqual([
    { step: "request", email: "member@example.test" },
    {
      step: "confirm",
      email: "member@example.test",
      code: "123456",
      display_name: "Membre de test",
      password: "synthetic-test-password",
    },
  ]);
});

test("une erreur de confirmation reste liée au code sans perdre la saisie", async ({ page }) => {
  let callCount = 0;
  await page.route("**/api/signup", async (route) => {
    callCount += 1;
    await route.fulfill({
      status: callCount === 1 ? 202 : 400,
      contentType: "application/json",
      body: JSON.stringify({
        message: callCount === 1
          ? "Demande acceptée."
          : "Le code de confirmation est invalide ou expiré.",
      }),
    });
  });

  await page.goto("/inscription");
  await page.getByRole("textbox", { name: "Adresse électronique" }).fill("member@example.test");
  await page.getByRole("button", { name: "Continuer" }).click();
  const code = page.getByRole("textbox", { name: "Code de confirmation" });
  await code.fill("incorrect");
  await page.getByRole("textbox", { name: "Nom affiché" }).fill("Membre de test");
  await page.getByLabel("Mot de passe").fill("synthetic-test-password");
  await page.getByRole("button", { name: "Confirmer l’inscription" }).click();

  await expect(page.locator("#signup-feedback")).toContainText("invalide ou expiré");
  await expect(code).toHaveAttribute("aria-invalid", "true");
  await expect(code).toHaveValue("incorrect");
  await expect(page.getByLabel("Mot de passe")).toHaveValue("synthetic-test-password");
});
