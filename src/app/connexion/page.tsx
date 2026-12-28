import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginTemplate } from "@/components/templates/login-template/login-template";
import { sanitizeReturnTo } from "@/features/auth/auth-service";

export const metadata: Metadata = {
  title: "Connexion — Blog officiel de l’ESTM",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function LoginPageContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const returnTo = sanitizeReturnTo(params.returnTo);
  return <LoginTemplate returnTo={returnTo} />;
}

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<LoginTemplate returnTo="/" />}>
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}
