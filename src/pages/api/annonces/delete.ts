// pages/api/annonces/delete.ts
import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "DELETE") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  const { id } = req.query;

  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "ID d'annonce manquant ou invalide" });
  }

  try {
    const annonceId = parseInt(id);

    // Supprimer les relations associées (ordre important à respecter)
    await prisma.photo.deleteMany({ where: { annonceId } });
    await prisma.disponibilite.deleteMany({ where: { annonceId } });

    // Supprimer les relations many-to-many (équipements)
    await prisma.annonce.update({
      where: { id: annonceId },
      data: {
        equipements: {
          set: [] // dissocie tous les équipements
        }
      }
    });

    // Supprimer l'annonce
    await prisma.annonce.delete({ where: { id: annonceId } });

    res.status(200).json({ message: "Annonce supprimée avec succès" });
  } catch (error: any) {
    console.error("Erreur lors de la suppression :", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
}
