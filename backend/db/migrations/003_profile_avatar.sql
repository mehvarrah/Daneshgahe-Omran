-- Add nullable profile avatar URL column (preset /images/avatars/*.webp or bounded base64 raster data URL)
ALTER TABLE user_profiles
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;
