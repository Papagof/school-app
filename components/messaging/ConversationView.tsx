import Link from "next/link";
import { MessageComposer } from "@/components/messaging/MessageComposer";

export type ConversationSummary = {
  id: string;
  title: string;
  subtitle: string;
};

export type MessageRow = {
  id: string;
  body: string;
  sent_at: string;
  sender_profile_id: string;
};

export function ConversationView({
  basePath,
  conversations,
  selectedId,
  messages,
  currentProfileId,
}: {
  basePath: string;
  conversations: ConversationSummary[];
  selectedId?: string;
  messages: MessageRow[];
  currentProfileId: string;
}) {
  return (
    <div className="flex h-[calc(100vh-8rem)] overflow-hidden rounded-lg border border-slate-200 bg-white">
      <aside className="w-64 shrink-0 overflow-y-auto border-r border-slate-200">
        {conversations.length === 0 && <p className="p-4 text-sm text-slate-500">No conversations yet.</p>}
        {conversations.map((c) => (
          <Link
            key={c.id}
            href={`${basePath}?conversation=${c.id}`}
            className={`block border-b border-slate-100 px-3 py-2.5 text-sm ${
              c.id === selectedId ? "bg-slate-100" : "hover:bg-slate-50"
            }`}
          >
            <p className="font-medium text-slate-900">{c.title}</p>
            <p className="text-xs text-slate-500">{c.subtitle}</p>
          </Link>
        ))}
      </aside>

      <div className="flex flex-1 flex-col">
        {selectedId ? (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-md rounded-lg px-3 py-2 text-sm ${
                    m.sender_profile_id === currentProfileId
                      ? "ml-auto bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-900"
                  }`}
                >
                  <p>{m.body}</p>
                  <p className={`mt-1 text-[10px] ${m.sender_profile_id === currentProfileId ? "text-slate-300" : "text-slate-400"}`}>
                    {new Date(m.sent_at).toLocaleString()}
                  </p>
                </div>
              ))}
              {messages.length === 0 && <p className="text-sm text-slate-500">No messages yet. Say hello.</p>}
            </div>
            <MessageComposer conversationId={selectedId} />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
            Select a conversation
          </div>
        )}
      </div>
    </div>
  );
}
