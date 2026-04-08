import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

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

  const { reservationId } = req.body;

  if (!reservationId) {
    return res.status(400).json({ message: "ID de réservation manquant." });
  }

  try {
    // Vérifie que la réservation existe et appartient à l'utilisateur
    const reservation = await prisma.reservation.findUnique({
      where: { id: reservationId },
    });

    if (!reservation) {
      return res.status(404).json({ message: "Réservation introuvable." });
    }

    if (reservation.userId !== parseInt(userId)) {
      return res.status(403).json({ message: "Accès refusé. Cette réservation ne vous appartient pas." });
    }

    // Mettre à jour le statut à "cancelled"
    const updatedReservation = await prisma.reservation.update({
      where: { id: reservationId },
      data: { status: "cancelled" },
    });

    return res.status(200).json({ message: "Réservation annulée.", reservation: updatedReservation });
  } catch (error: any) {
    console.error("Erreur lors de l'annulation :", error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
}
