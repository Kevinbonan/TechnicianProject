import { AuthPanel } from "@/components/auth/auth-panel";
import { RegisterClientForm } from "@/components/auth/register-client-form";

export default function ClientRegisterPage() {
  return (
    <AuthPanel
      title="Creer un compte client"
      subtitle="Publiez une demande, envoyez des photos ou videos, comparez les devis et suivez vos interventions."
    >
      <RegisterClientForm />
    </AuthPanel>
  );
}
