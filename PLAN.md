# CUT – Project Plan

## Goal
Build a premium barbershop booking app (iOS + Android) using Expo + Supabase.

## Core Rules
- One app, role-based UI (client, barber, admin)
- No role selection on signup
- Client is default role
- Barber/Admin roles assigned manually in Supabase
- Use Supabase MCP
- Use Publishable + Secret keys only
- Timezone: Europe/Sarajevo
- No buffer between appointments

## Phases

### Phase 1 – Foundation
- Theme (dark + gold)
- Navigation skeleton
- i18n (SR / EN)

### Phase 2 – Auth & Roles
- Supabase auth
- Fetch role after login
- Role-based routing

### Phase 3 – Booking Core
- Services
- Barber list
- Slot generation (30/45 min)
- Appointments CRUD

### Phase 4 – Barber Panel
- Schedule view
- Appointment status
- Break management (per barber)

### Phase 5 – Admin Panel
- Dashboard
- Barbers
- Services
- Shop settings

### Phase 6 – Notifications
- Local push notifications (24h / 1h / 30m)

## Design Guidelines
- Inspired by Cutlio (premium, minimal)
- Dark UI + warm gold accents
- Large spacing, rounded corners
