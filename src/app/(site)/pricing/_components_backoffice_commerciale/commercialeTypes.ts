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
}

export interface TeamKPI {
  targetVendutoEUR: number;
  targetIncassatoEUR: number;
  targetContratti: number;
  targetConversionPct: number;
}

export interface AnnualCommercialKPIs {
  year: number;
  team: TeamKPI;
  individuals: IndividualKPI[];
}
