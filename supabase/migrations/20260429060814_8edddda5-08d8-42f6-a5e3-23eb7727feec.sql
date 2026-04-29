
ALTER TABLE public.city_reports ADD COLUMN IF NOT EXISTS photo_url TEXT;

INSERT INTO storage.buckets (id, name, public)
VALUES ('report-photos', 'report-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view report photos" ON storage.objects;
CREATE POLICY "Public can view report photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'report-photos');

DROP POLICY IF EXISTS "Users can upload their own report photos" ON storage.objects;
CREATE POLICY "Users can upload their own report photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'report-photos'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can delete their own report photos" ON storage.objects;
CREATE POLICY "Users can delete their own report photos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'report-photos'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
