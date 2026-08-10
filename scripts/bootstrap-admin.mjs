// One-time bootstrap: creates the first set of test accounts (matching the
// seed data already loaded into the database) using the Supabase service-role
// key. There is no other way to create the very first account, since the app
// intentionally has no public self-signup.
//
// Usage:
//   1. Paste your service_role key into .env.local (SUPABASE_SERVICE_ROLE_KEY)
//      from https://supabase.com/dashboard/project/nrdxcztrabylgktqajfa/settings/api
//   2. node --env-file=.env.local scripts/bootstrap-admin.mjs

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in the environment.");
  console.error("Run with: node --env-file=.env.local scripts/bootstrap-admin.mjs");
  process.exit(1);
}

const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });

const accounts = [
  { email: "proprietress@schoolapp.test", password: "Proprietress123!", full_name: "Mrs. Funmilayo Adebayo", role: "proprietress" },
  { email: "teacher.primary1@schoolapp.test", password: "Teacher123!", full_name: "Mr. Samuel Okonkwo", role: "class_teacher" },
  { email: "teacher.primary2@schoolapp.test", password: "Teacher123!", full_name: "Mrs. Blessing Eze", role: "class_teacher" },
  { email: "subjectteacher@schoolapp.test", password: "Teacher123!", full_name: "Mr. David Nwachukwu", role: "subject_teacher" },
  { email: "bursar@schoolapp.test", password: "Bursar123!", full_name: "Mrs. Patience Umeh", role: "admin" },
  { email: "adaeze.okafor@example.com", password: "Parent123!", full_name: "Mrs. Adaeze Okafor", role: "parent" },
  { email: "driver.bus1@schoolapp.test", password: "Driver123!", full_name: "Mr. Emeka Chukwu", role: "bus_driver_attendant" },
];

const createdIds = {};

for (const acc of accounts) {
  const { data, error } = await admin.auth.admin.createUser({
    email: acc.email,
    password: acc.password,
    email_confirm: true,
    user_metadata: { full_name: acc.full_name, role: acc.role },
  });
  if (error) {
    console.error(`✗ ${acc.email}: ${error.message}`);
    continue;
  }
  createdIds[acc.email] = data.user.id;
  console.log(`✓ Created ${acc.role.padEnd(15)} ${acc.email} / ${acc.password}`);
}

// Link the newly created accounts to the seed data already in the database
// (supabase/migrations seed via execute_sql created these fixed IDs).
const PRIMARY_1_CLASS_ID = "31111111-1111-1111-1111-111111111111";
const PRIMARY_2_CLASS_ID = "32222222-1111-1111-1111-111111111111";
const MATHEMATICS_SUBJECT_ID = "42222222-1111-1111-1111-111111111111";
const ADAEZE_GUARDIAN_ID = "61111111-1111-1111-1111-111111111111";
const BUS_1_ID = "81111111-1111-1111-1111-111111111111";

if (createdIds["teacher.primary1@schoolapp.test"]) {
  await admin.from("classes").update({ class_teacher_id: createdIds["teacher.primary1@schoolapp.test"] }).eq("id", PRIMARY_1_CLASS_ID);
}
if (createdIds["teacher.primary2@schoolapp.test"]) {
  await admin.from("classes").update({ class_teacher_id: createdIds["teacher.primary2@schoolapp.test"] }).eq("id", PRIMARY_2_CLASS_ID);
}
if (createdIds["subjectteacher@schoolapp.test"]) {
  await admin
    .from("class_subjects")
    .update({ subject_teacher_id: createdIds["subjectteacher@schoolapp.test"] })
    .eq("subject_id", MATHEMATICS_SUBJECT_ID)
    .in("class_id", [PRIMARY_1_CLASS_ID, PRIMARY_2_CLASS_ID]);
}
if (createdIds["adaeze.okafor@example.com"]) {
  await admin.from("guardians").update({ profile_id: createdIds["adaeze.okafor@example.com"] }).eq("id", ADAEZE_GUARDIAN_ID);
}
if (createdIds["driver.bus1@schoolapp.test"]) {
  await admin.from("buses").update({ driver_profile_id: createdIds["driver.bus1@schoolapp.test"] }).eq("id", BUS_1_ID);
}

console.log("\nDone. Sign in at /login with any of the accounts above.");
console.log("Mrs. Adaeze Okafor's parent account has two children (Ada in Primary 1, Emeka in Primary 2) for testing the multi-child fee flow.");
console.log("Ada Okafor is assigned to Route A on Bus LAG-234-XY, driven by driver.bus1@schoolapp.test -- sign in as the driver, start the morning trip, then sign in as Mrs. Okafor to watch it live on /parent/bus.");
