export type CommercialRole =
  | "Comercial_director"
  | "Comercial_teamlead"
  | "Comercial_consulente";

export interface IndividualKPI {
  userId: string;
  commercialCode: string;
  targetVendutoEUR: number;
  targetIncassatoEUR: number;
  targetContratti: number;
  targetConversionPct: number;
  overrides?: Partial<TeamKPI>;
}

export interface TeamKPI {
  targetVendutoEUR: number;
  targetIncassatoEUR: number;
  targetContratti: number;
  targetConversionPct: number;
}

export interface RolePresets {
  director?: Partial<TeamKPI>;
  teamlead?: Partial<TeamKPI>;
  consulente?: Partial<TeamKPI>;
}

export interface AnnualCommercialKPIs {
  year: number;
  team: TeamKPI;
  individuals: IndividualKPI[];
  roles?: RolePresets;
}

export function fmtEUR(value: number): string {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}
