// pages/api/auth/forgot-password.ts

import type { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from "@prisma/client";
import nodemailer from 'nodemailer'

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Méthode non autorisée' })

  const { email } = req.body
  if (!email) return res.status(400).json({ message: 'Email requis' })

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return res.status(404).json({ message: 'Aucun utilisateur trouvé' })

  const code = Math.floor(100000 + Math.random() * 900000).toString() // 6 chiffres
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes

  await prisma.passwordResetCode.create({
    data: {
      code,
      expiresAt,
      user: { connect: { id: user.id } }
    }
  })

  // configure le transporteur mail
  const transporter = nodemailer.createTransport({
    service: 'gmail', // ou autre
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    }
  })

  await transporter.sendMail({
    from: `"Support AutoFlex" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Code de réinitialisation de mot de passe',
    text: `Votre code de réinitialisation est : ${code}. Il expire dans 15 minutes.`,
  })

  return res.status(200).json({ message: 'Code envoyé par email' })
}
