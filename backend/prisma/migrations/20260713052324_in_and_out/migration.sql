-- AlterTable
ALTER TABLE "AttendanceLog" ADD COLUMN     "direction" TEXT NOT NULL DEFAULT 'UNKNOWN';

-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true;
