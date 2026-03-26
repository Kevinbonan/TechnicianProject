"use client";

import { ServiceRequestVisibility, UrgencyLevel } from "@prisma/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { MediaUploader } from "@/components/media/media-uploader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createRequestSchema } from "@/lib/validations/request";
import type { UploadedAsset } from "@/types/domain";

type FormValues = z.infer<typeof createRequestSchema>;

export function RequestForm({
  categories,
  professionals,
}: {
  categories: { id: string; name: string }[];
  professionals: { id: string; businessName: string; city?: string | null }[];
}) {
  const [assets, setAssets] = useState<UploadedAsset[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      visibility: ServiceRequestVisibility.BROADCAST,
      urgency: UrgencyLevel.NORMAL,
      media: [],
      allowMediaDownload: false,
      address: {
        countryCode: "FR",
      },
    },
  });

  const visibility = watch("visibility");

  const onSubmit = handleSubmit((values) => {
    setError(null);
    startTransition(async () => {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          media: assets,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Impossible de creer la demande.");
        return;
      }

      window.location.href = `/client/demandes/${data.request.id}`;
    });
  });

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <Label htmlFor="title">Titre</Label>
          <Input id="title" placeholder="Ex: fuite sous evier dans la cuisine" {...register("title")} />
          {errors.title ? <p className="mt-2 text-sm text-danger">{errors.title.message}</p> : null}
        </div>
        <div>
          <Label htmlFor="categoryId">Metier recherche</Label>
          <Select id="categoryId" {...register("categoryId")}>
            <option value="">Choisir une categorie</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
          {errors.categoryId ? <p className="mt-2 text-sm text-danger">{errors.categoryId.message}</p> : null}
        </div>
        <div>
          <Label htmlFor="visibility">Mode de diffusion</Label>
          <Select id="visibility" {...register("visibility")}>
            <option value={ServiceRequestVisibility.BROADCAST}>Diffusion generale</option>
            <option value={ServiceRequestVisibility.DIRECT}>Professionnel specifique</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="urgency">Urgence</Label>
          <Select id="urgency" {...register("urgency")}>
            <option value={UrgencyLevel.LOW}>Faible</option>
            <option value={UrgencyLevel.NORMAL}>Normale</option>
            <option value={UrgencyLevel.URGENT}>Urgente</option>
          </Select>
        </div>
        {visibility === ServiceRequestVisibility.DIRECT ? (
          <div className="md:col-span-2">
            <Label htmlFor="targetProfessionalId">Professionnel cible</Label>
            <Select id="targetProfessionalId" {...register("targetProfessionalId")}>
              <option value="">Choisir un professionnel</option>
              {professionals.map((professional) => (
                <option key={professional.id} value={professional.id}>
                  {professional.businessName}
                  {professional.city ? ` - ${professional.city}` : ""}
                </option>
              ))}
            </Select>
            {errors.targetProfessionalId ? (
              <p className="mt-2 text-sm text-danger">{errors.targetProfessionalId.message}</p>
            ) : null}
          </div>
        ) : null}
        <div className="md:col-span-2">
          <Label htmlFor="description">Description detaillee</Label>
          <Textarea
            id="description"
            placeholder="Precisez le contexte, le probleme, ce qui a deja ete tente et les contraintes sur place."
            {...register("description")}
          />
          {errors.description ? <p className="mt-2 text-sm text-danger">{errors.description.message}</p> : null}
        </div>
      </div>
      <div className="grid gap-5 rounded-[28px] border border-border bg-card p-6 md:grid-cols-2">
        <div>
          <Label htmlFor="address.line1">Adresse</Label>
          <Input id="address.line1" {...register("address.line1")} />
        </div>
        <div>
          <Label htmlFor="address.line2">Complement</Label>
          <Input id="address.line2" {...register("address.line2")} />
        </div>
        <div>
          <Label htmlFor="address.city">Ville</Label>
          <Input id="address.city" {...register("address.city")} />
        </div>
        <div>
          <Label htmlFor="address.postalCode">Code postal</Label>
          <Input id="address.postalCode" {...register("address.postalCode")} />
        </div>
        <div>
          <Label htmlFor="budgetMin">Budget min</Label>
          <Input id="budgetMin" type="number" step="0.01" {...register("budgetMin")} />
        </div>
        <div>
          <Label htmlFor="budgetMax">Budget max</Label>
          <Input id="budgetMax" type="number" step="0.01" {...register("budgetMax")} />
        </div>
        <div>
          <Label htmlFor="preferredStartDate">Debut souhaite</Label>
          <Input id="preferredStartDate" type="date" {...register("preferredStartDate")} />
        </div>
        <div>
          <Label htmlFor="preferredEndDate">Fin souhaitee</Label>
          <Input id="preferredEndDate" type="date" {...register("preferredEndDate")} />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="availabilityNotes">Disponibilites</Label>
          <Textarea id="availabilityNotes" {...register("availabilityNotes")} />
        </div>
        <label className="flex items-center gap-3 text-sm text-foreground md:col-span-2">
          <Checkbox {...register("allowMediaDownload")} />
          Autoriser le telechargement des medias par le professionnel
        </label>
      </div>
      <MediaUploader value={assets} onChange={setAssets} />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Creation..." : "Publier la demande"}
      </Button>
    </form>
  );
}
