-- Enable Realtime for appointments so the booking slots list updates when
-- a term is reserved or canceled (useBarberAvailability subscribes to INSERT/UPDATE).
-- If this fails with "already a member of publication", the table is already enabled.
alter publication supabase_realtime add table public.appointments;
