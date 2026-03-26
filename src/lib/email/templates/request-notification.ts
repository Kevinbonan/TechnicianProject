export function requestNotificationTemplate(params: {
  professionalName: string;
  requestTitle: string;
  city: string;
}) {
  return {
    subject: `Nouvelle demande: ${params.requestTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #1f2937;">
        <h2>Nouvelle demande pour ${params.professionalName}</h2>
        <p>Un client a publie une nouvelle demande correspondant a votre activite.</p>
        <p><strong>Demande:</strong> ${params.requestTitle}</p>
        <p><strong>Ville:</strong> ${params.city}</p>
      </div>
    `,
  };
}
