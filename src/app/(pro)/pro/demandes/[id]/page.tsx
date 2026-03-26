import { notFound } from "next/navigation";
import { Role } from "@prisma/client";

import { MessageComposer } from "@/components/messaging/message-composer";
import { QuoteForm } from "@/components/quotes/quote-form";
import { RequestDetailView } from "@/components/requests/request-detail-view";
import { Card } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { getRequestDetailForUser } from "@/lib/queries/requests";

export const dynamic = "force-dynamic";

export default async function ProfessionalRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const request = await getRequestDetailForUser({
    requestId: id,
    userId: session!.user.id,
    role: Role.PROFESSIONAL,
  });

  if (!request) {
    notFound();
  }

  const primaryConversation = request.conversations[0];

  return (
    <div className="space-y-6">
      <RequestDetailView request={request as never} role={Role.PROFESSIONAL} />
      <Card>
        <h2 className="text-xl font-semibold text-foreground">Envoyer un devis</h2>
        <div className="mt-5">
          <QuoteForm requestId={request.id} />
        </div>
      </Card>
      {primaryConversation ? (
        <Card id={`conversation-${primaryConversation.id}`}>
          <h2 className="text-xl font-semibold text-foreground">Messagerie</h2>
          <div className="mt-5 space-y-3">
            {primaryConversation.messages.map((message) => (
              <div key={message.id} className="rounded-2xl bg-background px-4 py-3">
                <p className="text-sm font-medium text-foreground">{message.sender.firstName ?? message.sender.email}</p>
                <p className="mt-2 text-sm text-muted-foreground">{message.content}</p>
              </div>
            ))}
          </div>
          <div className="mt-5">
            <MessageComposer conversationId={primaryConversation.id} />
          </div>
        </Card>
      ) : null}
    </div>
  );
}
