import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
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
      prixMin,
      prixMax,
      ville,
      codePostal,
      equipements,
        startDate,
        endDate,
        search, // 👈 ajouté ici
      page = "1",
      limit = "10",
    } = req.query;

    const currentPage = parseInt(page as string, 10);
    const perPage = parseInt(limit as string, 10);
    const skip = (currentPage - 1) * perPage;

const whereClause: any = {
      ...(marque ? { marque: { contains: marque as string, mode: "insensitive" as const } } : {}),
      ...(modele ? { modele: { contains: modele as string,  mode: "insensitive" as const } } : {}),
      ...(annee ? { annee: Number(annee) } : {}),
      ...(type ? { type: { contains: type as string,  mode: "insensitive" as const } } : {}),
      ...(carburant ? { carburant: { contains: carburant as string,  mode: "insensitive" as const } } : {}),
      ...(transmission ? { transmission: { contains: transmission as string,  mode: "insensitive" as const } } : {}),
      ...(kilometrage ? { kilometrage: { contains: kilometrage as string,  mode: "insensitive" as const } } : {}),
      ...(couleur ? { couleur: { contains: couleur as string,  mode: "insensitive" as const } } : {}),
      ...(puissance ? { puissance: { contains: puissance as string,  mode: "insensitive" as const } } : {}),
      ...(portes ? { portes: Number(portes) } : {}),
      ...(places ? { places: Number(places) } : {}),
      ...(ville ? { ville: { contains: ville as string,  mode: "insensitive" as const } } : {}),
      ...(codePostal ? { codePostal: { contains: codePostal as string, mode: "insensitive" as const } } : {}),
      ...(prixMin || prixMax
        ? {
            prix: {
              ...(prixMin ? { gte: Number(prixMin) } : {}),
              ...(prixMax ? { lte: Number(prixMax) } : {}),
            },
          }
        : {}),
      ...(equipements
        ? {
            equipements: {
              some: {
                nom: { in: (equipements as string).split(",") },
              },
            },
          }
        : {}),
        ...(startDate && endDate
  ? {
      disponibilites: {
        some: {
          startDate: { lte: new Date(endDate as string) },
          endDate: { gte: new Date(startDate as string) },
        },
      },
    }
  : {}),
    };
  if (search && typeof search === "string") {
      whereClause.OR = [
        { marque: { contains: search, mode: "insensitive" } },
        { modele: { contains: search, mode: "insensitive" } }, // optionnel
      ];
    }
    const [annonces, total] = await Promise.all([
      prisma.annonce.findMany({
        where: whereClause,
        include: {
          photos: true,
          equipements: true,
          disponibilites: true,
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: perPage,
      }),
      prisma.annonce.count({
        where: whereClause,
      }),
    ]);

    res.status(200).json({
      annonces,
      pagination: {
        total,
        page: currentPage,
        limit: perPage,
        totalPages: Math.ceil(total / perPage),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
}
