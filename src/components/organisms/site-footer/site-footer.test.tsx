import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "./site-footer";

describe("SiteFooter", () => {
  it("présente uniquement l’identité textuelle existante", () => {
    render(<SiteFooter />);

    expect(screen.getByRole("contentinfo")).toHaveTextContent("Blog officiel de l’ESTM");
    expect(screen.getByRole("contentinfo").querySelectorAll("a")).toHaveLength(0);
  });
});
