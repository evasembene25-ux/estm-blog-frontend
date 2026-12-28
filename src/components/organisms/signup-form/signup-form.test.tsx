import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SignupForm } from "./signup-form";

function jsonResponse(status: number, body: object) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("SignupForm", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it("valide les champs, traite 202 puis 201 avec les données contractuelles", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(202, {
        message: "La demande a été acceptée. Cette réponse ne confirme pas l’envoi d’un courriel.",
      }))
      .mockResolvedValueOnce(jsonResponse(201, { message: "Votre compte a été créé." }));
    vi.stubGlobal("fetch", fetchMock);
    render(<SignupForm />);

    const email = screen.getByRole("textbox", { name: "Adresse électronique" });
    expect(email).toBeRequired();
    expect(email).toHaveAttribute("type", "email");
    fireEvent.change(email, { target: { value: "student@example.test" } });
    fireEvent.submit(email.closest("form")!);

    expect(await screen.findByText(/Adresse concernée/)).toBeInTheDocument();
    expect(screen.getByText(/ne confirme pas qu’un courriel a été envoyé/)).toBeInTheDocument();
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      step: "request",
      email: "student@example.test",
    });

    fireEvent.change(screen.getByRole("textbox", { name: "Code de confirmation" }), {
      target: { value: "123456" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Nom affiché" }), {
      target: { value: "Membre ESTM" },
    });
    fireEvent.change(screen.getByLabelText("Mot de passe"), {
      target: { value: "correct horse battery staple" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Confirmer l’inscription" }).closest("form")!);

    expect(await screen.findByRole("status")).toHaveTextContent("Votre compte a été créé");
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({
      step: "confirm",
      email: "student@example.test",
      code: "123456",
      display_name: "Membre ESTM",
      password: "correct horse battery staple",
    });
    expect(window.localStorage.length).toBe(0);
  });

  it("relie le code invalide au champ et conserve les données corrigibles", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(202, { message: "Demande acceptée." }))
      .mockResolvedValueOnce(jsonResponse(400, { message: "Code invalide." }));
    vi.stubGlobal("fetch", fetchMock);
    render(<SignupForm />);

    fireEvent.change(screen.getByRole("textbox", { name: "Adresse électronique" }), {
      target: { value: "student@example.test" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Continuer" }).closest("form")!);
    const code = await screen.findByRole("textbox", { name: "Code de confirmation" });
    fireEvent.change(code, { target: { value: "bad-code" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Nom affiché" }), {
      target: { value: "Membre ESTM" },
    });
    fireEvent.change(screen.getByLabelText("Mot de passe"), {
      target: { value: "password" },
    });
    fireEvent.submit(code.closest("form")!);

    const feedback = await screen.findByRole("alert");
    expect(feedback).toHaveTextContent("Code invalide.");
    expect(code).toHaveAttribute("aria-invalid", "true");
    expect(code).toHaveAttribute("aria-describedby", "signup-feedback");
    expect(code).toHaveValue("bad-code");
    expect(screen.getByLabelText("Mot de passe")).toHaveValue("password");
  });

  it("bloque une double soumission concurrente", async () => {
    let resolveRequest: (response: Response) => void = () => undefined;
    const pendingResponse = new Promise<Response>((resolve) => {
      resolveRequest = resolve;
    });
    const fetchMock = vi.fn<typeof fetch>().mockReturnValue(pendingResponse);
    vi.stubGlobal("fetch", fetchMock);
    render(<SignupForm />);
    fireEvent.change(screen.getByRole("textbox", { name: "Adresse électronique" }), {
      target: { value: "student@example.test" },
    });
    const form = screen.getByRole("button", { name: "Continuer" }).closest("form")!;

    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveRequest(jsonResponse(202, { message: "Demande acceptée." }));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Code de confirmation" })).toBeInTheDocument());
  });

  it("bloque une nouvelle confirmation lorsqu’une réponse réseau est incertaine", async () => {
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(202, { message: "Demande acceptée." }))
      .mockRejectedValueOnce(new Error("network detail"));
    vi.stubGlobal("fetch", fetchMock);
    render(<SignupForm />);

    fireEvent.change(screen.getByRole("textbox", { name: "Adresse électronique" }), {
      target: { value: "student@example.test" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Continuer" }).closest("form")!);
    const code = await screen.findByRole("textbox", { name: "Code de confirmation" });
    fireEvent.change(code, { target: { value: "123456" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Nom affiché" }), {
      target: { value: "Membre ESTM" },
    });
    fireEvent.change(screen.getByLabelText("Mot de passe"), {
      target: { value: "password" },
    });
    fireEvent.submit(code.closest("form")!);

    expect(await screen.findByText(/Le résultat est incertain/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Confirmer l’inscription" })).not.toBeInTheDocument();
    expect(code).toHaveValue("123456");
    expect(screen.getByLabelText("Mot de passe")).toHaveValue("password");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
