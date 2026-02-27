-- Add default_language to shop_settings for admin-configured default and first-launch behavior.
ALTER TABLE public.shop_settings
  ADD COLUMN IF NOT EXISTS default_language text NOT NULL DEFAULT 'sr' CHECK (default_language IN ('sr', 'en'));

COMMENT ON COLUMN public.shop_settings.default_language IS 'Default app language (sr/en). Applied on first app launch when user has no saved preference.';
