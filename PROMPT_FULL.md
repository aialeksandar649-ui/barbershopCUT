You are a senior full-stack mobile engineer and product designer.

Build a production-ready, polished MVP for a cross-platform (iOS + Android) barbershop booking app named “CUT”.

════════════════════════════════════
TECH STACK (MANDATORY)
════════════════════════════════════
- React Native + Expo + TypeScript
- Supabase (Postgres + Auth)
- Supabase MCP for database control
- Expo Notifications (local scheduled push)

SUPABASE RULES (STRICT)
- Use Supabase MCP to define schema and RLS.
- Use ONLY:
  - Publishable API key (client)
  - Secret API key (admin/seed/server)
- NEVER use legacy anon or service_role keys.
- Security must rely on RLS, not frontend logic.

════════════════════════════════════
DESIGN DIRECTION (VERY IMPORTANT)
════════════════════════════════════
Create a premium, minimal barbershop UI inspired by the *style and mood* of
“Cutlio – La Vujke Barbershop” (Google Play), but NOT a direct copy.

Design principles:
- Dark background (near-black, dark gray surfaces)
- Warm gold / beige accent (subtle, elegant)
- Modern sans-serif typography with clear hierarchy
- Large spacing, rounded corners
- Clean cards, simple line icons
- Minimal animations (fade / slide only)
- Calm, masculine, premium barbershop vibe
- No clutter, no over-designed screens

Cursor should design visually similar in *feeling*, not layout duplication.

════════════════════════════════════
LANGUAGES
════════════════════════════════════
- Full i18n support: Serbian (default) + English
- Language toggle in Profile/Settings
- All UI strings translated

════════════════════════════════════
AUTH & ROLES (NO ROLE SELECTION)
════════════════════════════════════
Roles:
- client
- barber
- admin

Rules:
- Any user who signs up becomes role = client automatically.
- There is NO role selection UI.
- Barber role is assigned manually by the owner in Supabase by changing
  profiles.role = 'barber'.
- Admin is the owner account (manual role assignment).
- App fetches role after login and renders role-specific navigation.

════════════════════════════════════
GLOBAL TIME RULES
════════════════════════════════════
- Timezone: Europe/Sarajevo
- No buffer between appointments (appointments can start back-to-back).

════════════════════════════════════
SHOP HOURS & BREAKS
════════════════════════════════════
- Shop working hours are GLOBAL for all barbers:
  default 09:00 – 17:00 (admin configurable).
- Breaks are NOT global.
- Each barber manages their own breaks inside the Barber panel.
- A barber can create multiple breaks per day.
- Breaks cannot overlap existing appointments.

════════════════════════════════════
CANCELLATION RULE
════════════════════════════════════
- Client can cancel or reschedule ONLY if the appointment is at least
  30 minutes in the future.

════════════════════════════════════
PUSH NOTIFICATIONS (LOCAL)
════════════════════════════════════
- Use Expo Notifications.
- When an appointment is booked, schedule local notifications:
  - 24 hours before
  - 1 hour before
  - 30 minutes before
- When appointment is canceled or rescheduled:
  - cancel or update scheduled notifications
- Store notification identifiers per appointment.

════════════════════════════════════
DATABASE (CREATE VIA SUPABASE MCP)
════════════════════════════════════

Tables:

1) profiles
- id uuid PK references auth.users.id
- role text CHECK IN ('client','barber','admin')
- full_name text
- created_at timestamptz default now()

2) services
- id uuid PK default gen_random_uuid()
- name text
- duration_minutes int CHECK IN (30,45)
- price numeric
- active boolean default true

3) barbers
- id uuid PK references profiles.id
- display_name text
- active boolean default true

4) shop_settings (single row)
- id int PK default 1
- open_time time default '09:00'
- close_time time default '17:00'

5) barber_breaks
- id uuid PK default gen_random_uuid()
- barber_id uuid references barbers.id
- break_start timestamptz
- break_end timestamptz
- created_at timestamptz default now()

6) appointments
- id uuid PK default gen_random_uuid()
- client_id uuid references profiles.id
- barber_id uuid references barbers.id
- service_id uuid references services.id
- start_time timestamptz
- end_time timestamptz
- status text CHECK IN ('upcoming','arrived','completed','no_show','canceled')
- internal_note text
- notification_ids jsonb
- created_at timestamptz default now()

════════════════════════════════════
ROW LEVEL SECURITY (MANDATORY)
════════════════════════════════════
Enable RLS and enforce:

- profiles:
  - user can read/update own profile (except role)
  - role can only be updated by admin

- services:
  - everyone can read active services
  - only admin can write

- barbers:
  - everyone can read active barbers
  - only admin can write

- shop_settings:
  - everyone can read
  - only admin can update

- barber_breaks:
  - barber can CRUD only their own breaks
  - admin can CRUD all
  - clients have no access

- appointments:
  - client can read/create own appointments
  - client can cancel/reschedule only if start_time >= now() + 30 minutes
  - barber can read/update appointments where barber_id = auth.uid()
  - admin has full access

Ensure no overlapping appointments per barber.
Ensure appointments cannot overlap barber breaks.

════════════════════════════════════
APP NAVIGATION (ROLE-BASED)
════════════════════════════════════

CLIENT TABS:
- Home
- Book
- Appointments
- Profile

BARBER TABS:
- Schedule
- Appointments
- Profile (includes Break management)

ADMIN TABS:
- Dashboard
- Barbers
- Appointments
- Settings

════════════════════════════════════
CLIENT FEATURES
════════════════════════════════════
- Booking flow (max 3 steps):
  1) Select service (name, duration, price)
  2) Select barber
  3) Select date & time (available slots only)
- Booking summary + confirm
- Upcoming & past appointments
- Cancel/reschedule (30 min rule)
- Profile: language toggle, shop info, logout

════════════════════════════════════
BARBER PANEL
════════════════════════════════════
- Day/week schedule view
- Appointments list:
  - time
  - service
  - client name
- Update status: arrived / completed / no_show / canceled
- Internal notes
- Manage personal breaks
- Barber NEVER sees:
  - client phone/email
  - shop revenue
  - other barbers’ data

════════════════════════════════════
ADMIN PANEL
════════════════════════════════════
- Dashboard:
  - today / week stats
  - per-barber counts
- Barbers:
  - activate/deactivate
- Appointments:
  - full list + filters
- Settings:
  - shop hours
  - services CRUD
  - default language

════════════════════════════════════
DELIVERABLES
════════════════════════════════════
- Full Expo app with clean architecture
- Supabase schema + RLS via MCP
- Premium dark/gold design system
- Slot generation logic (timezone aware)
- Local scheduled push notifications
- README explaining:
  - setup
  - Supabase keys usage
  - manual role assignment
  - booking & notification logic

Now generate the complete solution following all rules above.

Clarification: For barber accounts, barbers.id MUST equal profiles.id (which equals auth.users.id).
Implement DB-level overlap protection for appointments and breaks (exclusion constraint or equivalent).
