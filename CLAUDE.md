@AGENTS.md

# Primary School Management Mobile App — Full Specification / Build Prompt

## 1. App Overview

Build a mobile app (iOS + Android, or cross-platform) for a primary school covering **Classes 1–6 (Primary 1–6)**. The app manages pupils, classes, subjects, tests/exams, grades, fee tracking, and communication between the school (proprietress and teachers) and parents. Every pupil record must be traceable to their class, class teacher, subjects, results, and parent(s)/guardian(s).

---

## 2. User Roles & Permissions

| Role | Access |
|---|---|
| **Proprietress (Owner/Head)** | Full access: all pupils, classes, teachers, fees, results, reports, announcements, app configuration (e.g., adding new fee items, terms, sessions), staff records and attendance, PTA/meeting scheduling. Can view every class and every parent's account. |
| **Class Teacher** | Access to their own class only: pupil list, attendance, entering test/exam scores for their class, viewing fee payment status (read-only), messaging parents in their class, own staff attendance/leave, RSVP to meetings. |
| **Subject Teacher** (optional role, if subjects are taught by different staff) | Access to enter scores only for the subject(s)/classes assigned to them; own staff attendance/leave, RSVP to meetings. |
| **Parent/Guardian** | Access only to their own linked child/children: grades, performance/report cards, fee balance and payment history, class teacher's contact, school announcements, school calendar, PTA/meeting invites and RSVP, and the proprietress's contact/office info. |
| **Admin/Bursar** (optional) | Manages fee records, payment confirmation, receipts — separate from academic data if the school wants finance handled by a different staff member. |
| **Bus Driver/Attendant** | Access to their assigned route only: pupil manifest for that route, ability to mark each pupil "boarded"/"alighted," live location sharing, and an SOS/emergency alert button. No access to grades or fees. |

**Rule:** A parent can be linked to more than one pupil (siblings). A pupil must be linked to exactly one class, one class teacher, and at least one parent/guardian.

---

## 3. Core Modules

### 3.1 Pupil Management
- Add/edit/remove pupil profiles: full name, date of birth, gender, passport photo, admission number, class (Primary 1–6), date of admission, home address, parent/guardian(s) linked.
- Each pupil auto-generates a unique **Pupil ID**.
- Promote pupils to the next class at end of session (bulk promotion tool).
- Pupil status: Active, Graduated, Withdrawn, Transferred.

### 3.2 Class & Subject Management
- Classes: Primary 1, Primary 2, Primary 3, Primary 4, Primary 5, Primary 6.
- Each class has: one assigned **Class Teacher**, a list of enrolled pupils, and a subject list.
- Subjects per class (editable by proprietress) — e.g., English, Mathematics, Basic Science, Social Studies, Verbal Reasoning, Quantitative Reasoning, Handwriting, Phonics, French, Computer Studies, Christian/Islamic Religious Studies, Home Economics, Physical & Health Education, Creative Arts, etc.
- Ability to add/remove subjects per class as curriculum changes.

### 3.3 Tests, Exams & Grading
- Define assessment structure per term, e.g.:
  - 1st Continuous Assessment (CA1)
  - 2nd Continuous Assessment (CA2)
  - Exam
  - (Weightings configurable, e.g., CA1 20% + CA2 20% + Exam 60% = 100%)
- Teachers input scores per pupil, per subject, per term.
- Auto-calculate: total score, grade (A/B/C/D/F or school-defined scale), position in class, class average, subject teacher's remark, class teacher's remark, and overall term result.
- Auto-generate a **digital report card / result sheet** per pupil per term, downloadable/viewable as PDF.
- Term/session structure: 1st Term, 2nd Term, 3rd Term within an Academic Session (e.g., 2025/2026), configurable by the proprietress each year.

### 3.4 Parent Portal (Performance & Grades)
- Parents log in and see a dashboard listing all their linked children.
- For each child: current class, class teacher's name/contact, subject-by-subject scores, term result/report card, position in class, attendance record, teacher remarks.
- Historical results viewable across past terms/sessions (performance trend/progress chart).
- Direct contact/message option to class teacher and to the proprietress's office.

### 3.5 Fees & Payment Tracking
Fees are billed **per term** and broken down **per individual pupil**. The structure must support mandatory and optional fee items, and allow the school to add new fee items at any time.

**Standard fee categories:**
| Fee Item | Mandatory/Optional |
|---|---|
| Academic/Tuition Fee | Mandatory |
| Extracurricular Activities Fee | Optional (parent opts in per activity, e.g., swimming, music, sports club) |
| Feeding/Meal Plan | Optional |
| School Bus/Transport | Optional (can also vary by route/distance) |
| School Books | Mandatory |
| Uniform | Mandatory |
| **[Other]** — any new item the school introduces | Configurable (proprietress can mark as mandatory or optional, and set the amount) |

