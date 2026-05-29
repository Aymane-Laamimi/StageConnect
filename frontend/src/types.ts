// Types partagés du domaine (miroir du schéma Prisma côté backend).
// SQLite n'ayant pas d'enums, ce sont des unions de chaînes.

export type Role = "STUDENT" | "COMPANY";
export type OfferType = "REMOTE" | "ONSITE" | "HYBRID";
export type OfferStatus = "OPEN" | "CLOSED";
export type ApplicationStatus =
  | "PENDING"
  | "REVIEWED"
  | "ACCEPTED"
  | "REJECTED";

export interface StudentProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  school?: string | null;
  fieldOfStudy?: string | null;
  bio?: string | null;
  cvUrl?: string | null;
  cvFileName?: string | null;
}

export interface CompanyProfile {
  id: string;
  userId: string;
  companyName: string;
  sector?: string | null;
  website?: string | null;
  description?: string | null;
  logoUrl?: string | null;
  city?: string | null;
}

/** Résultat de GET /api/me */
export interface CurrentUser {
  id: string;
  email: string;
  role: Role;
  student?: StudentProfile | null;
  company?: CompanyProfile | null;
}

/** Sous-ensemble entreprise inclus dans une offre. */
export interface OfferCompany {
  id: string;
  companyName: string;
  sector?: string | null;
  city?: string | null;
  logoUrl?: string | null;
}

export interface Offer {
  id: string;
  companyId: string;
  title: string;
  description: string;
  location: string;
  domain: string;
  duration: string;
  type: OfferType;
  remuneration?: string | null;
  skills?: string | null;
  status: OfferStatus;
  startDate?: string | null;
  createdAt: string;
  updatedAt: string;
  company?: OfferCompany;
  /** Nombre de candidatures (vue entreprise). */
  applicationCount?: number;
  /** L'étudiant courant a-t-il déjà postulé ? (vue étudiant). */
  hasApplied?: boolean;
}

export interface Application {
  id: string;
  offerId: string;
  studentId: string;
  status: ApplicationStatus;
  coverLetter?: string | null;
  cvUrl?: string | null;
  cvFileName?: string | null;
  createdAt: string;
  updatedAt: string;
  offer?: Offer;
  student?: StudentProfile & { email?: string };
}

/** Statistiques de tableau de bord. */
export interface StudentStats {
  total: number;
  pending: number;
  reviewed: number;
  accepted: number;
  rejected: number;
}

export interface CompanyStats {
  offers: number;
  openOffers: number;
  applications: number;
  pending: number;
  accepted: number;
  rejected: number;
}
