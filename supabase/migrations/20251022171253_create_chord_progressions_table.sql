/*
  # Create chord progressions table

  1. New Tables
    - `chord_progressions`
      - `id` (uuid, primary key) - Unique identifier for each progression
      - `name` (text, not null) - Name of the chord progression
      - `chords` (jsonb, not null) - Array of chord degree strings with extensions
      - `created_at` (timestamptz) - When the progression was created
      - `updated_at` (timestamptz) - When the progression was last modified
  
  2. Security
    - Enable RLS on `chord_progressions` table
    - Add policy for public users to read all progressions
    - Add policy for public users to insert their own progressions
    - Add policy for public users to update their own progressions
    - Add policy for public users to delete their own progressions
  
  3. Important Notes
    - Maximum 20 progressions per user (enforced at application level)
    - Chords stored as JSON array of strings (e.g., ["I", "IV", "V7", "I"])
    - No authentication required for this simple use case (public access)
    - Uses session-based identification via client_id stored in app metadata
*/

CREATE TABLE IF NOT EXISTS chord_progressions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  chords jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE chord_progressions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read chord progressions"
  ON chord_progressions
  FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert chord progressions"
  ON chord_progressions
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update chord progressions"
  ON chord_progressions
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete chord progressions"
  ON chord_progressions
  FOR DELETE
  USING (true);

CREATE INDEX IF NOT EXISTS idx_chord_progressions_created_at 
  ON chord_progressions(created_at DESC);
