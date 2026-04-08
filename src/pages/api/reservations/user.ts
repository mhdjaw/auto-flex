// pages/api/reservations/user.ts

import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  // Authentification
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
  const type = req.query.type;

  if (!type || (type !== "mes-reservations" && type !== "sur-mes-annonces")) {
    return res.status(400).json({ message: "Type de filtre invalide. Utilisez 'mes-reservations' ou 'sur-mes-annonces'." });
  }

  try {
    let reservations;

    if (type === "mes-reservations") {
      // Réservations que j'ai faites sur les annonces des autres
      reservations = await prisma.reservation.findMany({
        where: { userId: userId },
        include: {
          annonce: {
            include: {
              photos: true,
              user: true, // propriétaire de l'annonce
            },
          },
        },
        orderBy: { startDate: "desc" },
      });
    } else if (type === "sur-mes-annonces") {
      // Réservations que les autres ont faites sur mes annonces
      reservations = await prisma.reservation.findMany({
        where: {
          annonce: {
            userId: userId,
          },
        },
        include: {
          annonce: {
            include: {
              photos: true,
              user: true, // propriétaire = moi ici
            },
          },
          user: true, // celui qui a fait la réservation
        },
        orderBy: { startDate: "desc" },
      });
    }

    return res.status(200).json(reservations);
  } catch (error: any) {
    console.error("Erreur lors de la récupération des réservations :", error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
}
