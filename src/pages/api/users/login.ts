import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { sendVerificationEmail } from "@/lib/sendVerificationEmail";

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || "changeme123"; // Remplace par une clé forte en production !

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email et mot de passe requis" });
  }

  try {
    // Trouver l'utilisateur par email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: "Email ou mot de passe incorrect" });
    }

    // ✅ Vérifier que l'email a bien été validé
     // ✅ Vérifier que l'email a bien été validé
    if (!user.emailVerified || !user.estValide) {
      // Générer un nouveau token
      const verificationToken = crypto.randomUUID();

      // Sauvegarder le token
      await prisma.user.update({
        where: { email },
        data: { verificationToken },
      });

      // Envoi de l'email

      // Utilise ton système d'envoi d'email ici
      await sendVerificationEmail(user.email, verificationToken);

      return res.status(403).json({
        error: "Veuillez vérifier votre adresse e-mail. Un nouveau lien de vérification vous a été envoyé.",
      });
    }

    // Vérifier le mot de passe
    const validPassword = await bcrypt.compare(password, user.passwordHash);

    if (!validPassword) {
      return res.status(401).json({ error: "Email ou mot de passe incorrect" });
    }

    // Générer un token JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Ne pas renvoyer le passwordHash
    const { passwordHash, ...userWithoutPassword } = user;

    res.status(200).json({
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur serveur" });
  }
}
