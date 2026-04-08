import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Méthode non autorisée" });
  }

  try {
    const authHeader = req.headers.authorization;
console.log("Auth header:", authHeader);

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token manquant" });
    }

    const token = authHeader.split(" ")[1];

    // Décode le token (remplace "SECRET_KEY" par ta clé secrète JWT)
    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "SECRET_KEY");
    } catch (err) {
      return res.status(401).json({ message: "Token invalide" });
    }

    const userId = decoded.userId; // ou decoded.userId selon ta structure

    if (!userId) {
      return res.status(401).json({ message: "User non identifié dans le token" });
    }

    // Récupérer les annonces du user connecté
    const annonces = await prisma.annonce.findMany({
      where: { userId },
      include: {
        photos: true,
        equipements: true,
        disponibilites: true,
      },
    });

    res.status(200).json({ annonces });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
}
