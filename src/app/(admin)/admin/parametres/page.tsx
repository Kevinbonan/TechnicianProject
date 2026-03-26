import { Card } from "@/components/ui/card";

export default function AdminSettingsPage() {
  return (
    <Card>
      <h2 className="text-xl font-semibold text-foreground">Parametres plateforme</h2>
      <p className="mt-4 text-sm leading-7 text-muted-foreground">
        Cette page est prete pour accueillir les reglages business: options email, moderation, mise en avant des pros,
        limites d&apos;upload et configuration locale de la marketplace.
      </p>
    </Card>
  );
}
