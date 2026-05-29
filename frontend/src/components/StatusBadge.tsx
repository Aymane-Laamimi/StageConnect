import { Badge, type BadgeTone } from "./ui";
import type { ApplicationStatus, OfferStatus, OfferType } from "../types";

const APPLICATION_LABELS: Record<ApplicationStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: "En attente", tone: "yellow" },
  REVIEWED: { label: "Examinée", tone: "blue" },
  ACCEPTED: { label: "Acceptée", tone: "green" },
  REJECTED: { label: "Refusée", tone: "red" },
};

const OFFER_STATUS_LABELS: Record<OfferStatus, { label: string; tone: BadgeTone }> = {
  OPEN: { label: "Ouverte", tone: "green" },
  CLOSED: { label: "Fermée", tone: "gray" },
};

const OFFER_TYPE_LABELS: Record<OfferType, string> = {
  REMOTE: "À distance",
  ONSITE: "Sur site",
  HYBRID: "Hybride",
};

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const { label, tone } = APPLICATION_LABELS[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function OfferStatusBadge({ status }: { status: OfferStatus }) {
  const { label, tone } = OFFER_STATUS_LABELS[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function offerTypeLabel(type: OfferType): string {
  return OFFER_TYPE_LABELS[type];
}
