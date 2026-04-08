// pages/api/annonces/top.ts

import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  try {
    const annonces = await prisma.annonce.findMany({
      take: 6,
      orderBy: [
        { note: 'desc' },
        { nombrelocation: 'desc' },
      ],
      include: {
        user: true,
        photos: true,
        equipements: true,
        disponibilites: true,
        _count: {
          select: {
            reservations: true,
          },
        },
      },
    });

   
    return res.status(200).json(annonces);
  } catch (error) {
    console.error("Erreur lors de la récupération des meilleures annonces :", error);
    return res.status(500).json({ error: "Erreur serveur" });
  }
}
