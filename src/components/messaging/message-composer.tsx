"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function MessageComposer({ conversationId }: { conversationId: string }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const submitMessage = () => {
    if (!content.trim()) {
      return;
    }

    startTransition(async () => {
      setError(null);
      const response = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, content }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Envoi impossible.");
        return;
      }

      setContent("");
      window.location.reload();
    });
  };

  return (
    <div className="space-y-3">
      <Textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="Votre message..." />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <Button type="button" onClick={submitMessage} disabled={isPending}>
        {isPending ? "Envoi..." : "Envoyer"}
      </Button>
    </div>
  );
}
