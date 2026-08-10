import { createClient } from "@/lib/supabase/server";
import { AnnouncementComposer } from "@/components/announcements/AnnouncementComposer";

export default async function ProprietressAnnouncementsPage() {
  const supabase = await createClient();
  const [{ data: classes }, { data: announcements }] = await Promise.all([
    supabase.from("classes").select("id, name, arm").eq("is_active", true).order("name"),
    supabase
      .from("announcements")
      .select("id, title, body, scope, created_at, classes(name, arm)")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Announcements</h1>
      <AnnouncementComposer classes={classes ?? []} allowSchoolWide />

      <div className="rounded-lg border border-slate-200 bg-white">
        <ul className="divide-y divide-slate-100">
          {(announcements ?? []).map((a) => (
            <li key={a.id} className="px-4 py-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-900">{a.title}</p>
                <span className="text-xs text-slate-400">
                  {a.scope === "school_wide" ? "School-wide" : `${a.classes?.name ?? ""} ${a.classes?.arm ?? ""}`}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{a.body}</p>
            </li>
          ))}
          {(announcements ?? []).length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-slate-500">No announcements yet.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
