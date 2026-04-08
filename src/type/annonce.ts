// src/type/annonce.ts

export type User = {
  id: number;
  nom: string;
  prenom: string;
  photoProfil: string;
  numero_telephone: string;
  adresse: string;
  email: string;
  role: string;
  typePieceIdentite: string;
  numeroPieceIdentite: string;
  dateExpirationPiece: string;
  numeroPermis: string;
  dateExpirationPermis: string;
  estValide: boolean
};
export type Photo = {
  id: number;
  url: string;
  isMain: boolean;
  annonceId: number;
};

export type Equipement = {
  id: number;
  nom: string;
};

export type Disponibilite = {
  id: number;
  startDate: string; // ou Date
  endDate: string;   // ou Date
  annonceId: number;
};

export type Annonce = {
  id: number;
  marque: string;
  modele: string;
  annee: number;
  type: string;
  carburant: string;
  transmission: string;
  portes: number;
  places: number;
  prix: number;
  description: string | null;
  adresse: string;
  ville: string;
  codePostal: string;
    kilometrage: string;
  couleur: string;
  puissance: string;
  quantite: number;
  consommationMoyenne: number | null;
  emissionsCO2: number | null;
  note: number;
 nombrelocation: number;
 user: User;
  photos: Photo[];
  equipements: Equipement[];
  disponibilites: Disponibilite[];
};
