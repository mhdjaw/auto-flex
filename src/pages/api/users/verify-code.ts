import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Méthode non autorisée' });

  const { email, code } = req.body;

  if (!email || !code) {
    return res.status(400).json({ message: 'Email et code requis' });
  }

  // Vérifie si l'utilisateur existe
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });

  // Cherche le code correspondant
  const resetCode = await prisma.passwordResetCode.findFirst({
    where: {
      userId: user.id,
      code,
      expiresAt: { gte: new Date() }, // encore valide
    },
    orderBy: { createdAt: 'desc' }, // le plus récent d’abord
  });

  if (!resetCode) {
    return res.status(400).json({ message: 'Code invalide ou expiré' });
  }

  return res.status(200).json({ message: 'Code vérifié avec succès', userId: user.id });
}
