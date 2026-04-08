import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient, ReservationStatus } from "@prisma/client";
import jwt from "jsonwebtoken";
import { isWithinInterval, subHours } from "date-fns";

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

  const { reservationId, reservationCode } = req.body;
  if (!reservationId || !reservationCode) {
    return res.status(400).json({ message: "Champs requis manquants." });
  }

  try {
    const reservation = await prisma.reservation.findUnique({
      where: { id: reservationId },
      include: {
        annonce: true, // pour vérifier le propriétaire
      },
    });

    if (!reservation) {
      return res.status(404).json({ message: "Réservation introuvable." });
    }

    if (reservation.annonce.userId !== parseInt(decoded.userId)) {
      return res.status(403).json({ message: "Non autorisé à valider cette réservation." });
    }

    const now = new Date();
    const start = new Date(reservation.startDate);

    // Vérifie si on est dans les 24h avant le début
    if (now < subHours(start, 24)) {
      return res.status(400).json({ message: "Le code ne peut être validé que 24h avant la réservation." });
    }

    if (reservation.pickupCode !== reservationCode) {
      return res.status(400).json({ message: "Code de retrait invalide." });
    }

   const updated = await prisma.reservation.update({
  where: { id: reservationId },
  data: { status: ReservationStatus.in_progress },
});


    return res.status(200).json({ message: "Réservation validée, voiture récupérée.", reservation: updated });

  } catch (error: any) {
    console.error("Erreur validation code :", error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
}
