import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import { differenceInDays } from "date-fns";
import { sendConfirmationEmail } from "../utils/sendConfirmationEmail"; // 🔄 ajuste selon ton alias
import { generatePickupCode } from "../utils/generatePickupCode"; // idem

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token manquant" });
  }

  const token = authHeader.split(" ")[1];
  let decoded: any;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET || "SECRET_KEY");
  } catch (err) {
    return res.status(401).json({ message: "Token invalide" });
  }

  const userId = decoded.userId;
  const userEmail = decoded.email;

  if (!userId || !userEmail) {
    return res.status(400).json({ message: "Informations utilisateur manquantes dans le token." });
  }

  const { annonceId, startDate, endDate, totalPrice } = req.body;

  if (!annonceId || !startDate || !endDate) {
    return res.status(400).json({ message: "Champs requis manquants." });
  }

  try {
    // Vérification de la disponibilité
    const conflits = await prisma.reservation.findMany({
      where: {
        annonceId,
        OR: [
          {
            startDate: { lte: new Date(endDate) },
            endDate: { gte: new Date(startDate) },
          },
        ],
      },
    });

    if (conflits.length > 0) {
      return res.status(409).json({ message: "L'annonce n'est pas disponible aux dates choisies." });
    }

const pickupCode = await generatePickupCode();

    const reservation = await prisma.reservation.create({
      data: {
        annonceId,
        userId: parseInt(userId),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        totalPrice,
        status: "confirmed",
        pickupCode,
      },
    });

    // Envoi de l'e-mail
    await sendConfirmationEmail(userEmail, pickupCode);

    return res.status(201).json({ message: "Réservation créée", reservation });
  } catch (error: any) {
    console.error("Erreur création réservation :", error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
}
