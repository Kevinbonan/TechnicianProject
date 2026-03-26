import { AuthPanel } from "@/components/auth/auth-panel";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Connexion",
};

export default function LoginPage() {
  return (
    <AuthPanel
      title="Connexion a votre espace"
      subtitle="Clients, professionnels et administrateurs se connectent ici avec leur email et mot de passe."
    >
      <LoginForm />
    </AuthPanel>
  );
}
