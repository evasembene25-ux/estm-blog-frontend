import type { Metadata } from "next";
import { SignupTemplate } from "@/components/templates/signup-template/signup-template";

export const metadata: Metadata = {
  title: "Inscription — Blog officiel de l’ESTM",
};

export default function SignupPage() {
  return <SignupTemplate />;
}
