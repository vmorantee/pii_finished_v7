CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE "Skill" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "is_custom" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ApplicantSkill" (
    "id" TEXT NOT NULL,
    "applicantProfileId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "level" INTEGER NOT NULL,

    CONSTRAINT "ApplicantSkill_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PostingSkill" (
    "id" TEXT NOT NULL,
    "postingId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "level" INTEGER NOT NULL,

    CONSTRAINT "PostingSkill_pkey" PRIMARY KEY ("id")
);

INSERT INTO "Skill" ("id", "name", "is_custom", "createdAt", "updatedAt")
SELECT gen_random_uuid()::TEXT, skill_name, false, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM (
    SELECT DISTINCT trim(skill_name) AS skill_name
    FROM (
        SELECT unnest("skills") AS skill_name FROM "ApplicantProfile"
        UNION
        SELECT unnest("requiredSkills") AS skill_name FROM "InternshipPosting"
    ) source
    WHERE trim(skill_name) <> ''
) normalized
ON CONFLICT DO NOTHING;

INSERT INTO "ApplicantSkill" ("id", "applicantProfileId", "skillId", "level")
SELECT gen_random_uuid()::TEXT, profile."id", skill."id", 3
FROM "ApplicantProfile" profile
CROSS JOIN LATERAL unnest(profile."skills") AS profile_skill(name)
JOIN "Skill" skill ON skill."name" = trim(profile_skill.name)
ON CONFLICT DO NOTHING;

INSERT INTO "PostingSkill" ("id", "postingId", "skillId", "level")
SELECT gen_random_uuid()::TEXT, posting."id", skill."id", 3
FROM "InternshipPosting" posting
CROSS JOIN LATERAL unnest(posting."requiredSkills") AS posting_skill(name)
JOIN "Skill" skill ON skill."name" = trim(posting_skill.name)
ON CONFLICT DO NOTHING;

ALTER TABLE "ApplicantProfile" DROP COLUMN "skills";
ALTER TABLE "InternshipPosting" DROP COLUMN "requiredSkills";

CREATE UNIQUE INDEX "Skill_name_key" ON "Skill"("name");
CREATE UNIQUE INDEX "ApplicantSkill_applicantProfileId_skillId_key" ON "ApplicantSkill"("applicantProfileId", "skillId");
CREATE INDEX "ApplicantSkill_skillId_idx" ON "ApplicantSkill"("skillId");
CREATE UNIQUE INDEX "PostingSkill_postingId_skillId_key" ON "PostingSkill"("postingId", "skillId");
CREATE INDEX "PostingSkill_skillId_idx" ON "PostingSkill"("skillId");

ALTER TABLE "ApplicantSkill"
ADD CONSTRAINT "ApplicantSkill_level_check"
CHECK ("level" >= 1 AND "level" <= 5);

ALTER TABLE "PostingSkill"
ADD CONSTRAINT "PostingSkill_level_check"
CHECK ("level" >= 1 AND "level" <= 5);

ALTER TABLE "ApplicantSkill" ADD CONSTRAINT "ApplicantSkill_applicantProfileId_fkey" FOREIGN KEY ("applicantProfileId") REFERENCES "ApplicantProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ApplicantSkill" ADD CONSTRAINT "ApplicantSkill_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PostingSkill" ADD CONSTRAINT "PostingSkill_postingId_fkey" FOREIGN KEY ("postingId") REFERENCES "InternshipPosting"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PostingSkill" ADD CONSTRAINT "PostingSkill_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;
