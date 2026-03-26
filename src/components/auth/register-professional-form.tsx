"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { categoriesSeed } from "@/lib/data";
import { registerProfessionalSchema } from "@/lib/validations/auth";

type FormValues = z.infer<typeof registerProfessionalSchema>;

export function RegisterProfessionalForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(registerProfessionalSchema),
    defaultValues: {
      categories: [],
    },
  });

  const selectedCategories = watch("categories");

  const toggleCategory = (slug: string) => {
    const nextValue = selectedCategories.includes(slug)
      ? selectedCategories.filter((item) => item !== slug)
      : [...selectedCategories, slug];
    setValue("categories", nextValue, { shouldValidate: true });
  };

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    setSuccess(null);

    startTransition(async () => {
      const response = await fetch("/api/auth/register/pro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();
      if (!response.ok) {
        setServerError(data.error ?? "Impossible de creer le compte professionnel.");
        return;
      }

      setSuccess("Compte cree. Il sera verifie avant activation.");
      window.setTimeout(() => {
        window.location.href = "/connexion";
      }, 1200);
    });
  });

  return (
    <form className="grid gap-5 md:grid-cols-2" onSubmit={onSubmit}>
      <div>
        <Label htmlFor="firstName">Prenom</Label>
        <Input id="firstName" {...register("firstName")} />
        {errors.firstName ? <p className="mt-2 text-sm text-danger">{errors.firstName.message}</p> : null}
      </div>
      <div>
        <Label htmlFor="lastName">Nom</Label>
        <Input id="lastName" {...register("lastName")} />
        {errors.lastName ? <p className="mt-2 text-sm text-danger">{errors.lastName.message}</p> : null}
      </div>
      <div>
        <Label htmlFor="businessName">Nom commercial</Label>
        <Input id="businessName" {...register("businessName")} />
        {errors.businessName ? <p className="mt-2 text-sm text-danger">{errors.businessName.message}</p> : null}
      </div>
      <div>
        <Label htmlFor="legalName">Raison sociale</Label>
        <Input id="legalName" {...register("legalName")} />
        {errors.legalName ? <p className="mt-2 text-sm text-danger">{errors.legalName.message}</p> : null}
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" {...register("email")} />
        {errors.email ? <p className="mt-2 text-sm text-danger">{errors.email.message}</p> : null}
      </div>
      <div>
        <Label htmlFor="phone">Telephone</Label>
        <Input id="phone" {...register("phone")} />
        {errors.phone ? <p className="mt-2 text-sm text-danger">{errors.phone.message}</p> : null}
      </div>
      <div>
        <Label htmlFor="siret">SIRET</Label>
        <Input id="siret" {...register("siret")} />
        {errors.siret ? <p className="mt-2 text-sm text-danger">{errors.siret.message}</p> : null}
      </div>
      <div>
        <Label htmlFor="password">Mot de passe</Label>
        <Input id="password" type="password" {...register("password")} />
        {errors.password ? <p className="mt-2 text-sm text-danger">{errors.password.message}</p> : null}
      </div>
      <div>
        <Label htmlFor="yearsExperience">Annees d&apos;experience</Label>
        <Input id="yearsExperience" type="number" {...register("yearsExperience")} />
      </div>
      <div>
        <Label htmlFor="hourlyRate">Tarif horaire indicatif</Label>
        <Input id="hourlyRate" type="number" step="0.01" {...register("hourlyRate")} />
      </div>
      <div>
        <Label htmlFor="line1">Adresse</Label>
        <Input id="line1" {...register("line1")} />
        {errors.line1 ? <p className="mt-2 text-sm text-danger">{errors.line1.message}</p> : null}
      </div>
      <div>
        <Label htmlFor="city">Ville</Label>
        <Input id="city" {...register("city")} />
        {errors.city ? <p className="mt-2 text-sm text-danger">{errors.city.message}</p> : null}
      </div>
      <div>
        <Label htmlFor="postalCode">Code postal</Label>
        <Input id="postalCode" {...register("postalCode")} />
        {errors.postalCode ? <p className="mt-2 text-sm text-danger">{errors.postalCode.message}</p> : null}
      </div>
      <div className="md:col-span-2">
        <Label>Metiers proposes</Label>
        <div className="grid gap-3 rounded-3xl border border-border bg-white p-4 sm:grid-cols-2">
          {categoriesSeed.map((category) => (
            <label key={category.slug} className="flex items-center gap-3 text-sm text-foreground">
              <Checkbox checked={selectedCategories.includes(category.slug)} onChange={() => toggleCategory(category.slug)} />
              <span>{category.name}</span>
            </label>
          ))}
        </div>
        {errors.categories ? <p className="mt-2 text-sm text-danger">{errors.categories.message}</p> : null}
      </div>
      <div className="md:col-span-2">
        <Label htmlFor="bio">Description</Label>
        <Textarea id="bio" {...register("bio")} />
        {errors.bio ? <p className="mt-2 text-sm text-danger">{errors.bio.message}</p> : null}
      </div>
      {serverError ? <p className="text-sm text-danger md:col-span-2">{serverError}</p> : null}
      {success ? <p className="text-sm text-success md:col-span-2">{success}</p> : null}
      <div className="md:col-span-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Creation..." : "Creer mon compte professionnel"}
        </Button>
      </div>
    </form>
  );
}
