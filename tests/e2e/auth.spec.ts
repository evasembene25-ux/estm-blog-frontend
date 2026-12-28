import { expect, test } from "@playwright/test";

const email = "member@example.test";
const password = "synthetic-member-password";

test("connexion, retour interne, navigation membre et cookie opaque", async ({ page, context }) => {
  await page.goto("/connexion?returnTo=%2Finscription");
  await page.getByRole("textbox", { name: "Adresse électronique" }).fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  const loginResponsePromise = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/login"),
  );
  await page.getByRole("button", { name: "Se connecter" }).click();

  const loginReply = await (await loginResponsePromise).json();
  await expect(page).toHaveURL(/\/inscription$/);
  await expect(page.getByText("Membre fixture E2E")).toBeVisible();
  await expect(page.getByRole("button", { name: "Se déconnecter" })).toBeVisible();
  expect(JSON.stringify(loginReply)).not.toContain("fixture-member-token");
  expect(JSON.stringify(loginReply)).not.toContain(password);

  const sessionCookie = (await context.cookies()).find((cookie) => cookie.name === "estm_member_session");
  expect(sessionCookie).toBeDefined();
  expect(sessionCookie?.httpOnly).toBe(true);
  expect(sessionCookie?.sameSite).toBe("Lax");
  expect(sessionCookie?.value).not.toBe("fixture-member-token");
  expect(sessionCookie?.value).not.toContain(password);
});

test("rejette un retour externe après une connexion réussie", async ({ page }) => {
  await page.goto("/connexion?returnTo=https%3A%2F%2Foutside.example%2F");
  await page.getByRole("textbox", { name: "Adresse électronique" }).fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL("http://127.0.0.1:3100/");
  await expect(page.getByText("Membre fixture E2E")).toBeVisible();
  await expect(page).not.toHaveURL(/outside\.example/);
});

test("conserve une erreur de connexion corrigeable", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByRole("textbox", { name: "Adresse électronique" }).fill(email);
  await page.getByLabel("Mot de passe").fill("incorrect-password");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.locator("main p[role='alert']")).toContainText("invalide");
  await expect(page.getByRole("textbox", { name: "Adresse électronique" })).toHaveValue(email);
  await expect(page.getByLabel("Mot de passe")).toHaveValue("incorrect-password");
  await expect(page).toHaveURL(/\/connexion$/);
});

test("déconnexion ferme la session locale et retire le membre de la navigation", async ({ page }) => {
  await page.goto("/connexion?returnTo=%2Finscription");
  await page.getByRole("textbox", { name: "Adresse électronique" }).fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByText("Membre fixture E2E")).toBeVisible();

  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page.getByRole("link", { name: "Se connecter" })).toBeVisible();
  await expect(page.getByText("Membre fixture E2E")).not.toBeVisible();
  expect((await page.context().cookies()).some((cookie) => cookie.name === "estm_member_session")).toBe(false);
});
