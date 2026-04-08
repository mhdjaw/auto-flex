/*
  Warnings:

  - Added the required column `photoPrincipale` to the `Annonce` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Annonce" ADD COLUMN     "autresPhotos" TEXT[],
ADD COLUMN     "photoPrincipale" TEXT NOT NULL;
