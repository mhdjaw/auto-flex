/*
  Warnings:

  - Added the required column `pickupCode` to the `Reservation` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Reservation" ADD COLUMN     "pickupCode" TEXT NOT NULL;
