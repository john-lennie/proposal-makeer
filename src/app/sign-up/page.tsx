import { AuthForm } from "@/components/auth-form";
import { isEmailDeliveryConfigured } from "@/lib/auth";

export const metadata = {
  title: "Create account — Forthway",
};

export default function SignUpPage() {
  return (
    <AuthForm
      mode="sign-up"
      requiresEmailVerification={isEmailDeliveryConfigured}
    />
  );
}
