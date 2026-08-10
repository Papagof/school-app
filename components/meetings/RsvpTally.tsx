export function RsvpTally({ rsvps }: { rsvps: { response: string }[] }) {
  const counts = { attending: 0, maybe: 0, not_attending: 0 };
  for (const r of rsvps) counts[r.response as keyof typeof counts]++;

  return (
    <div className="flex gap-4 text-sm">
      <span className="text-green-700">Attending: {counts.attending}</span>
      <span className="text-amber-700">Maybe: {counts.maybe}</span>
      <span className="text-red-700">Not attending: {counts.not_attending}</span>
    </div>
  );
}
