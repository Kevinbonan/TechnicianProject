export const mockRequests = [
  {
    title: "Fuite sous evier dans une cuisine ancienne",
    description:
      "De l'eau coule lentement sous l'evier depuis ce matin. J'ai coupe l'arrivee d'eau mais je souhaiterais une estimation avant intervention.",
    city: "Paris",
    postalCode: "75011",
    line1: "22 rue Oberkampf",
    categorySlug: "plomberie",
    visibility: "BROADCAST" as const,
    urgency: "URGENT" as const,
    budgetMin: 120,
    budgetMax: 320,
  },
  {
    title: "Mise aux normes d'un tableau electrique",
    description:
      "Appartement ancien avec tableau a verifier. Je cherche une visite et un devis detaille avant travaux.",
    city: "Lyon",
    postalCode: "69003",
    line1: "14 rue Moncey",
    categorySlug: "electricite",
    visibility: "DIRECT" as const,
    urgency: "NORMAL" as const,
    budgetMin: 400,
    budgetMax: 1500,
  },
];
