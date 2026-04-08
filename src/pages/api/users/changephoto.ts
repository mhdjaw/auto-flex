import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "changeme123";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "PUT") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  // Vérification du token
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token manquant ou invalide" });
  }

  const token = authHeader.split(" ")[1];
  let decoded: any;

  try {
    decoded = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ error: "Token invalide" });
  }

  const userId = decoded.userId;
  const { imageUrl } = req.body;

  if (!imageUrl) {
    return res.status(400).json({ error: "imageUrl est requis" });
  }

  try {
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        photoProfil: imageUrl,
      },
    });

    res.status(200).json({ message: "Photo de profil mise à jour", user: updatedUser });
  } catch (error) {
    console.error("Erreur mise à jour photo profil :", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
}
