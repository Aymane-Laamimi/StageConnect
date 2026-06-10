import type { OfferType } from "../types";

const OFFER_TYPE_LABELS: Record<OfferType, string> = {
  REMOTE: "À distance",
  ONSITE: "Sur site",
  HYBRID: "Hybride",
};

export function offerTypeLabel(type: OfferType): string {
  return OFFER_TYPE_LABELS[type];
}
