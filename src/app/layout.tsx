import type { Metadata } from "next";
import { SiteFooter } from "@/components/organisms/site-footer/site-footer";
import { SiteHeader } from "@/components/organisms/site-header/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Blog officiel de l'ESTM",
  description: "Actualités, projets et discussions de la communauté ESTM.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
