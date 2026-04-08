// src/types/reservation.ts

import { Annonce } from "./annonce"; // ou ajuste selon ton chemin
import { User } from "./annonce";

export type Reservation = {
  id: number;
  startDate: string; // ou Date
  endDate: string;   // ou Date
  totalPrice: number;
  status: "pending" | "confirmed" | "cancelled"| "in_progress"|"completed" ; // selon tes statuts
  createdAt: string; // ou Date
  updatedAt: string; // ou Date

  // Relations
  annonce: Annonce;
  annonceId: number;

  user: User;
  userId: number;
};
