"use client";

import { QuoteType } from "@prisma/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createQuoteSchema } from "@/lib/validations/quote";

type FormValues = z.infer<typeof createQuoteSchema>;

export function QuoteForm({ requestId }: { requestId: string }) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(createQuoteSchema),
    defaultValues: {
      requestId,
      type: QuoteType.DETAILED_QUOTE,
      travelFee: 0,
      taxAmount: 0,
      visitRequired: false,
      items: [{ label: "", description: "", quantity: 1, unit: "u", unitPrice: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const onSubmit = handleSubmit((values) => {
    setError(null);
    setFeedback(null);

    startTransition(async () => {
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Impossible d'envoyer le devis.");
        return;
      }

      setFeedback("Devis envoye avec succes.");
      window.setTimeout(() => window.location.reload(), 900);
    });
  });

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <Label htmlFor="type">Type de devis</Label>
          <Select id="type" {...register("type")}>
            <option value={QuoteType.RAPID_ESTIMATE}>Estimation rapide</option>
            <option value={QuoteType.DETAILED_QUOTE}>Devis detaille</option>
            <option value={QuoteType.SITE_VISIT_PROPOSAL}>Proposition de visite</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="estimatedDurationHours">Duree estimee (heures)</Label>
          <Input id="estimatedDurationHours" type="number" {...register("estimatedDurationHours")} />
        </div>
        <div>
          <Label htmlFor="estimatedStartDate">Date de debut estimee</Label>
          <Input id="estimatedStartDate" type="date" {...register("estimatedStartDate")} />
        </div>
        <div>
          <Label htmlFor="validUntil">Valide jusqu&apos;au</Label>
          <Input id="validUntil" type="date" {...register("validUntil")} />
        </div>
        <div>
          <Label htmlFor="travelFee">Frais de deplacement</Label>
          <Input id="travelFee" type="number" step="0.01" {...register("travelFee")} />
        </div>
        <div>
          <Label htmlFor="taxAmount">TVA</Label>
          <Input id="taxAmount" type="number" step="0.01" {...register("taxAmount")} />
        </div>
      </div>
      <div className="space-y-4 rounded-[28px] border border-border bg-background p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Lignes du devis</h3>
          <Button
            type="button"
            variant="outline"
            onClick={() => append({ label: "", description: "", quantity: 1, unit: "u", unitPrice: 0 })}
          >
            Ajouter une ligne
          </Button>
        </div>
        {fields.map((field, index) => (
          <div key={field.id} className="grid gap-4 rounded-3xl border border-border bg-white p-4 md:grid-cols-2">
            <div>
              <Label htmlFor={`items.${index}.label`}>Libelle</Label>
              <Input id={`items.${index}.label`} {...register(`items.${index}.label`)} />
            </div>
            <div>
              <Label htmlFor={`items.${index}.quantity`}>Quantite</Label>
              <Input id={`items.${index}.quantity`} type="number" step="0.01" {...register(`items.${index}.quantity`)} />
            </div>
            <div>
              <Label htmlFor={`items.${index}.unit`}>Unite</Label>
              <Input id={`items.${index}.unit`} {...register(`items.${index}.unit`)} />
            </div>
            <div>
              <Label htmlFor={`items.${index}.unitPrice`}>Prix unitaire</Label>
              <Input id={`items.${index}.unitPrice`} type="number" step="0.01" {...register(`items.${index}.unitPrice`)} />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor={`items.${index}.description`}>Description</Label>
              <Textarea id={`items.${index}.description`} {...register(`items.${index}.description`)} />
            </div>
            {fields.length > 1 ? (
              <div className="md:col-span-2">
                <Button type="button" variant="ghost" onClick={() => remove(index)}>
                  Supprimer la ligne
                </Button>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div>
        <Label htmlFor="message">Message au client</Label>
        <Textarea id="message" {...register("message")} />
      </div>
      {errors.items ? <p className="text-sm text-danger">Ajoutez au moins une ligne valide.</p> : null}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {feedback ? <p className="text-sm text-success">{feedback}</p> : null}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Envoi..." : "Envoyer le devis"}
      </Button>
    </form>
  );
}
