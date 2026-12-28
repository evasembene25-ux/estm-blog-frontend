import { expect, test, type Locator, type Page } from "@playwright/test";

async function tabUntilFocused(page: Page, locator: Locator, maxTabs = 50) {
  for (let index = 0; index < maxTabs; index += 1) {
    if (await locator.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  await expect(locator).toBeFocused();
}

test("le lien d'évitement place le focus sur main et Publications atteint son ancre", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");

  const skipLink = page.getByRole("link", { name: /aller au contenu/i });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");

  const main = page.locator("#main-content");
  await expect(page).toHaveURL(/#main-content$/);
  await expect(main).toHaveAttribute("tabindex", "-1");
  await expect(main).toBeFocused();

  await page.getByRole("navigation", { name: "Navigation principale" })
    .getByRole("link", { name: "Publications" }).click();
  await expect(page).toHaveURL(/#contenu$/);
  await expect(page.locator("#contenu")).toBeVisible();
});

test("parcourt les sujets de la fixture API, le détail numérique et ses commentaires", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /échangez, apprenez/i })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(20);
  await page.getByRole("link", { name: "Fixture E2E sujet 1", exact: true }).click();
  await expect(page).toHaveURL("/topics/1");
  await expect(page.getByRole("heading", { level: 1, name: "Fixture E2E sujet 1" })).toBeVisible();
  await expect(page.getByText("Publié par Auteur fixture E2E")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Commentaires" })).toBeVisible();
  await expect(page.getByText("Aucun commentaire pour le moment.")).toBeVisible();
  await page.getByRole("link", { name: /retour aux sujets/i }).click();
  await expect(page.getByRole("article")).toHaveCount(20);
});

test("affiche les commentaires reçus pour un sujet numérique", async ({ page }) => {
  await page.goto("/topics/2");
  await expect(page.getByText("Commentaire fictif fourni par la fixture E2E.")).toBeVisible();
  await expect(page.getByText("Par Commentateur fixture E2E")).toBeVisible();
});

test("distingue l'erreur de commentaires du résultat vide et permet de réessayer", async ({ page }) => {
  await page.goto("/topics/997");
  const comments = page.getByRole("region", { name: "Commentaires" });
  await expect(
    comments.getByRole("alert").getByText(/commentaires sont momentanément indisponibles/i),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Réessayer" })).toHaveAttribute("href", "/topics/997");
});

test("la pagination avance et revient avec des offsets de 20", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Page suivante" }).click();
  await expect(page).toHaveURL("/?offset=20");
  await expect(page.getByRole("heading", { level: 3, name: "Fixture E2E sujet 21", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Page précédente" }).click();
  await expect(page).toHaveURL("/?offset=0");
  await expect(page.getByRole("heading", { level: 3, name: "Fixture E2E sujet 1", exact: true })).toBeVisible();
});

test("distingue une page vide et une erreur API sans présenter la démo comme repli", async ({ page }) => {
  await page.goto("/?offset=40");
  await expect(page.getByText("Aucun sujet n’est disponible pour le moment.")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(0);

  await page.goto("/?offset=60");
  await expect(page.getByRole("region", { name: "Sujets récents" }).getByRole("alert"))
    .toContainText(/ne remplacent pas la réponse/i);
  await expect(page.getByRole("article")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /démonstration séparée/i })).toHaveAttribute("href", "/demo");
});

test("annonce le chargement serveur avant l'arrivée des sujets fixture", async ({ page }) => {
  const navigation = page.goto("/?offset=80");
  await expect(page.getByRole("status")).toContainText(/chargement des sujets et catégories publics/i);
  await navigation;
  await expect(page.getByRole("heading", { level: 3, name: "Fixture E2E sujet 81", exact: true })).toBeVisible();
});

test("un sujet API inconnu est introuvable et une panne reste une erreur", async ({ page }) => {
  await page.goto("/topics/999");
  await expect(page.getByRole("heading", { level: 1, name: /introuvable/i })).toBeVisible();

  await page.goto("/topics/998");
  await expect(page.getByRole("heading", { level: 1, name: /momentanément indisponibles/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /ouvrir la démonstration/i })).toHaveAttribute("href", "/demo");
});

test("les anciennes URL de slug redirigent uniquement vers la démo étiquetée", async ({ page }) => {
  await page.goto("/topics/forum-estm-mode-emploi");
  await expect(page).toHaveURL("/demo/topics/forum-estm-mode-emploi");
  await expect(page.getByText("Démonstration — données fictives")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: /forum estm/i })).toBeVisible();

  await page.goto("/demo");
  await expect(page.getByText("Démonstration — données fictives")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(4);
});

test("un slug inconnu et un ID numérique invalide restent introuvables", async ({ page }) => {
  await page.goto("/topics/sujet-inconnu");
  await expect(page.getByRole("heading", { level: 1, name: /introuvable/i })).toBeVisible();
  await page.goto("/demo/topics/sujet-inconnu");
  await expect(page.getByRole("heading", { level: 1, name: /introuvable/i })).toBeVisible();
});

test("présente les huit catégories API et permet de filtrer", async ({ page }) => {
  await page.goto("/");
  const categories = page.getByRole("region", { name: "Catégories" });

  await expect(page.getByRole("navigation", { name: "Catégories" })).toHaveCount(0);
  await expect(categories.getByRole("listitem")).toHaveCount(8);
  await expect(categories.getByRole("link")).toHaveCount(8);
  await categories.getByRole("link", { name: "Actualités ESTM" }).click();
  await expect(page).toHaveURL(/categorie=1/);
  await expect(page.getByRole("heading", { level: 2, name: "Actualités ESTM" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Rechercher un sujet" }).fill("sujet 7");
  await page.getByRole("button", { name: "Lancer la recherche" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
});

test("la liste et le détail API ne débordent pas à 375 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });

  await page.goto("/");
  const listHasNoOverflow = await page.locator("main").evaluate(
    (main) => main.scrollWidth <= main.clientWidth,
  );
  expect(listHasNoOverflow).toBe(true);

  await page.goto("/topics/1");
  await expect(page.getByRole("heading", { level: 1, name: "Fixture E2E sujet 1" })).toBeVisible();
  const detailHasNoOverflow = await page.locator("main").evaluate(
    (main) => main.scrollWidth <= main.clientWidth,
  );
  expect(detailHasNoOverflow).toBe(true);
});

test("annonce le chargement du détail pendant une réponse API locale retardée", async ({ page }) => {
  const navigation = page.goto("/topics/996");
  await expect(page.getByRole("status"))
    .toContainText(/chargement du sujet et des commentaires publics/i);
  await navigation;
  await expect(page.getByRole("heading", { level: 1, name: "Fixture E2E sujet 996" }))
    .toBeVisible();
});

test("active au clavier le lien de sujet, le retour et la pagination", async ({ page }) => {
  await page.goto("/");

  const topicLink = page.getByRole("link", { name: "Fixture E2E sujet 1", exact: true });
  await tabUntilFocused(page, topicLink);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/topics/1");

  const backLink = page.getByRole("link", { name: /retour aux sujets/i });
  await tabUntilFocused(page, backLink);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/");

  const nextPageLink = page.getByRole("link", { name: "Page suivante" });
  await tabUntilFocused(page, nextPageLink);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/?offset=20");

  const previousPageLink = page.getByRole("link", { name: "Page précédente" });
  await tabUntilFocused(page, previousPageLink);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/?offset=0");
});
