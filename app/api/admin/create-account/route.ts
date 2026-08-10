import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Enums } from "@/types/database.types";

const INVITABLE_ROLES: Enums<"user_role">[] = [
  "class_teacher",
  "subject_teacher",
  "admin",
  "parent",
];

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || (profile.role !== "proprietress" && profile.role !== "admin")) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { email, fullName, role, phone } = body as {
    email?: string;
    fullName?: string;
    role?: Enums<"user_role">;
    phone?: string;
  };

  if (!email || !fullName || !role) {
    return NextResponse.json({ error: "email, fullName, and role are required" }, { status: 400 });
  }
  if (!INVITABLE_ROLES.includes(role)) {
    return NextResponse.json({ error: "invalid role" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName, role },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (phone && data.user) {
    await admin.from("profiles").update({ phone }).eq("id", data.user.id);
  }

  return NextResponse.json({ userId: data.user?.id });
}
