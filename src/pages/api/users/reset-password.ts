import type { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Méthode non autorisée' })

  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Email et nouveau mot de passe requis' })
  }

  try {
    // Trouver l'utilisateur
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' })

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(password, 10)

    // Mettre à jour le mot de passe
    await prisma.user.update({
      where: { email },
      data: { passwordHash: hashedPassword },
    })

    return res.status(200).json({ message: 'Mot de passe réinitialisé avec succès' })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Erreur serveur' })
  }
}
