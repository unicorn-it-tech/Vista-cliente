"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import type { CommercialRole } from "@/app/(site)/pricing/_components_backoffice_commerciale/commercialeTypes";

interface CommercialContextType {
  commercialRole: CommercialRole | null;
  userDisplayName: string;
  commercialCode: string | null;
  setCommercialRole: (role: CommercialRole | null) => void;
  setUserDisplayName: (name: string) => void;
  setCommercialCode: (code: string | null) => void;
}

const CommercialContext = createContext<CommercialContextType | undefined>(undefined);

export function CommercialProvider({ children }: { children: ReactNode }) {
  // Default to director role for demo purposes
  const [commercialRole, setCommercialRole] = useState<CommercialRole | null>("Comercial_director");
  const [userDisplayName, setUserDisplayName] = useState("Francesco Settacioli");
  const [commercialCode, setCommercialCode] = useState<string | null>("FSettacioli-3F9A7C2D-D");

  return (
    <CommercialContext.Provider
      value={{
        commercialRole,
        userDisplayName,
        commercialCode,
        setCommercialRole,
        setUserDisplayName,
        setCommercialCode,
      }}
    >
      {children}
    </CommercialContext.Provider>
  );
}

export function useCommercial() {
  const context = useContext(CommercialContext);
  if (context === undefined) {
    // Return default values if context is not available (for standalone pages)
    return {
      commercialRole: "Comercial_director" as CommercialRole,
      userDisplayName: "Francesco Settacioli",
      commercialCode: "FSettacioli-3F9A7C2D-D",
      setCommercialRole: () => {},
      setUserDisplayName: () => {},
      setCommercialCode: () => {},
    };
  }
  return context;
}
