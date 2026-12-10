"use client";

import { createContext, useContext } from "react";
import type { Offer } from "@/lib/types";

const OffersContext = createContext<Offer[]>([]);

export function OffersProvider({ offers, children }: { offers: Offer[]; children: React.ReactNode }) {
  return <OffersContext.Provider value={offers}>{children}</OffersContext.Provider>;
}

export function useOffers(): Offer[] {
  return useContext(OffersContext);
}
