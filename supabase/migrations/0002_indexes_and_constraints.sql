-- ============================================================
-- EduClash — Migration 0002: Indexes & Data-Integrity Constraints
-- Run once against an existing schema (created from schema.sql).
--
-- Purpose:
--   1. Add indexes on the foreign-key columns that RPCs and client
--      hooks filter on, so lookups use an index instead of a seq scan.
--   2. Prevent a user from submitting more than one attempt per
--      challenge, which would corrupt complete_challenge().
--
-- NOTE: If the quiz_attempts table already contains duplicate
-- (challenge_id, user_id) rows, the unique index below will fail.
-- De-duplicate first, e.g.:
--   DELETE FROM quiz_attempts a
--   USING quiz_attempts b
--   WHERE a.challenge_id IS NOT NULL
--     AND a.challenge_id = b.challenge_id
--     AND a.user_id = b.user_id
--     AND a.ctid > b.ctid;
-- ============================================================

-- ------------------------------------------------------------
-- 1. Foreign-key indexes (hot query paths)
-- ------------------------------------------------------------

-- quiz_attempts: read by challenge, by user, and by quiz
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_challenge_id ON quiz_attempts (challenge_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_id      ON quiz_attempts (user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz_id      ON quiz_attempts (quiz_id);

-- questions: always fetched by parent quiz
CREATE INDEX IF NOT EXISTS idx_questions_quiz_id ON questions (quiz_id);

-- challenges: listed per participant and joined to quiz
CREATE INDEX IF NOT EXISTS idx_challenges_challenger_id ON challenges (challenger_id);
CREATE INDEX IF NOT EXISTS idx_challenges_challenged_id ON challenges (challenged_id);
CREATE INDEX IF NOT EXISTS idx_challenges_quiz_id       ON challenges (quiz_id);

-- materials: listed per owner and per folder
CREATE INDEX IF NOT EXISTS idx_materials_owner_id  ON materials (owner_id);
CREATE INDEX IF NOT EXISTS idx_materials_folder_id ON materials (folder_id);

-- other frequently filtered FKs
CREATE INDEX IF NOT EXISTS idx_friendships_friend_id  ON friendships (friend_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id   ON team_members (user_id);
CREATE INDEX IF NOT EXISTS idx_folders_owner_id       ON folders (owner_id);
CREATE INDEX IF NOT EXISTS idx_quizzes_creator_id     ON quizzes (creator_id);

-- ------------------------------------------------------------
-- 2. One attempt per user per challenge
-- ------------------------------------------------------------
-- Partial unique index: solo attempts (challenge_id IS NULL) are
-- unrestricted; challenge attempts are unique per (challenge, user).
CREATE UNIQUE INDEX IF NOT EXISTS quiz_attempts_one_per_challenge
  ON quiz_attempts (challenge_id, user_id)
  WHERE challenge_id IS NOT NULL;
