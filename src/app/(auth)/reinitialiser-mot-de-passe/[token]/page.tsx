import { AuthPanel } from "@/components/auth/auth-panel";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default async function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  return (
    <AuthPanel
      title="Reinitialiser le mot de passe"
      subtitle="Choisissez un nouveau mot de passe pour reprendre l'acces a votre compte."
    >
      <ResetPasswordForm token={token} />
    </AuthPanel>
  );
}
