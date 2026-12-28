import { expect, test, type Page } from "@playwright/test";

async function login(page: Page, returnTo: string) {
  await page.goto(`/connexion?returnTo=${encodeURIComponent(returnTo)}`);
  await page.getByRole("textbox", { name: "Adresse électronique" }).fill("member@example.test");
  await page.getByLabel("Mot de passe").fill("synthetic-member-password");
  await page.getByRole("button", { name: "Se connecter" }).click();
}

test("un visiteur est invité à se connecter pour écrire", async ({ page }) => {
  await page.goto("/sujets/nouveau");
  await expect(page.getByRole("link", { name: "Connectez-vous pour créer un sujet" })).toBeVisible();
  await page.goto("/topics/2");
  await expect(page.getByRole("link", { name: "Connectez-vous pour commenter" })).toBeVisible();
});

test("un membre crée un sujet puis commente", async ({ page }) => {
  await login(page, "/sujets/nouveau");
  await page.getByLabel(/^Titre/).fill("Sujet fictif de recette");
  await page.getByLabel("Catégorie").selectOption("1");
  await page.getByLabel(/^Message/).fill("Contenu fictif envoyé à la fausse API.");
  await page.getByRole("button", { name: "Publier le sujet" }).click();
  await expect(page).toHaveURL(/\/topics\/4242$/);
  await page.getByLabel("Votre commentaire").fill("Commentaire fictif");
  await page.getByRole("button", { name: "Publier" }).click();
  await expect(page.getByText("Votre message est publié.")).toBeVisible();
});
