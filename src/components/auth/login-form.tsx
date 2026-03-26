"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema } from "@/lib/validations/auth";

type FormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const response = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (response?.error) {
        setServerError("Identifiants invalides ou compte non accessible.");
        return;
      }

      const sessionResponse = await fetch("/api/auth/session");
      const session = await sessionResponse.json();

      if (session?.user?.role === "PROFESSIONAL") {
        window.location.href = "/pro/dashboard";
        return;
      }

      if (session?.user?.role === "ADMIN") {
        window.location.href = "/admin/dashboard";
        return;
      }

      window.location.href = "/client/dashboard";
    });
  });

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="vous@exemple.fr" {...register("email")} />
        {errors.email ? <p className="mt-2 text-sm text-danger">{errors.email.message}</p> : null}
      </div>
      <div>
        <Label htmlFor="password">Mot de passe</Label>
        <Input id="password" type="password" placeholder="Votre mot de passe" {...register("password")} />
        {errors.password ? <p className="mt-2 text-sm text-danger">{errors.password.message}</p> : null}
      </div>
      {serverError ? <p className="text-sm text-danger">{serverError}</p> : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/mot-de-passe-oublie" className="text-sm text-secondary underline-offset-4 hover:underline">
          Mot de passe oublie ?
        </Link>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Connexion..." : "Se connecter"}
        </Button>
      </div>
    </form>
  );
}
