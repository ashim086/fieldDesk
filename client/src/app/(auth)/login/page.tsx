import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Sign in | FieldDesk",
  description: "Sign in to your FieldDesk operations workspace.",
};

export default function LoginPage() {
  return <LoginForm />;
}
