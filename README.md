# CUT – Barbershop Booking App (Expo + Supabase)

CUT is a production‑ready mobile app (iOS & Android) for managing a modern barbershop.  
It supports **three roles** – client, barber, and admin – all in a single codebase, with role‑based navigation and permissions.

---

## Tech Stack

- **Frontend**
  - React Native + Expo (TypeScript)
  - Expo Router (file‑based navigation)
  - Expo Notifications (local push)
- **Backend**
  - Supabase (Postgres + Auth + Edge Functions)
  - Row Level Security (RLS) for role‑based access
- **Other**
  - `date-fns` + `date-fns-tz` for time calculations in `Europe/Sarajevo`
  - AsyncStorage for local preferences (language, read notifications)
  - Custom dark + gold design system

---

## Roles & Panels

### Client panel

- Browse services and barbers
- **Booking flow**:
  1. Select service (name, duration, price)
  2. Select barber
  3. Select date & time (only free slots)
- View **upcoming** and **past** appointments
- Cancel / reschedule with a **30‑minute rule** (cannot change very last minute)
- Notifications screen with read/archive tabs
- Profile:
  - Update account
  - Change language (Serbian / English)
  - Delete account (via secure Edge Function)

### Barber panel

- Daily schedule view with appointments and personal breaks
- See:
  - time range
  - service
  - client name
  - current status
- Update appointment status: `upcoming`, `arrived`, `completed`, `no_show`, `canceled`
- Add / edit / delete **breaks**:
  - Breaks are per‑barber (not global)
  - Cannot overlap existing appointments

### Admin panel

- Dashboard with today’s appointments and per‑barber overview
- Manage barbers:
  - Activate / deactivate
  - Set profession level
  - Assign barber role to an existing user **by email** (Edge Function)
- Appointments:
  - Filter by date range, barber, status
- Settings:
  - Shop working hours (global, e.g. 09:00–17:00)
  - Services CRUD (name, duration 30/45, price)
  - Default language for the shop

---

## Data Model (Supabase)

Key tables (simplified):

- `profiles`
  - `id` (PK, FK → `auth.users.id`)
  - `role` (`client` | `barber` | `admin`)
  - `full_name`
- `services`
  - `id`
  - `name`
  - `duration_minutes` (30 or 45)
  - `price`
  - `active`
- `barbers`
  - `id` (FK → `profiles.id`)
  - `display_name`
  - `active`
- `shop_settings`
  - `id` (single row, default 1)
  - `open_time`, `close_time`
  - `default_language` (`sr` | `en`)
- `barber_breaks`
  - `id`
  - `barber_id` (FK → `barbers.id`)
  - `break_start`, `break_end`
- `appointments`
  - `id`
  - `client_id`, `barber_id`, `service_id`
  - `start_time`, `end_time`
  - `status` (`upcoming`, `arrived`, `completed`, `no_show`, `canceled`)
  - `internal_note`
  - `notification_ids` (JSON with scheduled notification handles)

**Constraints & rules:**

- Timezone is always handled as **Europe/Sarajevo**
- Appointments:
  - cannot overlap each other for the same barber
  - cannot overlap barber breaks
- Client can cancel or reschedule only if `start_time >= now() + 30 minutes`

---

## Row Level Security (RLS)

RLS is enabled on all main tables. Examples:

- `profiles`
  - user can read/update **own** profile (except `role`)
  - only admin can change `role`
- `services`, `barbers`, `shop_settings`
  - everyone can read public data
  - only admin can write
- `barber_breaks`
  - barber can CRUD only own breaks
  - admin can CRUD all
  - clients have no access
- `appointments`
  - client can read/create appointments where `client_id = auth.uid()`
  - client can cancel/reschedule within time rule
  - barber can read/update appointments where `barber_id = auth.uid()`
  - admin has full access

---

## Edge Functions

### `delete-account`

Deletes **all data for the logged‑in user** and then removes the Auth user:

- Cascades through:
  - `appointments`
  - `barber_breaks`
  - `barbers`
  - `profiles`
- Uses service role key on the server side (never in the app)
- Called from the client with the user’s JWT in the `Authorization` header

### `assign-barber-by-email`

Assigns the **barber role to an existing user**:

- Authenticates caller and checks they are `admin`
- Looks up user in Supabase Auth by email
- Sets `profiles.role = 'barber'` for that user
- Upserts into `barbers` with `display_name`
- Used from the Admin → Barbers screen (add barber by email)

---

## Notifications

- Implemented with **Expo Notifications** (local scheduled push)
- When an appointment is created:
  - schedules notifications 24 hours, 1 hour, and 30 minutes before start
- When appointment is cancelled or rescheduled:
  - existing notifications are cancelled / updated using stored `notification_ids`
- Client Notifications screen:
  - tabs: **Unread** and **Archive**
  - unread items automatically move to archive after 5 days or when opened

---

## Internationalization (i18n)

- Two locales: **Serbian (`sr`)** and **English (`en`)**
- All UI strings defined in JSON (`src/i18n/sr.json`, `src/i18n/en.json`)
- `LocaleContext`:
  - loads saved locale from AsyncStorage
  - falls back to `shop_settings.default_language`
  - exposes `t(key, params?)` function with interpolation
- Client Profile → Language:
  - user can switch between `Srpski` and `English`
  - choice is persisted on the device

---

## Getting started (local)

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   Create a `.env` file (or use your Expo env system) with:

   ```bash
   EXPO_PUBLIC_SUPABASE_URL=<your-supabase-url>
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-supabase-anon-key>
   ```

   Edge Functions (`delete-account`, `assign-barber-by-email`) use the **service role key** only on the server side (Supabase dashboard secrets) – never in the mobile app.

3. **Run the app**

   **For Expo Go (recommended for quick testing):**
   ```bash
   npm run start:lan
   ```
   Then scan the QR code with Expo Go app on your phone (make sure phone and computer are on the same WiFi network).

   **Alternative methods:**
   ```bash
   npm start              # Standard start
   npm run start:tunnel   # Use tunnel if LAN doesn't work
   npm run start:clear    # Clear cache and restart
   ```

   **📱 For detailed Expo Go setup instructions**, see [.expo-go-guide.md](.expo-go-guide.md)

   **For development build:**
   ```bash
   npx expo run:android
   npx expo run:ios
   ```

---

## Demo credentials

For quick testing of the admin panel in a demo environment:

- **Admin**
  - Email: `admin@gmail.com`
  - Password: `123456`

Roles are controlled in the `profiles` table (`role = 'client' | 'barber' | 'admin'`) and, for barbers, in the `barbers` table (`id = profiles.id`).

---

## What this project demonstrates

- Building a **real, multi‑role product** with Expo & Supabase
- Designing a consistent dark/gold UI system
- Implementing non‑trivial business rules:
  - booking flow with time rules and availability
  - barber breaks and overlap protection
  - local push notifications lifecycle
- Secure data handling:
  - RLS‑based permissions instead of trusting the frontend
  - Edge Functions for sensitive operations (delete account, assign barber)
- Full i18n support and role‑based navigation in a mobile app