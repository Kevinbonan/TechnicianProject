"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPasswordSchema } from "@/lib/validations/auth";

type FormValues = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordForm({ token }: { token: string }) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token },
  });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      setError(null);
      setFeedback(null);

      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Reinitialisation impossible.");
        return;
      }

      setFeedback("Mot de passe mis a jour. Redirection vers la connexion...");
      window.setTimeout(() => {
        window.location.href = "/connexion";
      }, 1100);
    });
  });

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <input type="hidden" {...register("token")} />
      <div>
        <Label htmlFor="password">Nouveau mot de passe</Label>
        <Input id="password" type="password" {...register("password")} />
        {errors.password ? <p className="mt-2 text-sm text-danger">{errors.password.message}</p> : null}
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {feedback ? <p className="text-sm text-success">{feedback}</p> : null}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Enregistrement..." : "Mettre a jour"}
      </Button>
    </form>
  );
}
