export const categoriesSeed = [
  {
    name: "Plomberie",
    slug: "plomberie",
    description: "Depannage, fuite, remplacement chauffe-eau, salle de bains et reseaux d'eau.",
    icon: "Droplets",
  },
  {
    name: "Electricite",
    slug: "electricite",
    description: "Panne, mise aux normes, tableaux electriques, luminaires et prises.",
    icon: "Zap",
  },
  {
    name: "Peinture",
    slug: "peinture",
    description: "Peinture interieure et exterieure, rafraichissement et finitions.",
    icon: "Paintbrush",
  },
  {
    name: "Menuiserie",
    slug: "menuiserie",
    description: "Pose, reparation et ajustement de portes, fenetres et rangements.",
    icon: "Hammer",
  },
  {
    name: "Carrelage",
    slug: "carrelage",
    description: "Pose et renovation de sols, salles d'eau, cuisines et terrasses.",
    icon: "Grid2x2",
  },
  {
    name: "Chauffage & CVC",
    slug: "chauffage-cvc",
    description: "Pompes a chaleur, radiateurs, entretien et ventilation.",
    icon: "Flame",
  },
] as const;

export const faqItems = [
  {
    question: "Comment fonctionne la demande de devis par photo ou video ?",
    answer:
      "Le client decrit son besoin, ajoute des medias, puis les professionnels compatibles consultent le dossier et repondent par estimation, devis detaille ou proposition de visite.",
  },
  {
    question: "Les professionnels sont-ils verifies ?",
    answer:
      "Oui. En V1, chaque compte professionnel est verifie manuellement avant d'acceder aux demandes diffusees.",
  },
  {
    question: "Le paiement en ligne est-il obligatoire ?",
    answer:
      "Non. La V1 permet surtout de qualifier le besoin, comparer les devis et accepter une prestation. Le paiement Stripe pourra etre ajoute ensuite.",
  },
];

export const howItWorksSteps = [
  {
    title: "1. Decrire le besoin",
    description: "Le client choisit un metier, renseigne son adresse, l'urgence et ajoute des photos ou une courte video.",
  },
  {
    title: "2. Recevoir des reponses qualifiees",
    description: "Les professionnels compatibles repondent sans interrompre leur chantier, avec estimation, devis ou demande d'informations.",
  },
  {
    title: "3. Echanger et choisir",
    description: "Le client compare, discute via la messagerie integree, puis accepte le devis qui lui convient.",
  },
];
