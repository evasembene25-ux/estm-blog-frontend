import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LogoutButton } from "./logout-button";

const navigation = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navigation }));

afterEach(() => {
  vi.unstubAllGlobals();
  navigation.refresh.mockReset();
});

describe("LogoutButton", () => {
  it("présente le résultat renvoyé par le site et rafraîchit la navigation", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({ message: "Votre session sur ce site est fermée." }),
    ));
    render(<LogoutButton />);
    fireEvent.click(screen.getByRole("button", { name: "Se déconnecter" }));

    expect(await screen.findByRole("status")).toHaveTextContent("session sur ce site est fermée");
    expect(navigation.refresh).toHaveBeenCalledOnce();
  });
});
