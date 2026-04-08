import { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { token } = req.query

  if (!token || typeof token !== "string") {
    return res.status(400).json({ error: "Token manquant ou invalide" })
  }

  try {
    const user = await prisma.user.findFirst({ where: { verificationToken: token } })

    if (!user) {
      return res.status(400).json({ error: "Token invalide ou expiré" })
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        verificationToken: null,
        estValide: true,
      },
    })

    // Rediriger vers une page de confirmation (par exemple)
    res.redirect('/auth/email-verifie') 
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Erreur serveur" })
  }
}
