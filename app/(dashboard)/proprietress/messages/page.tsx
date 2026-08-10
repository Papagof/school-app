import { createClient } from "@/lib/supabase/server";
import { ConversationView, type ConversationSummary, type MessageRow } from "@/components/messaging/ConversationView";

export default async function ProprietressMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ conversation?: string }>;
}) {
  const { conversation: selectedId } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, created_at, guardians(full_name), pupils(first_name, last_name)")
    .eq("counterpart_profile_id", user!.id)
    .order("created_at", { ascending: false });

  const summaries: ConversationSummary[] = (conversations ?? []).map((c) => ({
    id: c.id,
    title: c.guardians?.full_name ?? "Guardian",
    subtitle: c.pupils ? `${c.pupils.first_name} ${c.pupils.last_name}` : "General",
  }));

  let messages: MessageRow[] = [];
  if (selectedId) {
    const { data } = await supabase
      .from("messages")
      .select("id, body, sent_at, sender_profile_id")
      .eq("conversation_id", selectedId)
      .order("sent_at");
    messages = data ?? [];
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Messages</h1>
      <ConversationView
        basePath="/proprietress/messages"
        conversations={summaries}
        selectedId={selectedId}
        messages={messages}
        currentProfileId={user!.id}
      />
    </div>
  );
}
