-- JoSAA cutoffs need quota, gender pool, round and a source note.
ALTER TABLE "admission_cutoffs" ADD COLUMN "quota" TEXT;
ALTER TABLE "admission_cutoffs" ADD COLUMN "gender" TEXT;
ALTER TABLE "admission_cutoffs" ADD COLUMN "round" INTEGER;
ALTER TABLE "admission_cutoffs" ADD COLUMN "source" TEXT;
