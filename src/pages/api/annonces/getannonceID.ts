import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  const { id } = req.query;

  if (!id || Array.isArray(id)) {
    return res.status(400).json({ message: "ID invalide" });
  }

  try {
    const annonceId = parseInt(id as string);
    const annonce = await prisma.annonce.findUnique({
      where: { id: annonceId },
      include: {
        photos: true,
        equipements: true,
        disponibilites: true,
        user: true,
      },
    });

    if (!annonce) {
      return res.status(404).json({ message: "Annonce non trouvée" });
    }

    // Déterminer si l'annonce est disponible aujourd'hui
    const today = new Date();
    const disponible = annonce.disponibilites.some((d: any) => {
      const start = new Date(d.startDate);
      const end = new Date(d.endDate);
      return today >= start && today <= end;
    });

    const statut = disponible ? "Disponible" : "Indisponible";
    const couleurStatut = disponible ? "bg-green-500" : "bg-red-500";

    res.status(200).json({
      ...annonce,
      statut,
      couleurStatut,
    });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
}
