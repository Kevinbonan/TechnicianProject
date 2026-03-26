"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerClientSchema } from "@/lib/validations/auth";

type FormValues = z.infer<typeof registerClientSchema>;

export function RegisterClientForm() {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(registerClientSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setError(null);
    setFeedback(null);

    startTransition(async () => {
      const response = await fetch("/api/auth/register/client", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Impossible de creer le compte.");
        return;
      }

      setFeedback("Compte cree. Vous pouvez maintenant vous connecter.");
      window.setTimeout(() => {
        window.location.href = "/connexion";
      }, 900);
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
      <div className="md:col-span-2">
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
        <Label htmlFor="password">Mot de passe</Label>
        <Input id="password" type="password" {...register("password")} />
        {errors.password ? <p className="mt-2 text-sm text-danger">{errors.password.message}</p> : null}
      </div>
      {error ? <p className="text-sm text-danger md:col-span-2">{error}</p> : null}
      {feedback ? <p className="text-sm text-success md:col-span-2">{feedback}</p> : null}
      <div className="md:col-span-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Creation..." : "Creer mon compte client"}
        </Button>
      </div>
    </form>
  );
}
