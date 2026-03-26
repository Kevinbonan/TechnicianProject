import { ConversationList } from "@/components/messaging/conversation-list";
import { EmptyState } from "@/components/shared/empty-state";
import { auth } from "@/lib/auth";
import { getConversationsForUser } from "@/lib/queries/conversations";

export const dynamic = "force-dynamic";

export default async function ClientMessagesPage() {
  const session = await auth();
  const conversations = await getConversationsForUser({ userId: session!.user.id, role: session!.user.role });

  if (!conversations.length) {
    return <EmptyState title="Aucune conversation" description="Les messages apparaissent apres la premiere reponse d'un professionnel." />;
  }

  const items = (conversations as Array<any>).map((conversation) => ({
    id: conversation.id,
    request: { title: conversation.request.title },
    counterpartName: conversation.professional.businessName,
    lastMessage: conversation.messages[0]?.content,
    updatedAt: conversation.updatedAt,
  }));

  return (
    <ConversationList items={items} />
  );
}
