import { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  // 1. Vérifier la présence du token
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token manquant" });
  }

  const token = authHeader.split(" ")[1];

  let decoded: any;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET || "SECRET_KEY");
  } catch (err) {
    return res.status(401).json({ message: "Token invalide" });
  }

  const userIdFromToken = decoded.userId; // adapte selon ton payload JWT

  try {
    const {
      marque,
      modele,
      annee,
      type,
      carburant,
      transmission,
      kilometrage,
      couleur,
      puissance,
      portes,
      places,
      prix,
      description,
      adresse,
      ville,
      codePostal,
      quantite,
      consommationMoyenne,
      emissionsCO2,
      equipements,
      disponibilites,
      photos,
      mainPhotoIndex
    } = req.body;

    // 2. Créer l'annonce avec userId
    const annonce = await prisma.annonce.create({
      data: {
        marque,
        modele,
        annee: parseInt(annee),
        type,
        carburant,
        transmission,
        kilometrage,
        couleur,
        puissance,
        portes: parseInt(portes),
        places: parseInt(places),
        prix: parseFloat(prix),
        description,
        adresse,
        ville,
        codePostal,
        quantite: parseInt(quantite),
        consommationMoyenne: consommationMoyenne ? parseFloat(consommationMoyenne) : null,
        emissionsCO2: emissionsCO2 ? parseFloat(emissionsCO2) : null,
        userId: userIdFromToken,  // <-- ici on ajoute le userId
      }
    });

    // 3. Gérer équipements, disponibilités, photos (inchangé)
    if (equipements && Array.isArray(equipements)) {
      for (const nom of equipements) {
        const equipement = await prisma.equipement.upsert({
          where: { nom },
          update: {},
          create: { nom },
        });

        await prisma.annonce.update({
          where: { id: annonce.id },
          data: {
            equipements: {
              connect: { id: equipement.id }
            }
          }
        });
      }
    }

    if (disponibilites && Array.isArray(disponibilites)) {
      for (const dispo of disponibilites) {
        await prisma.disponibilite.create({
          data: {
            annonceId: annonce.id,
            startDate: new Date(dispo.startDate),
            endDate: new Date(dispo.endDate),
          }
        });
      }
    }

    if (photos && Array.isArray(photos)) {
      for (let i = 0; i < photos.length; i++) {
        const photoUrl = photos[i];
        await prisma.photo.create({
          data: {
            url: photoUrl,
            isMain: i === mainPhotoIndex,
            annonceId: annonce.id
          }
        });
      }
    }

    res.status(201).json({ message: 'Annonce créée avec succès', annonceId: annonce.id });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
}
