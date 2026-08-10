import { createClient } from "@/lib/supabase/server";
import { ConversationView, type ConversationSummary, type MessageRow } from "@/components/messaging/ConversationView";
import { NewConversationForm } from "@/components/messaging/NewConversationForm";

export default async function ParentMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ conversation?: string }>;
}) {
  const { conversation: selectedId } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: guardian } = await supabase.from("guardians").select("id").eq("profile_id", user!.id).maybeSingle();
  if (!guardian) {
    return <p className="text-sm text-slate-500">Your account is not linked to a pupil yet. Contact the school office.</p>;
  }

  const { data: links } = await supabase
    .from("pupil_guardians")
    .select("pupils(id, first_name, last_name, classes(class_teacher_id))")
    .eq("guardian_id", guardian.id);
  const pupils = (links ?? []).map((l) => l.pupils).filter((p): p is NonNullable<typeof p> => !!p);

  const { data: proprietress } = await supabase.from("profiles").select("id, full_name").eq("role", "proprietress").limit(1).maybeSingle();

  const teacherIds = pupils.map((p) => p.classes?.class_teacher_id).filter((id): id is string => !!id);
  const { data: teachers } = teacherIds.length > 0 ? await supabase.from("profiles").select("id, full_name").in("id", teacherIds) : { data: [] };

  const options = [
    ...pupils
      .filter((p) => p.classes?.class_teacher_id)
      .map((p) => ({
        profileId: p.classes!.class_teacher_id!,
        pupilId: p.id,
        label: `${teachers?.find((t) => t.id === p.classes!.class_teacher_id)?.full_name ?? "Class teacher"} (${p.first_name}'s teacher)`,
      })),
    ...(proprietress ? [{ profileId: proprietress.id, label: `${proprietress.full_name} (Proprietress)` }] : []),
  ];

  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, created_at, profiles!conversations_counterpart_profile_id_fkey(full_name), pupils(first_name, last_name)")
    .eq("guardian_id", guardian.id)
    .order("created_at", { ascending: false });

  const summaries: ConversationSummary[] = (conversations ?? []).map((c) => ({
    id: c.id,
    title: c.profiles?.full_name ?? "Staff",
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
      <div className="rounded-lg border border-slate-200 bg-white">
        <NewConversationForm guardianId={guardian.id} options={options} basePath="/parent/messages" />
      </div>
      <ConversationView
        basePath="/parent/messages"
        conversations={summaries}
        selectedId={selectedId}
        messages={messages}
        currentProfileId={user!.id}
      />
    </div>
  );
}
