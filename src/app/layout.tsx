import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/organisms/site-footer/site-footer";
import { SiteHeader } from "@/components/organisms/site-header/site-header";
import { AccountMenu } from "@/components/molecules/account-menu/account-menu";
import { currentMember } from "@/features/auth/auth-session";
import "./globals.css";

export const metadata: Metadata = {
  title: "Blog officiel de l'ESTM",
  description: "Actualités, projets et discussions de la communauté ESTM.",
};

async function Account() {
  const member = await currentMember();
  return <AccountMenu member={member} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>
        <SiteHeader
          account={(
            <Suspense fallback={<AccountMenu member={null} />}>
              <Account />
            </Suspense>
          )}
        />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
