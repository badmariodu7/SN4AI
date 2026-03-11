-- AlterTable
ALTER TABLE "EvalSession" ADD COLUMN     "academicLevel" TEXT,
ADD COLUMN     "academicSession" TEXT,
ADD COLUMN     "studentFirstName" TEXT,
ADD COLUMN     "studentLastName" TEXT;

-- AlterTable
ALTER TABLE "Evaluation" ADD COLUMN     "academicLevel" TEXT,
ADD COLUMN     "academicSession" TEXT;
