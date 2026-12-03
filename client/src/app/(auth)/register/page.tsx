import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = {
  title: "Create organization | FieldDesk",
  description: "Create your FieldDesk organization workspace.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
