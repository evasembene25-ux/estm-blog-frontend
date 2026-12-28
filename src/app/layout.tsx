import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/organisms/site-footer/site-footer";
import { SiteHeader } from "@/components/organisms/site-header/site-header";
import { currentMember } from "@/features/auth/auth-session";
import "./globals.css";

export const metadata: Metadata = {
  title: "Blog officiel de l'ESTM",
  description: "Actualités, projets et discussions de la communauté ESTM.",
};

async function MemberHeader() {
  const member = await currentMember();
  return <SiteHeader member={member} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>
        <Suspense fallback={<SiteHeader member={null} />}>
          <MemberHeader />
        </Suspense>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
