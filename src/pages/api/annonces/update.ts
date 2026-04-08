import { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Méthode non autorisée' });
  }

  try {
    const {
      id,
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
      photos, // tableau d'URL ou d'objets avec id/url
      mainPhotoIndex,
    } = req.body;

    if (!id) {
      return res.status(400).json({ message: 'ID manquant pour la mise à jour' });
    }

    // 1. Mettre à jour les champs principaux
    const updatedAnnonce = await prisma.annonce.update({
      where: { id },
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
      },
    });

    // 2. Équipements : retirer tous, puis reconnecter
    await prisma.annonce.update({
      where: { id },
      data: {
        equipements: {
          set: [],
        },
      },
    });

    if (equipements && Array.isArray(equipements)) {
      for (const nom of equipements) {
        const equipement = await prisma.equipement.upsert({
          where: { nom },
          update: {},
          create: { nom },
        });

        await prisma.annonce.update({
          where: { id },
          data: {
            equipements: {
              connect: { id: equipement.id },
            },
          },
        });
      }
    }

    // 3. Disponibilités : supprimer puis recréer
    await prisma.disponibilite.deleteMany({
      where: { annonceId: id },
    });

    if (disponibilites && Array.isArray(disponibilites)) {
      for (const dispo of disponibilites) {
        await prisma.disponibilite.create({
          data: {
            annonceId: id,
            startDate: new Date(dispo.startDate),
            endDate: new Date(dispo.endDate),
          },
        });
      }
    }

    // 4. Photos
    // a. Supprimer toutes les photos existantes
    await prisma.photo.deleteMany({
      where: { annonceId: id },
    });

    // b. Ajouter les nouvelles
    if (photos && Array.isArray(photos)) {
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const url = typeof photo === 'string' ? photo : photo.url;

        await prisma.photo.create({
          data: {
            url,
            isMain: i === mainPhotoIndex,
            annonceId: id,
          },
        });
      }
    }

    res.status(200).json({ message: 'Annonce mise à jour avec succès', annonceId: updatedAnnonce.id });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
}
