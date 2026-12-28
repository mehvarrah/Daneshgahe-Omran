-- 005_allow_negative_exam_score.sql
-- Allow negative net exam scores (e.g. Sanjesh 3:1 negative marking down to -total).
DO $$
DECLARE
  con RECORD;
BEGIN
  FOR con IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'exam_attempts'::regclass
      AND contype = 'c'
      AND (
        conname = 'exam_attempts_score_check'
        OR pg_get_constraintdef(oid) LIKE '%score >= 0%'
      )
  LOOP
    EXECUTE format('ALTER TABLE exam_attempts DROP CONSTRAINT IF EXISTS %I', con.conname);
  END LOOP;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'exam_attempts'::regclass
      AND conname = 'exam_attempts_score_bounds_check'
  ) THEN
    ALTER TABLE exam_attempts
      ADD CONSTRAINT exam_attempts_score_bounds_check
      CHECK (score >= -total AND score <= total);
  END IF;
END $$;
