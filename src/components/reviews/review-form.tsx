"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createReviewSchema } from "@/lib/validations/review";

type FormValues = z.infer<typeof createReviewSchema>;

export function ReviewForm({
  requestId,
  quoteId,
  professionalId,
}: {
  requestId: string;
  quoteId?: string | null;
  professionalId: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(createReviewSchema),
    defaultValues: {
      requestId,
      quoteId,
      professionalId,
      rating: 5,
    },
  });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      setError(null);
      setFeedback(null);

      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Impossible de publier l'avis.");
        return;
      }

      setFeedback("Avis publie.");
      window.setTimeout(() => window.location.reload(), 900);
    });
  });

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div>
        <Label htmlFor="rating">Note / 5</Label>
        <Input id="rating" type="number" min="1" max="5" {...register("rating")} />
      </div>
      <div>
        <Label htmlFor="comment">Commentaire</Label>
        <Textarea id="comment" {...register("comment")} />
        {errors.comment ? <p className="mt-2 text-sm text-danger">{errors.comment.message}</p> : null}
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {feedback ? <p className="text-sm text-success">{feedback}</p> : null}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Publication..." : "Laisser un avis"}
      </Button>
    </form>
  );
}
