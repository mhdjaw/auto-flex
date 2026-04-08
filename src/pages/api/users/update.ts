import type { NextApiRequest, NextApiResponse } from 'next';
import { verify } from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const SECRET_KEY = process.env.JWT_SECRET!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token manquant ou invalide' });
  }

  const token = authHeader.split(' ')[1];

  let decoded: any;
  try {
    decoded = verify(token, SECRET_KEY);
  } catch (err) {
    return res.status(401).json({ message: 'Token invalide' });
  }

const userId = (decoded as any).userId;

  const {
    nom,
    prenom,
    email,
    adresse,
    dateNaissance,
    numero_telephone,
    pays
  } = req.body;

  // Construire l'objet de mise à jour dynamiquement
  const updatedFields: any = {};
  if (nom !== undefined) updatedFields.nom = nom;
  if (prenom !== undefined) updatedFields.prenom = prenom;
  if (email !== undefined) updatedFields.email = email;
  if (adresse !== undefined) updatedFields.adresse = adresse;
  if (dateNaissance !== undefined) updatedFields.dateNaissance = new Date(dateNaissance);
  if (numero_telephone !== undefined) updatedFields.numero_telephone = numero_telephone;
  if (pays !== undefined) updatedFields.pays = pays;

  try {
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updatedFields
    });

    return res.status(200).json(updatedUser);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
}
