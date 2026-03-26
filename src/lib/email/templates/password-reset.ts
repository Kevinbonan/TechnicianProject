export function passwordResetTemplate(params: { resetUrl: string }) {
  return {
    subject: "Reinitialisation de votre mot de passe",
    html: `
      <div style="font-family: Arial, sans-serif; color: #1f2937;">
        <h2>Reinitialisation du mot de passe</h2>
        <p>Cliquez sur le lien suivant pour choisir un nouveau mot de passe:</p>
        <p><a href="${params.resetUrl}">${params.resetUrl}</a></p>
      </div>
    `,
  };
}