**Functionality:**
- Proprietress/Admin sets the fee amount for each item, per class (fees can differ by class level), per term.
- System auto-generates each pupil's **term fee bill** = sum of all mandatory items + any optional items the parent has opted into.
- Parents can view a full **breakdown**: each fee item, amount charged, amount paid, and balance owing — both per item and as a grand total.
- Parents can make payments (online payment gateway integration — card, bank transfer, or mobile money) or record part-payments; the system updates "amount paid" and "amount owing" in real time.
- Payment history log per pupil (date, amount, method, receipt/reference number, term).
- Automatic reminders/notifications for outstanding balances, and receipts issued after each payment.
- Ability to make **partial/installment payments** with a running balance.
- Admin/Proprietress dashboard: total fees expected, total collected, outstanding balances — by class, by pupil, or school-wide.

**Multi-Child Payment (for parents with siblings):**
- If a parent has more than one child linked to their account, the payment screen shows a **combined "Family Fee Summary"**: each child listed with their own itemized balance, plus a grand total owed across all children.
- Parent can select **any combination of children and fee items** — e.g., pay Child A's full bill and only the tuition portion of Child B's bill — via checkboxes next to each line item.
- A **"Pay All"** shortcut lets the parent settle every outstanding balance for every child in one tap.
- All selected items are combined into a **single payment transaction** (one checkout, one card/bank/mobile-money charge), rather than the parent having to pay separately per child.
- On successful payment, the system **auto-splits and allocates** the single transaction amount back across each child's individual fee account and specific fee item(s) — so each pupil's "amount paid"/"amount owing" updates correctly behind the scenes.
- A **single consolidated receipt** is generated showing the total paid and the per-child, per-item breakdown; individual per-child receipts are also accessible if needed (e.g., for separate record-keeping).
- If the payment doesn't fully cover everything selected, the parent can choose how to apply a partial amount (e.g., prioritize one child, or spread proportionally) — or the system applies a default rule set by the school (e.g., oldest outstanding item first).
- Payment history for the family account shows all past multi-child transactions, with the ability to drill down into any transaction to see exactly which child/item it covered.

### 3.6 Communication & Notifications
- Push notifications / SMS / email for: new results published, fee reminders, payment confirmation, school announcements, events, emergency alerts.
- In-app messaging: Parent ↔ Class Teacher, Parent ↔ Proprietress.
- School-wide or class-specific announcement broadcast (from proprietress or class teacher).

### 3.7 Attendance (recommended addition)
- Class teacher marks daily attendance per pupil.
- Parents can view their child's attendance record.

### 3.8 School Bus Tracking (for pupils opted into the Bus fee item)
Parents who pay for the optional school bus service should be able to track their child's journey live, from pickup to drop-off, both morning (home → school) and afternoon (school → home).

**Core features:**
- **Live GPS map view**: real-time location of the bus assigned to the child's route, shown on a map inside the app.
- **Route & stop list**: each bus is assigned a route with an ordered list of stops; the parent's registered pickup/drop-off stop is highlighted.
- **Trip status timeline**: clear stage-by-stage status for each trip, e.g. *Bus departed school → En route → Approaching your stop → Child picked up/dropped off → Arrived at school/home*.
- **Automatic notifications** at key events:
  - Bus has started the route
  - Bus is approaching the pupil's stop (e.g., "5 minutes away")
  - Pupil has been picked up (marked by the bus attendant/driver)
  - Pupil has been dropped off (marked by the bus attendant/driver, or by school staff on arrival)
  - Delay/route change alerts
- **Attendant/driver check-in**: the bus attendant or driver marks each pupil as "boarded" and "alighted" via their own app view (tap pupil name from the manifest) — this is what triggers the pickup/drop-off notification and updates status for parents.
- **ETA estimate** for the child's specific stop, updated as the bus moves.
- **Trip history log**: parents can view past pickup/drop-off times for record-keeping (e.g., "was picked up at 7:12 AM, dropped off at 2:45 PM").
- **Emergency/SOS button** for the driver/attendant, alerting the school and transport coordinator if there's an issue on the route.
- **Route management (Admin/Proprietress)**: create/edit bus routes, assign a bus and driver/attendant to each route, assign pupils to a route and stop.

**Data model addition:**
- **Bus** (vehicle ID, driver, attendant, assigned route)
- **Route** (ordered list of stops, assigned pupils)
- **Trip** (date, direction — morning/afternoon, start time, end time, live GPS coordinates, status)
- **Trip Event** (pupil, trip, event type — boarded/alighted, timestamp, stop location)

