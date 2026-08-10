type Enums = { status: "scheduled" | "in_progress" | "completed" | "cancelled" };
type Event = { event_type: "boarded" | "alighted"; occurred_at: string };

export function TripStatusTimeline({ trip, events }: { trip: Enums | null; events: Event[] }) {
  const boarded = events.find((e) => e.event_type === "boarded");
  const alighted = events.find((e) => e.event_type === "alighted");

  const stages = [
    { label: "Trip started", done: !!trip && trip.status !== "scheduled" },
    { label: "En route", done: trip?.status === "in_progress" || trip?.status === "completed" },
    { label: boarded ? `Picked up at ${new Date(boarded.occurred_at).toLocaleTimeString()}` : "Picked up", done: !!boarded },
    { label: alighted ? `Dropped off at ${new Date(alighted.occurred_at).toLocaleTimeString()}` : "Dropped off", done: !!alighted },
  ];

  return (
    <ol className="space-y-2">
      {stages.map((s, i) => (
        <li key={i} className="flex items-center gap-2 text-sm">
          <span className={`h-2.5 w-2.5 rounded-full ${s.done ? "bg-green-600" : "bg-slate-300"}`} />
          <span className={s.done ? "text-slate-900" : "text-slate-400"}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}
