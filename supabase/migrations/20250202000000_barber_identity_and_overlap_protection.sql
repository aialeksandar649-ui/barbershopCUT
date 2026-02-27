-- Barber identity: barbers.id MUST equal profiles.id (which equals auth.users.id).
-- Enforce/document at DB level and add overlap protection for appointments and breaks.

-- 1) Document barber identity (barbers.id is PK and references profiles.id per schema)
COMMENT ON TABLE public.barbers IS 'Barber accounts: barbers.id MUST equal profiles.id (which equals auth.users.id). Each row is a barber profile; id is the same UUID as in profiles and auth.users.';

-- 2) Ensure barbers.id references profiles.id (idempotent: no-op if already exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint c
    JOIN pg_class t ON c.conrelid = t.oid
    JOIN pg_namespace n ON t.relnamespace = n.oid
    WHERE n.nspname = 'public' AND t.relname = 'barbers'
      AND c.contype = 'f'
      AND c.confrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.barbers
      ADD CONSTRAINT barbers_id_fkey
      FOREIGN KEY (id) REFERENCES public.profiles(id) ON DELETE CASCADE;
  END IF;
END $$;

-- 3) Extension for exclusion constraints (barber_id WITH =)
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 4) No overlapping non-canceled appointments per barber
ALTER TABLE public.appointments
  DROP CONSTRAINT IF EXISTS appointments_no_overlap_per_barber;

ALTER TABLE public.appointments
  ADD CONSTRAINT appointments_no_overlap_per_barber
  EXCLUDE USING gist (
    barber_id WITH =,
    tstzrange(start_time, end_time) WITH &&
  ) WHERE (status IS DISTINCT FROM 'canceled');

-- 5) No overlapping breaks per barber
ALTER TABLE public.barber_breaks
  DROP CONSTRAINT IF EXISTS barber_breaks_no_overlap_per_barber;

ALTER TABLE public.barber_breaks
  ADD CONSTRAINT barber_breaks_no_overlap_per_barber
  EXCLUDE USING gist (
    barber_id WITH =,
    tstzrange(break_start, break_end) WITH &&
  );

-- 6) Trigger: a break must not overlap any non-canceled appointment for that barber
CREATE OR REPLACE FUNCTION public.check_break_vs_appointments()
RETURNS TRIGGER AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.appointments a
    WHERE a.barber_id = NEW.barber_id
      AND a.status IS DISTINCT FROM 'canceled'
      AND tstzrange(a.start_time, a.end_time) && tstzrange(NEW.break_start, NEW.break_end)
  ) THEN
    RAISE EXCEPTION 'break_overlaps_appointment: Break cannot overlap an existing appointment for this barber.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS check_break_vs_appointments ON public.barber_breaks;
CREATE TRIGGER check_break_vs_appointments
  BEFORE INSERT OR UPDATE ON public.barber_breaks
  FOR EACH ROW EXECUTE FUNCTION public.check_break_vs_appointments();

-- 7) Trigger: a non-canceled appointment must not overlap any break for that barber
CREATE OR REPLACE FUNCTION public.check_appointment_vs_breaks()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM 'canceled' AND EXISTS (
    SELECT 1 FROM public.barber_breaks b
    WHERE b.barber_id = NEW.barber_id
      AND tstzrange(b.break_start, b.break_end) && tstzrange(NEW.start_time, NEW.end_time)
  ) THEN
    RAISE EXCEPTION 'appointment_overlaps_break: Appointment cannot overlap a barber break.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS check_appointment_vs_breaks ON public.appointments;
CREATE TRIGGER check_appointment_vs_breaks
  BEFORE INSERT OR UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.check_appointment_vs_breaks();
