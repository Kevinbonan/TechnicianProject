# Artisans Connect

Marketplace web Next.js pour la mise en relation entre clients et professionnels du batiment, avec devis par photos/videos, messagerie integree, dashboards par role et back-office d'administration.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Prisma + PostgreSQL
- Auth.js / NextAuth credentials
- React Hook Form + Zod
- Uploads local ou S3-compatible
- Pusher pour le temps reel
- Resend pour les emails

## Fonctionnalites incluses

- Pages publiques SEO-ready: accueil, metiers, fiches pros, FAQ, contact, pages legales
- Auth avec roles `CLIENT`, `PROFESSIONAL`, `ADMIN`
- Inscription client et pro avec validation du compte pro
- Creation de demandes avec adresse, urgence, budget, medias et mode `DIRECT` ou `BROADCAST`
- Matching hybride par categorie et zone d'intervention
- Devis avec lignes detaillees et acceptation client
- Messagerie interne liee aux demandes
- Avis apres prestation terminee
- Dashboards client / pro / admin
- Seed categories + donnees mock pour tester le parcours

## Installation

1. Installer les dependances

```bash
npm install
```

2. Copier `.env.example` vers `.env` et ajuster les variables

3. Generer Prisma puis appliquer la base

```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
```

4. Seeder la base

```bash
npm run prisma:seed
```

5. Lancer l'application

```bash
npm run dev
```

## Comptes de demo

- Admin: `admin@artisans-connect.fr` / `Admin1234!`
- Client: `client@artisans-connect.fr` / `Client1234!`
- Pro plomberie: `plombier@artisans-connect.fr` / `Pro123456!`
- Pro electricite: `electricien@artisans-connect.fr` / `Pro123456!`

## Structure cle

- `src/app`: pages App Router et APIs
- `src/components`: UI et composants de parcours
- `src/lib`: auth, db, notifications, uploads, validations, queries
- `prisma/schema.prisma`: modele de donnees principal
- `prisma/seed.ts`: seed categories + utilisateurs + demandes + devis + messagerie

## Notes d'architecture

- Les routes API protegent les acces selon le role et les relations metier.
- Les demandes peuvent etre publiees en diffusion generale ou ciblees vers un pro precis.
- Les uploads fonctionnent deja en local; le presign S3 est pret pour un passage en cloud object storage.
- Le paiement Stripe est volontairement hors V1, mais la structure `Quote` et les dashboards sont prets pour l'ajouter.

## Verifications recommandees

- `npm run build`
- test des inscriptions client/pro
- creation d'une demande avec medias
- envoi d'un devis depuis le compte pro
- acceptation d'un devis depuis le compte client
- publication d'un avis apres passage manuel d'une demande en `COMPLETED`
