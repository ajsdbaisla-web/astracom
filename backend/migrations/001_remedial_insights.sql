-- Remedial insights approval workflow
-- Mapped to ASTRA schema: students live in `users`, assessments in `student_exams`

-- 1. Create the Enum for the approval status
CREATE TYPE insight_status AS ENUM ('pending', 'approved', 'rejected');

-- 2. Create the Insights Table
CREATE TABLE remedial_insights (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    assessment_id UUID REFERENCES student_exams(id) ON DELETE CASCADE,

    -- The core content
    ai_draft_text TEXT NOT NULL,
    final_published_text TEXT,

    -- Workflow tracking
    status insight_status DEFAULT 'pending',

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    reviewed_at TIMESTAMP WITH TIME ZONE
);

-- 3. Create an index for faster loading of the teacher's inbox
CREATE INDEX idx_pending_insights ON remedial_insights(status) WHERE status = 'pending';
