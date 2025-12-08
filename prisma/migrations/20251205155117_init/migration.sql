/*
  Warnings:

  - You are about to drop the column `studentNo` on the `Student` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Student" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "fatherName" TEXT,
    "motherName" TEXT,
    "dob" DATETIME,
    "gender" TEXT,
    "mobile" TEXT NOT NULL,
    "whatsAppNo" TEXT,
    "parentMobile" TEXT,
    "email" TEXT,
    "aadharNo" TEXT,
    "profilePicture" TEXT,
    "addressPresent" TEXT,
    "addressPermanent" TEXT,
    "schoolName" TEXT,
    "shift" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "paymentReminderDay" INTEGER,
    "monthlyFee" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Student" ("addressPermanent", "addressPresent", "createdAt", "dob", "email", "fatherName", "gender", "id", "isActive", "mobile", "motherName", "name", "paymentReminderDay", "schoolName", "shift", "updatedAt") SELECT "addressPermanent", "addressPresent", "createdAt", "dob", "email", "fatherName", "gender", "id", "isActive", "mobile", "motherName", "name", "paymentReminderDay", "schoolName", "shift", "updatedAt" FROM "Student";
DROP TABLE "Student";
ALTER TABLE "new_Student" RENAME TO "Student";
CREATE TABLE "new_WhatsAppLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "studentId" INTEGER NOT NULL,
    "message" TEXT NOT NULL,
    "templateUsed" TEXT,
    "status" TEXT NOT NULL,
    "response" TEXT,
    "sentAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WhatsAppLog_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_WhatsAppLog" ("createdAt", "id", "message", "response", "status", "studentId", "templateUsed") SELECT "createdAt", "id", "message", "response", "status", "studentId", "templateUsed" FROM "WhatsAppLog";
DROP TABLE "WhatsAppLog";
ALTER TABLE "new_WhatsAppLog" RENAME TO "WhatsAppLog";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
