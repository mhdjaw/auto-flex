import { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import { v4 as uuidv4 } from 'uuid'
import { sendVerificationEmail } from '@/lib/sendVerificationEmail'

const prisma = new PrismaClient()
const verificationToken = uuidv4()

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' })
  }

  const { email, password, nom, prenom, dateNaissance, numero_telephone,adresse,pays } = req.body

  if (!email || !password || !nom || !prenom) {
    return res.status(400).json({ error: 'Champs requis manquants' })
  }

  try {
    // Hasher le mot de passe
    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        nom,
        prenom,
        dateNaissance: dateNaissance ? new Date(dateNaissance) : null,
        numero_telephone,
        adresse,
        pays,
        estValide: false,
           emailVerified: null, // pas encore vérifié
               verificationToken,   // <-- IMPORTANT: stocker le token
      },
    })
await sendVerificationEmail(email, verificationToken)

    // Ne jamais renvoyer passwordHash dans la réponse !
    const { passwordHash: _, ...userWithoutPassword } = user

    res.status(201).json(userWithoutPassword)
  } catch (error: any) {
    if (error.code === 'P2002') {
      // Violation de contrainte unique (email déjà utilisé)
      return res.status(409).json({ error: 'Cet email est déjà utilisé.' })
    }
    console.error(error)
    res.status(500).json({ error: 'Erreur serveur' })
  }
}
