"use client";

import { useRouter } from "next/navigation";
import { deleteCalendarEvent } from "@/app/actions/calendar";

export function DeleteEventButton({ eventId }: { eventId: string }) {
  const router = useRouter();

  async function handleDelete() {
    await deleteCalendarEvent(eventId);
    router.refresh();
  }

  return (
    <button onClick={handleDelete} className="text-xs text-red-600 hover:underline">
      Remove
    </button>
  );
}