This links to the pupil's profile (route/stop assignment) and to the Bus fee item in Section 3.5 — only pupils marked as opted into the bus service appear on a route manifest.

### 3.9 Homework & Assignments
- Class/subject teacher can post homework or assignments per class or per subject: title, instructions, attachment (photo/PDF/worksheet), due date, and maximum score (if it will be graded).
- Parents see a running list of their child's homework, sorted by due date, with a clear "pending" vs. "submitted" vs. "overdue" status.
- Optional submission feature: parent/pupil uploads a photo or file of completed work; teacher marks it received.
- Teacher can grade submitted homework and leave a remark; this can optionally feed into the CA (continuous assessment) score for that subject.
- Automatic reminder notification to parents as a due date approaches, and if an assignment is overdue.
- Teacher dashboard: view submission status for the whole class at a glance (who has/hasn't submitted).

### 3.10 School Calendar
- Central calendar visible to all users (Proprietress, Teachers, Parents), showing: term start/end dates, mid-term breaks, public holidays, exam periods, resumption dates, school events (sports day, cultural day, prize-giving, PTA meetings), and class-specific events (e.g., excursions).
- Proprietress/Admin creates and manages school-wide events; class teachers can add class-specific events (visible only to parents in that class).
- Each event has: title, date/time, venue, description, and an optional reminder toggle.
- Automatic push notification reminders (e.g., 1 week before and 1 day before an event).
- Parents can view the calendar in month or list view, filtered to show school-wide events plus events for their own child's class.
- Calendar syncs with the term/session structure from Section 3.3, so exam dates and result-publishing dates can auto-populate from the academic calendar.

### 3.11 Staff Management & Staff Attendance
Covers all school staff — class teachers, subject teachers, bus drivers/attendants, admin/bursar, and support staff.

**Staff records (managed by Proprietress/Admin):**
- Staff profile: full name, photo, role/position, subject(s)/class assigned, phone number, email, date employed, employment status (active, on leave, resigned).
- Document storage: CV, credentials, contract letter (optional).
- Salary/payroll tracking (optional module — amount, payment schedule, payment history), separate from pupil fee data for privacy.

**Staff attendance:**
- Daily clock-in/clock-out, either via in-app button (with optional GPS/location check to confirm they're on school premises) or marked by the proprietress/admin.
- Attendance register viewable by the proprietress: who's present, absent, late, or on leave — for a given day, week, or term.
- Leave request feature: staff can request leave (sick, casual, annual) in-app; proprietress approves/declines; approved leave auto-reflects in the attendance register.
- Lateness/absence trend report per staff member, useful for performance reviews.
- Notification to the proprietress if a class teacher hasn't clocked in by a set time (so a substitute can be arranged).

**Permissions:** Staff can only see and manage their own attendance/leave records; the proprietress/admin has visibility across all staff.

### 3.12 PTA & Meeting Scheduling
- Proprietress or admin creates a meeting/event: title (e.g., "1st Term PTA General Meeting"), date, time, venue (physical or virtual link), agenda/description, and target audience (all parents, a specific class's parents, or all staff).
- Automatically appears on the School Calendar (Section 3.10) for the relevant audience.
- **RSVP feature**: parents/staff can mark "Attending," "Not Attending," or "Maybe," giving the school a headcount ahead of time.
- Automatic reminder notifications (e.g., 1 week before, 1 day before, and morning-of).
- Option to attach documents ahead of the meeting (e.g., agenda, minutes template, budget proposal).
- After the meeting: proprietress/PTA secretary can upload minutes or a summary, visible to all invited parents/staff, plus any action items or resolutions.
- Meeting history log, so past PTA meetings and minutes are archived and searchable.
- Optional: in-app polls/voting for PTA decisions (e.g., approving a levy or a proposed school event).

---

## 4. Data Model (Key Entities & Relationships)

- **Pupil** → belongs to one **Class**; linked to one or more **Parent/Guardian**; has many **Scores** (per subject, per term); has one **Fee Account**.
- **Class** → has one **Class Teacher**; has many **Pupils**; has many **Subjects**.
- **Subject** → belongs to one or more **Classes**; may have an assigned **Subject Teacher**.
- **Parent/Guardian** → linked to one or more **Pupils**; has login credentials; receives notifications.
- **Teacher** → assigned to one **Class** (as class teacher) and/or one or more **Subjects**.
- **Term/Session** → has many **Fee Bills**, **Assessments**, **Report Cards**.
- **Fee Item** → defined by school (name, amount, mandatory/optional, applicable class(es)); linked to each **Pupil's Fee Bill** per term.
- **Payment** → linked to a Pupil, a Fee Bill, a Term, with amount, date, method, status.

---

## 5. Roles Hierarchy for Linking (as requested)
- Each **Parent** is linked to: their **Pupil(s)** → the pupil's **Class Teacher** → and the **Proprietress** (always visible/contactable at the top).
- This means from a parent's dashboard, they should be able to see and contact: their child(ren), the relevant class teacher(s) for each child, and the proprietress/school administration — all in one place.

---

## 6. Non-Functional Requirements
- Secure login (role-based access control) — separate credentials for parents, teachers, proprietress.
- Data privacy: parents can only ever see their own children's data, never other pupils'.
- Offline-friendly for teachers entering scores in low-connectivity areas, syncing when online.
- Scalable to handle multiple classes, multiple arms (e.g., Primary 4A, 4B) if the school grows.
- Audit trail for fee payments and score entries (who entered what, when).
- Backup/export of all academic and financial records (e.g., to Excel/PDF) for the proprietress.

---

## 7. Suggested Core Screens
1. **Login/Role Selection** (Parent / Teacher / Proprietress / Admin / Bus Driver-Attendant)
2. **Proprietress Dashboard** — school-wide overview: pupils, classes, fees collected vs. outstanding, staff attendance snapshot, upcoming meetings, announcements
3. **Class Teacher Dashboard** — pupil list, attendance, score entry, class performance summary
4. **Parent Dashboard** — child selector (if multiple children), grades/report card, fee summary, payment screen, messages, announcements
5. **Pupil Profile** — bio-data, class, parent(s), photo, admission info
6. **Result/Report Card View** — subject-by-subject grades, term result, position, remarks
7. **Fee Breakdown & Payment Screen** — itemized bill, amount paid, balance, "Pay Now" button, payment history/receipts
8. **Messaging/Announcements**
9. **Staff Directory & Attendance Screen** — clock-in/out, leave requests, attendance register (proprietress view)
10. **Calendar & Meetings Screen** — school calendar, PTA/meeting details, RSVP, minutes archive
11. **Settings/Profile Management**

---

## 9. Report Card Layout

The report card is auto-generated per pupil, per term, and should be viewable in-app and exportable/downloadable as a PDF. Suggested layout, top to bottom:

**Header**
- School logo, name, address, and motto
- Report title: e.g., "Second Term Result Sheet, 2025/2026 Session"

**Pupil Information Bar**
- Pupil's photo (small, top corner)
- Full name, Admission Number, Class (e.g., Primary 4), Gender, Age
- Number of times school opened this term / Number of times present / Number of times absent
- Next term begins (date)

**Academic Performance Table**
| Subject | CA1 (20) | CA2 (20) | Exam (60) | Total (100) | Grade | Class Average | Position | Remark |
|---|---|---|---|---|---|---|---|---|
| English Studies | | | | | | | | |
| Mathematics | | | | | | | | |
| Basic Science | | | | | | | | |
| ... (all subjects for that class) | | | | | | | | |

- **Total Score / Overall Average** row at the bottom of the table.
- **Overall Position in Class** (e.g., "5th out of 32 pupils").
- **Grading key** shown below the table, e.g.:
  - A = 70–100 (Excellent)
  - B = 60–69 (Very Good)
  - C = 50–59 (Good)
  - D = 40–49 (Fair)
  - F = 0–39 (Fail)
  (Grading scale should be configurable by the proprietress.)

**Affective & Psychomotor Domain (Skills/Behavior Rating)** — optional but common in Nigerian primary schools:
- A rating scale (e.g., 1–5 or Excellent/Good/Fair/Poor) for: Punctuality, Neatness, Handwriting, Attentiveness, Relationship with Peers, Sports/Games, Leadership, Honesty, Obedience, etc.

**Remarks Section**
- Class Teacher's comment (free text, auto-suggested based on performance but editable).
- Proprietress's/Head Teacher's comment.
- Signature line/space for both (can be a stored e-signature image).

**Footer**
- Fee status note (optional): e.g., "Fees fully paid" or "Balance outstanding — see Fees tab" — flagged but without cluttering the academic report.
- Date report was generated.

**In-app extras beyond the printable PDF:**
- A performance trend graph showing the pupil's average score across the last 3–5 terms, so parents can see improvement or decline at a glance.
- Tap into any subject row to see a breakdown of individual test scores that made up that subject's total.
- Toggle to compare current term result side-by-side with the previous term.

---

## 10. Optional Enhancements to Consider
- School calendar/events integration.
- Homework/assignment posting per class.
- Library or book inventory tracking (tied to the mandatory "school books" fee item).
- Automated end-of-term promotion based on pass criteria set by the proprietress.
