import Link from "next/link";

type MeetingRow = {
  id: string;
  title: string;
  starts_at: string;
  audience_scope: string;
  venue_or_link: string | null;
};

export function MeetingList({ meetings, basePath }: { meetings: MeetingRow[]; basePath: string }) {
  const now = new Date().toISOString();
  const upcoming = meetings.filter((m) => m.starts_at >= now);
  const past = meetings.filter((m) => m.starts_at < now);

  return (
    <div className="space-y-6">
      <Section title="Upcoming" meetings={upcoming} basePath={basePath} />
      <Section title="Past" meetings={past} basePath={basePath} />
    </div>
  );
}

function Section({ title, meetings, basePath }: { title: string; meetings: MeetingRow[]; basePath: string }) {
  return (
    <div>
      <h2 className="mb-2 text-sm font-semibold text-slate-900">{title}</h2>
      <div className="rounded-lg border border-slate-200 bg-white">
        <ul className="divide-y divide-slate-100">
          {meetings.map((m) => (
            <li key={m.id} className="px-4 py-3">
              <Link href={`${basePath}/${m.id}`} className="text-sm font-medium text-slate-900 hover:underline">
                {m.title}
              </Link>
              <p className="text-xs text-slate-500">
                {new Date(m.starts_at).toLocaleString()} {m.venue_or_link ? `· ${m.venue_or_link}` : ""}
              </p>
            </li>
          ))}
          {meetings.length === 0 && <li className="px-4 py-6 text-center text-sm text-slate-500">None.</li>}
        </ul>
      </div>
    </div>
  );
}
