import { z } from "zod";

export const ROLES = ["STUDENT", "COMPANY"] as const;
export const OFFER_TYPES = ["REMOTE", "ONSITE", "HYBRID"] as const;
export const OFFER_STATUSES = ["OPEN", "CLOSED"] as const;
export const APPLICATION_STATUSES = [
  "PENDING",
  "REVIEWED",
  "ACCEPTED",
  "REJECTED",
] as const;

/** Inscription : champs étudiant OU entreprise selon le rôle. */
export const registerSchema = z
  .object({
    email: z.string().email("Email invalide"),
    password: z.string().min(6, "6 caractères minimum"),
    role: z.enum(ROLES),
    // Étudiant
    firstName: z.string().trim().min(1).optional(),
    lastName: z.string().trim().min(1).optional(),
    // Entreprise
    companyName: z.string().trim().min(1).optional(),
  })
  .refine(
    (d) =>
      d.role === "STUDENT"
        ? Boolean(d.firstName && d.lastName)
        : Boolean(d.companyName),
    {
      message:
        "Champs requis manquants : prénom/nom (étudiant) ou nom d'entreprise.",
      path: ["role"],
    }
  );

export const studentProfileSchema = z.object({
  firstName: z.string().trim().min(1, "Prénom requis"),
  lastName: z.string().trim().min(1, "Nom requis"),
  phone: z.string().trim().optional().nullable(),
  school: z.string().trim().optional().nullable(),
  fieldOfStudy: z.string().trim().optional().nullable(),
  bio: z.string().trim().max(2000).optional().nullable(),
});

export const companyProfileSchema = z.object({
  companyName: z.string().trim().min(1, "Nom d'entreprise requis"),
  sector: z.string().trim().optional().nullable(),
  website: z.string().trim().url("URL invalide").optional().or(z.literal("")).nullable(),
  description: z.string().trim().max(4000).optional().nullable(),
  city: z.string().trim().optional().nullable(),
});

export const offerCreateSchema = z.object({
  title: z.string().trim().min(3, "Titre trop court"),
  description: z.string().trim().min(10, "Description trop courte"),
  location: z.string().trim().min(1, "Lieu requis"),
  domain: z.string().trim().min(1, "Domaine requis"),
  duration: z.string().trim().min(1, "Durée requise"),
  type: z.enum(OFFER_TYPES).default("ONSITE"),
  remuneration: z.string().trim().optional().nullable(),
  skills: z.string().trim().optional().nullable(),
  status: z.enum(OFFER_STATUSES).default("OPEN"),
  startDate: z.coerce.date().optional().nullable(),
});

export const offerUpdateSchema = offerCreateSchema.partial();

export const applicationCreateSchema = z.object({
  coverLetter: z.string().trim().max(4000).optional().nullable(),
  cvUrl: z.string().trim().optional().nullable(),
  cvFileName: z.string().trim().optional().nullable(),
});

export const applicationStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type OfferCreateInput = z.infer<typeof offerCreateSchema>;
