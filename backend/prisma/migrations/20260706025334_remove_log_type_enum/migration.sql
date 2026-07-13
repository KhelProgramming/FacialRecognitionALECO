/*
  Warnings:

  - You are about to drop the column `log_type` on the `AttendanceLog` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "AttendanceLog" DROP COLUMN "log_type";

-- DropEnum
DROP TYPE "LogType";
