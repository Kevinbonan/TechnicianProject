import { AuthPanel } from "@/components/auth/auth-panel";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <AuthPanel
      title="Mot de passe oublie"
      subtitle="Saisissez votre email pour recevoir un lien de reinitialisation."
    >
      <ForgotPasswordForm />
    </AuthPanel>
  );
}
