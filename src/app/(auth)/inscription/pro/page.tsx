import { AuthPanel } from "@/components/auth/auth-panel";
import { RegisterProfessionalForm } from "@/components/auth/register-professional-form";

export default function ProfessionalRegisterPage() {
  return (
    <AuthPanel
      title="Creer un compte professionnel"
      subtitle="Renseignez votre activite, vos zones, votre experience et commencez a recevoir des demandes qualifiees."
    >
      <RegisterProfessionalForm />
    </AuthPanel>
  );
}
