-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "dateNaissance" TIMESTAMP(3),
    "numero_telephone" TEXT,
    "typePieceIdentite" TEXT,
    "numeroPieceIdentite" TEXT,
    "dateExpirationPiece" TIMESTAMP(3),
    "numeroPermis" TEXT,
    "dateObtentionPermis" TIMESTAMP(3),
    "dateExpirationPermis" TIMESTAMP(3),
    "estValide" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
