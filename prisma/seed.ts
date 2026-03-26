import bcrypt from "bcryptjs";
import {
  MatchMode,
  MediaStatus,
  MediaType,
  NotificationType,
  PrismaClient,
  ProfessionalApprovalStatus,
  QuoteStatus,
  QuoteType,
  RecipientStatus,
  ReviewStatus,
  Role,
  ServiceRequestStatus,
  ServiceRequestVisibility,
  UrgencyLevel,
  UserStatus,
} from "@prisma/client";

import { categorySeeds } from "./seeds/categories";
import { mockRequests } from "./seeds/mock-requests";
import { mockUsers } from "./seeds/mock-users";

const prisma = new PrismaClient();

async function clearDatabase() {
  await prisma.adminAction.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.quoteItem.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.serviceRequestMedia.deleteMany();
  await prisma.serviceRequestRecipient.deleteMany();
  await prisma.serviceRequest.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.professionalPortfolioItem.deleteMany();
  await prisma.professionalServiceArea.deleteMany();
  await prisma.professionalCategory.deleteMany();
  await prisma.clientProfile.deleteMany();
  await prisma.professionalProfile.deleteMany();
  await prisma.favoriteProfessional.deleteMany();
  await prisma.address.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.category.deleteMany();
}

async function seed() {
  await clearDatabase();

  await prisma.category.createMany({
    data: categorySeeds,
  });

  const categories = await prisma.category.findMany();
  const categoryMap = new Map(categories.map((category) => [category.slug, category]));

  const adminPassword = await bcrypt.hash(mockUsers.admin.password, 12);
  const clientPassword = await bcrypt.hash(mockUsers.client.password, 12);

  const admin = await prisma.user.create({
    data: {
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      email: mockUsers.admin.email,
      passwordHash: adminPassword,
      firstName: mockUsers.admin.firstName,
      lastName: mockUsers.admin.lastName,
      isEmailVerified: true,
    },
  });

  const client = await prisma.user.create({
    data: {
      role: Role.CLIENT,
      status: UserStatus.ACTIVE,
      email: mockUsers.client.email,
      passwordHash: clientPassword,
      firstName: mockUsers.client.firstName,
      lastName: mockUsers.client.lastName,
      phone: mockUsers.client.phone,
      isEmailVerified: true,
      clientProfile: { create: {} },
    },
    include: { clientProfile: true },
  });

  const clientAddress = await prisma.address.create({
    data: {
      userId: client.id,
      label: "Domicile",
      line1: "22 rue Oberkampf",
      city: "Paris",
      postalCode: "75011",
      countryCode: "FR",
    },
  });

  await prisma.clientProfile.update({
    where: { id: client.clientProfile!.id },
    data: { defaultAddressId: clientAddress.id },
  });

  const professionals = [];
  for (const mockProfessional of mockUsers.professionals) {
    const passwordHash = await bcrypt.hash(mockProfessional.password, 12);
    const user = await prisma.user.create({
      data: {
        role: Role.PROFESSIONAL,
        status: UserStatus.ACTIVE,
        email: mockProfessional.email,
        passwordHash,
        firstName: mockProfessional.firstName,
        lastName: mockProfessional.lastName,
        isEmailVerified: true,
        professionalProfile: {
          create: {
            slug: mockProfessional.slug,
            businessName: mockProfessional.businessName,
            siret: mockProfessional.siret,
            bio: mockProfessional.bio,
            yearsExperience: mockProfessional.yearsExperience,
            hourlyRate: mockProfessional.hourlyRate,
            isApproved: true,
            approvalStatus: ProfessionalApprovalStatus.APPROVED,
            availableForNewRequests: true,
          },
        },
      },
      include: { professionalProfile: true },
    });

    const address = await prisma.address.create({
      data: {
        userId: user.id,
        label: "Siege",
        line1: `Atelier ${mockProfessional.city}`,
        city: mockProfessional.city,
        postalCode: mockProfessional.postalCode,
        countryCode: "FR",
      },
    });

    await prisma.professionalProfile.update({
      where: { id: user.professionalProfile!.id },
      data: {
        businessAddressId: address.id,
        categories: {
          createMany: {
            data: mockProfessional.categorySlugs.map((slug) => ({
              categoryId: categoryMap.get(slug)!.id,
            })),
          },
        },
        serviceAreas: {
          create: {
            city: mockProfessional.city,
            postalCode: mockProfessional.postalCode,
          },
        },
        availabilities: {
          createMany: {
            data: [
              { dayOfWeek: 1, startTime: "08:00", endTime: "18:00", isRecurring: true, isAvailable: true },
              { dayOfWeek: 3, startTime: "08:00", endTime: "18:00", isRecurring: true, isAvailable: true },
            ],
          },
        },
        portfolioItems: {
          create: {
            title: "Renovation recente",
            description: "Exemple de realisation pour le seed.",
            imageUrl: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85",
          },
        },
      },
    });

    professionals.push({
      user,
      profileId: user.professionalProfile!.id,
    });
  }

  const plumber = professionals[0];
  const electrician = professionals[1];

  const firstRequestAddress = await prisma.address.create({
    data: {
      userId: client.id,
      line1: mockRequests[0].line1,
      city: mockRequests[0].city,
      postalCode: mockRequests[0].postalCode,
      countryCode: "FR",
    },
  });

  const firstRequest = await prisma.serviceRequest.create({
    data: {
      clientId: client.id,
      categoryId: categoryMap.get(mockRequests[0].categorySlug)!.id,
      addressId: firstRequestAddress.id,
      visibility: ServiceRequestVisibility.BROADCAST,
      title: mockRequests[0].title,
      description: mockRequests[0].description,
      urgency: UrgencyLevel.URGENT,
      status: ServiceRequestStatus.COMPLETED,
      budgetMin: mockRequests[0].budgetMin,
      budgetMax: mockRequests[0].budgetMax,
      citySnapshot: mockRequests[0].city,
      postalCodeSnapshot: mockRequests[0].postalCode,
      allowMediaDownload: true,
      publishedAt: new Date(),
    },
  });

  await prisma.serviceRequestMedia.create({
    data: {
      requestId: firstRequest.id,
      uploaderId: client.id,
      type: MediaType.IMAGE,
      status: MediaStatus.READY,
      storageKey: "seed/fuite-cuisine.webp",
      url: "https://images.unsplash.com/photo-1581578731548-c64695cc6952",
      thumbnailUrl: "https://images.unsplash.com/photo-1581578731548-c64695cc6952",
      fileName: "fuite-cuisine.webp",
      mimeType: "image/webp",
      size: 420000,
    },
  });

  await prisma.serviceRequestRecipient.create({
    data: {
      requestId: firstRequest.id,
      professionalId: plumber.profileId,
      recipientStatus: RecipientStatus.RESPONDED,
      matchedBy: MatchMode.BROADCAST,
      respondedAt: new Date(),
    },
  });

  const acceptedQuote = await prisma.quote.create({
    data: {
      requestId: firstRequest.id,
      professionalId: plumber.profileId,
      type: QuoteType.DETAILED_QUOTE,
      status: QuoteStatus.ACCEPTED,
      subtotalAmount: 180,
      taxAmount: 36,
      travelFee: 15,
      totalAmount: 231,
      message: "Remplacement du siphon, verification de la bonde et controle d'etancheite.",
      sentAt: new Date(),
      acceptedAt: new Date(),
      items: {
        createMany: {
          data: [
            {
              label: "Main d'oeuvre",
              quantity: 2,
              unit: "h",
              unitPrice: 65,
              lineTotal: 130,
            },
            {
              label: "Siphon et raccords",
              quantity: 1,
              unit: "lot",
              unitPrice: 50,
              lineTotal: 50,
            },
          ],
        },
      },
    },
  });

  await prisma.serviceRequest.update({
    where: { id: firstRequest.id },
    data: {
      acceptedQuoteId: acceptedQuote.id,
    },
  });

  const conversation = await prisma.conversation.create({
    data: {
      requestId: firstRequest.id,
      clientId: client.id,
      professionalId: plumber.profileId,
      messages: {
        create: [
          {
            senderId: client.id,
            content: "Bonjour, pouvez-vous me dire si c'est reparable sans changer tout l'evier ?",
          },
          {
            senderId: plumber.user.id,
            content: "Oui, d'apres les photos cela semble localise au siphon. J'ai envoye un devis detaille.",
          },
        ],
      },
    },
  });

  await prisma.review.create({
    data: {
      requestId: firstRequest.id,
      quoteId: acceptedQuote.id,
      clientId: client.id,
      professionalId: plumber.profileId,
      rating: 5,
      comment: "Intervention rapide, devis clair et chantier propre.",
      status: ReviewStatus.PUBLISHED,
    },
  });

  const secondRequestAddress = await prisma.address.create({
    data: {
      userId: client.id,
      line1: mockRequests[1].line1,
      city: mockRequests[1].city,
      postalCode: mockRequests[1].postalCode,
      countryCode: "FR",
    },
  });

  const secondRequest = await prisma.serviceRequest.create({
    data: {
      clientId: client.id,
      categoryId: categoryMap.get(mockRequests[1].categorySlug)!.id,
      addressId: secondRequestAddress.id,
      visibility: ServiceRequestVisibility.DIRECT,
      targetProfessionalId: electrician.profileId,
      title: mockRequests[1].title,
      description: mockRequests[1].description,
      urgency: UrgencyLevel.NORMAL,
      status: ServiceRequestStatus.PUBLISHED,
      budgetMin: mockRequests[1].budgetMin,
      budgetMax: mockRequests[1].budgetMax,
      citySnapshot: mockRequests[1].city,
      postalCodeSnapshot: mockRequests[1].postalCode,
      allowMediaDownload: false,
      publishedAt: new Date(),
    },
  });

  await prisma.serviceRequestRecipient.create({
    data: {
      requestId: secondRequest.id,
      professionalId: electrician.profileId,
      recipientStatus: RecipientStatus.NOTIFIED,
      matchedBy: MatchMode.DIRECT,
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: client.id,
        type: NotificationType.NEW_QUOTE,
        title: "Votre demande plomberie a recu un devis",
        body: "Le devis de Leroux Plomberie est disponible.",
        link: `/client/demandes/${firstRequest.id}`,
      },
      {
        userId: plumber.user.id,
        type: NotificationType.REVIEW_RECEIVED,
        title: "Nouvel avis client",
        body: "Claire Martin a laisse un avis 5/5.",
        link: "/pro/portfolio",
      },
      {
        userId: electrician.user.id,
        type: NotificationType.NEW_REQUEST,
        title: "Nouvelle demande directe",
        body: "Mise aux normes d'un tableau electrique",
        link: `/pro/demandes/${secondRequest.id}`,
      },
    ],
  });

  console.log("Seed complete.");
  console.log({
    admin: mockUsers.admin.email,
    client: mockUsers.client.email,
    professionalPlumber: mockUsers.professionals[0].email,
    professionalElectrician: mockUsers.professionals[1].email,
    sampleConversationId: conversation.id,
  });
}

seed()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
