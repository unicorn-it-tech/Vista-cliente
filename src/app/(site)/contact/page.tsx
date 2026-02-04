"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { Crown, Save, ShieldCheck, Target, Users, ChevronDown } from "lucide-react";

import type { AnnualCommercialKPIs, CommercialRole } from "./_components_backoffice_commerciale/commercialeTypes";
import { fmtEUR } from "./_components_backoffice_commerciale/commercialeTypes";

/* =========================
   Types (local UI)
========================= */

type PlatformUserLike = { id: string; name: string; email?: string };

type TeamLike = { id: string; name: string };

type AssignmentLike = {
  userId: string;
  commercialRole: CommercialRole | null;
  commercialCode: string;
  teamId: string | null;
  isTeamLeader: boolean;
};

type TeamKPIs = AnnualCommercialKPIs["team"];

/* =========================
   Defaults
========================= */

const DEFAULT_ROW: TeamKPIs = {
  targetVendutoEUR: 0,
  targetIncassatoEUR: 0,
  targetContratti: 0,
  targetConversionPct: 0,
};

const DEFAULT_WEIGHTS = {
  director: 3,
  teamlead: 2,
  consulente: 1,
} as const;

const DEFAULT_TEAM_COVERAGE_PCT = 0;

/* =========================
   Mock Data
========================= */

const MOCK_USERS: PlatformUserLike[] = [
  { id: "U-Setta", name: "Francesco Settacioli", email: "francesco.settacioli@gumpab.it" },
  { id: "U-GIU", name: "Giulia Bianchi", email: "giulia.bianchi@example.com" },
  { id: "U-LUC", name: "Luca Rossi", email: "luca.rossi@example.com" },
  { id: "U-VAL", name: "Valentina Verdi", email: "valentina.verdi@example.com" },
];

// Mock data per revenue per team (budget annuale €500.000 = ~€41.667/mese)
// Team Nord: 40% del budget, Team Centro: 35%, Team Sud: 25%
const MOCK_TEAM_REVENUE = {
  "TEAM-NORD": { budgetMensile: 16667, revenueMese: 18500, revenueYTD: 18500 },
  "TEAM-CENTRO": { budgetMensile: 14583, revenueMese: 12200, revenueYTD: 12200 },
  "TEAM-SUD": { budgetMensile: 10417, revenueMese: 4300, revenueYTD: 4300 },
};

// Product-based data from Excel "Monitoraggio e Budget"
const PRODUCTS = ["HOST", "FLIPPING", "INFINITY", "ELITE", "COM", "TAXHOUSE", "CR", "TCB"] as const;
type ProductName = (typeof PRODUCTS)[number];

interface ProductMonthData {
  quantita: number;
  ca: number; // Cifra d'affari (revenue)
}

interface ProductData {
  prezzo: number;
  budget: Record<number, ProductMonthData>; // month index (0-11) -> data
  businessOnBook: Record<number, ProductMonthData>;
  actual: Record<number, ProductMonthData>;
}

// Mock data aligned with Excel structure
const MOCK_PRODUCT_DATA: Record<ProductName, ProductData> = {
  HOST: {
    prezzo: 1500,
    budget: { 0: { quantita: 10, ca: 15000 }, 1: { quantita: 12, ca: 18000 }, 2: { quantita: 15, ca: 22500 }, 3: { quantita: 14, ca: 21000 }, 4: { quantita: 16, ca: 24000 }, 5: { quantita: 18, ca: 27000 }, 6: { quantita: 12, ca: 18000 }, 7: { quantita: 8, ca: 12000 }, 8: { quantita: 14, ca: 21000 }, 9: { quantita: 16, ca: 24000 }, 10: { quantita: 18, ca: 27000 }, 11: { quantita: 20, ca: 30000 } },
    businessOnBook: { 0: { quantita: 8, ca: 12000 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
    actual: { 0: { quantita: -2, ca: -3000 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
  },
  FLIPPING: {
    prezzo: 2500,
    budget: { 0: { quantita: 6, ca: 15000 }, 1: { quantita: 8, ca: 20000 }, 2: { quantita: 10, ca: 25000 }, 3: { quantita: 8, ca: 20000 }, 4: { quantita: 10, ca: 25000 }, 5: { quantita: 12, ca: 30000 }, 6: { quantita: 8, ca: 20000 }, 7: { quantita: 5, ca: 12500 }, 8: { quantita: 8, ca: 20000 }, 9: { quantita: 10, ca: 25000 }, 10: { quantita: 12, ca: 30000 }, 11: { quantita: 15, ca: 37500 } },
    businessOnBook: { 0: { quantita: 5, ca: 12500 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
    actual: { 0: { quantita: -1, ca: -2500 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
  },
  INFINITY: {
    prezzo: 5000,
    budget: { 0: { quantita: 3, ca: 15000 }, 1: { quantita: 4, ca: 20000 }, 2: { quantita: 5, ca: 25000 }, 3: { quantita: 4, ca: 20000 }, 4: { quantita: 5, ca: 25000 }, 5: { quantita: 6, ca: 30000 }, 6: { quantita: 4, ca: 20000 }, 7: { quantita: 2, ca: 10000 }, 8: { quantita: 4, ca: 20000 }, 9: { quantita: 5, ca: 25000 }, 10: { quantita: 6, ca: 30000 }, 11: { quantita: 8, ca: 40000 } },
    businessOnBook: { 0: { quantita: 4, ca: 20000 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
    actual: { 0: { quantita: 1, ca: 5000 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
  },
  ELITE: {
    prezzo: 8000,
    budget: { 0: { quantita: 2, ca: 16000 }, 1: { quantita: 3, ca: 24000 }, 2: { quantita: 3, ca: 24000 }, 3: { quantita: 2, ca: 16000 }, 4: { quantita: 3, ca: 24000 }, 5: { quantita: 4, ca: 32000 }, 6: { quantita: 2, ca: 16000 }, 7: { quantita: 1, ca: 8000 }, 8: { quantita: 2, ca: 16000 }, 9: { quantita: 3, ca: 24000 }, 10: { quantita: 4, ca: 32000 }, 11: { quantita: 5, ca: 40000 } },
    businessOnBook: { 0: { quantita: 2, ca: 16000 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
    actual: { 0: { quantita: 0, ca: 0 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
  },
  COM: {
    prezzo: 3000,
    budget: { 0: { quantita: 5, ca: 15000 }, 1: { quantita: 6, ca: 18000 }, 2: { quantita: 7, ca: 21000 }, 3: { quantita: 6, ca: 18000 }, 4: { quantita: 7, ca: 21000 }, 5: { quantita: 8, ca: 24000 }, 6: { quantita: 6, ca: 18000 }, 7: { quantita: 4, ca: 12000 }, 8: { quantita: 6, ca: 18000 }, 9: { quantita: 7, ca: 21000 }, 10: { quantita: 8, ca: 24000 }, 11: { quantita: 10, ca: 30000 } },
    businessOnBook: { 0: { quantita: 3, ca: 9000 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
    actual: { 0: { quantita: -2, ca: -6000 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
  },
  TAXHOUSE: {
    prezzo: 4000,
    budget: { 0: { quantita: 4, ca: 16000 }, 1: { quantita: 5, ca: 20000 }, 2: { quantita: 6, ca: 24000 }, 3: { quantita: 5, ca: 20000 }, 4: { quantita: 6, ca: 24000 }, 5: { quantita: 7, ca: 28000 }, 6: { quantita: 5, ca: 20000 }, 7: { quantita: 3, ca: 12000 }, 8: { quantita: 5, ca: 20000 }, 9: { quantita: 6, ca: 24000 }, 10: { quantita: 7, ca: 28000 }, 11: { quantita: 9, ca: 36000 } },
    businessOnBook: { 0: { quantita: 3, ca: 12000 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
    actual: { 0: { quantita: -1, ca: -4000 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
  },
  CR: {
    prezzo: 6000,
    budget: { 0: { quantita: 2, ca: 12000 }, 1: { quantita: 3, ca: 18000 }, 2: { quantita: 3, ca: 18000 }, 3: { quantita: 3, ca: 18000 }, 4: { quantita: 3, ca: 18000 }, 5: { quantita: 4, ca: 24000 }, 6: { quantita: 3, ca: 18000 }, 7: { quantita: 2, ca: 12000 }, 8: { quantita: 3, ca: 18000 }, 9: { quantita: 3, ca: 18000 }, 10: { quantita: 4, ca: 24000 }, 11: { quantita: 5, ca: 30000 } },
    businessOnBook: { 0: { quantita: 2, ca: 12000 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
    actual: { 0: { quantita: 0, ca: 0 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
  },
  TCB: {
    prezzo: 3500,
    budget: { 0: { quantita: 4, ca: 14000 }, 1: { quantita: 5, ca: 17500 }, 2: { quantita: 6, ca: 21000 }, 3: { quantita: 5, ca: 17500 }, 4: { quantita: 6, ca: 21000 }, 5: { quantita: 7, ca: 24500 }, 6: { quantita: 5, ca: 17500 }, 7: { quantita: 3, ca: 10500 }, 8: { quantita: 5, ca: 17500 }, 9: { quantita: 6, ca: 21000 }, 10: { quantita: 7, ca: 24500 }, 11: { quantita: 8, ca: 28000 } },
    businessOnBook: { 0: { quantita: 3, ca: 10500 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
    actual: { 0: { quantita: -1, ca: -3500 }, 1: { quantita: 0, ca: 0 }, 2: { quantita: 0, ca: 0 }, 3: { quantita: 0, ca: 0 }, 4: { quantita: 0, ca: 0 }, 5: { quantita: 0, ca: 0 }, 6: { quantita: 0, ca: 0 }, 7: { quantita: 0, ca: 0 }, 8: { quantita: 0, ca: 0 }, 9: { quantita: 0, ca: 0 }, 10: { quantita: 0, ca: 0 }, 11: { quantita: 0, ca: 0 } },
  },
};

const MONTH_NAMES = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"];

// Mock data per tracking budget mensile
const MOCK_BUDGET_TRACKING = {
  budgetMensile: 41667, // 500000 / 12
  vendutoMeseCorrente: 35000,
  mesePrecedenteABudget: false,
  scostamentoMesePrecedente: -8000, // Quanto mancava il mese scorso
  venditeDettaglio: [
    { tipo: "Percorso", nome: "UNICORN_ELITE", valore: 15000, data: "2026-01-15", cliente: "Marco Bianchi", venditore: "Francesco Settacioli", team: "Team Nord" },
    { tipo: "Percorso", nome: "MODULO_FISCALE", valore: 8000, data: "2026-01-18", cliente: "Laura Verdi", venditore: "Giulia Bianchi", team: "Team Nord" },
    { tipo: "Evento", nome: "Workshop Leadership", valore: 5000, data: "2026-01-20", cliente: "Paolo Neri", venditore: "Luca Rossi", team: "Team Centro" },
    { tipo: "Percorso", nome: "CONSULENZA_BASE", valore: 4500, data: "2026-01-22", cliente: "Anna Rossi", venditore: "Valentina Verdi", team: "Team Centro" },
    { tipo: "Evento", nome: "Masterclass Sales", valore: 2500, data: "2026-01-25", cliente: "Giuseppe Blu", venditore: "Francesco Settacioli", team: "Team Nord" },
  ],
};

const MOCK_TEAMS: TeamLike[] = [
  { id: "TEAM-NORD", name: "Team Nord" },
  { id: "TEAM-CENTRO", name: "Team Centro" },
  { id: "TEAM-SUD", name: "Team Sud" },
];

const MOCK_ASSIGNMENTS: AssignmentLike[] = [
  { userId: "U-Setta", commercialRole: "Comercial_director", commercialCode: "FSettacioli-3F9A7C2D-D", teamId: "TEAM-NORD", isTeamLeader: true },
  { userId: "U-GIU", commercialRole: "Comercial_consulente", commercialCode: "GBianchi-8A1C9D2F-C", teamId: "TEAM-NORD", isTeamLeader: false },
  { userId: "U-LUC", commercialRole: "Comercial_consulente", commercialCode: "LRossi-7B3E0A4C-C", teamId: "TEAM-CENTRO", isTeamLeader: false },
  { userId: "U-VAL", commercialRole: "Comercial_consulente", commercialCode: "VVerdi-0C9D2A7B-C", teamId: "TEAM-CENTRO", isTeamLeader: false },
];

const INITIAL_KPI_VALUE: AnnualCommercialKPIs = {
  year: new Date().getFullYear(),
  team: { targetVendutoEUR: 500000, targetIncassatoEUR: 400000, targetContratti: 50, targetConversionPct: 0.25 },
  individuals: [],
};

/* =========================
   Utils (pure)
========================= */

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

function toNum(v: any) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function safePctUIToState(pctUI: number) {
  return clamp01(toNum(pctUI) / 100);
}

function pctStateToUI(p: number) {
  return Math.round(clamp01(toNum(p)) * 100);
}

function roleKey(role: CommercialRole): "consulente" | "teamlead" | "director" {
  if (role === "Comercial_director") return "director";
  if (role === "Comercial_teamlead") return "teamlead";
  return "consulente";
}

function applyPresetRow(base: TeamKPIs, preset?: Partial<TeamKPIs>): TeamKPIs {
  if (!preset) return base;
  return {
    ...base,
    ...preset,
    targetConversionPct:
      preset.targetConversionPct !== undefined
        ? clamp01(preset.targetConversionPct)
        : base.targetConversionPct,
  };
}

function distributeProRataExact(total: number, weights: number[]) {
  const t = Math.max(0, toNum(total));
  const wSum = weights.reduce((a, x) => a + Math.max(0, toNum(x)), 0) || 1;

  let allocated = 0;
  const out = weights.map((w, idx) => {
    const raw = (t * Math.max(0, toNum(w))) / wSum;
    const v = idx === weights.length - 1 ? 0 : Math.floor(raw);
    allocated += v;
    return v;
  });

  const remainder = Math.round(t - allocated);
  if (out.length) out[out.length - 1] = remainder;
  return out;
}

function teamLabelById(teams: TeamLike[], teamId: string) {
  if (teamId === "NO_TEAM") return "Senza team";
  return teams.find((t) => t.id === teamId)?.name ?? teamId;
}

function computeWeightedConversion(rows: TeamKPIs[]) {
  const totalContr = rows.reduce((a, r) => a + Math.max(0, toNum(r.targetContratti)), 0);
  if (totalContr > 0) {
    const weighted = rows.reduce(
      (a, r) => a + clamp01(toNum(r.targetConversionPct)) * Math.max(0, toNum(r.targetContratti)),
      0,
    );
    return clamp01(weighted / totalContr);
  }
  const nonZero = rows.filter((r) => toNum(r.targetConversionPct) > 0);
  if (!nonZero.length) return 0;
  const avg = nonZero.reduce((a, r) => a + clamp01(toNum(r.targetConversionPct)), 0) / nonZero.length;
  return clamp01(avg);
}

function sumRows(rows: TeamKPIs[]): TeamKPIs {
  return {
    targetVendutoEUR: rows.reduce((a, r) => a + Math.max(0, toNum(r.targetVendutoEUR)), 0),
    targetIncassatoEUR: rows.reduce((a, r) => a + Math.max(0, toNum(r.targetIncassatoEUR)), 0),
    targetContratti: rows.reduce((a, r) => a + Math.max(0, toNum(r.targetContratti)), 0),
    targetConversionPct: computeWeightedConversion(rows),
  };
}

/* =========================
   Main Page Component
========================= */

export default function ContactPage() {
  const year = new Date().getFullYear();
  const users = MOCK_USERS;
  const teams = MOCK_TEAMS;
  const assignments = MOCK_ASSIGNMENTS;
  const [value, setValue] = useState<AnnualCommercialKPIs>(INITIAL_KPI_VALUE);

  const onSave = (next: AnnualCommercialKPIs) => {
    setValue(next);
    console.log("SAVE KPIs", next);
  };

  const people = useMemo(() => {
    const list = assignments
      .filter((a) => !!a.commercialRole && !!a.commercialCode)
      .map((a) => {
        const u = users.find((x) => x.id === a.userId);
        return {
          userId: a.userId,
          name: u?.name ?? a.userId,
          email: u?.email,
          commercialCode: a.commercialCode,
          role: a.commercialRole!,
          teamId: a.teamId,
          isLeader: a.commercialRole === "Comercial_teamlead" || a.isTeamLeader,
        };
      });

    const teamName = (tid: string | null) => teams.find((t) => t.id === tid)?.name ?? "Senza team";

    return list.sort((a, b) => {
      const tnA = teamName(a.teamId);
      const tnB = teamName(b.teamId);
      if (tnA !== tnB) return tnA.localeCompare(tnB);
      const dirA = a.role === "Comercial_director" ? 0 : 1;
      const dirB = b.role === "Comercial_director" ? 0 : 1;
      if (dirA !== dirB) return dirA - dirB;
      const leadA = a.isLeader ? 0 : 1;
      const leadB = b.isLeader ? 0 : 1;
      if (leadA !== leadB) return leadA - leadB;
      return a.name.localeCompare(b.name);
    });
  }, [assignments, users, teams]);

  const [budgetVendutoAnnualeEUR, setBudgetVendutoAnnualeEUR] = useState<number>(
    toNum(value.team?.targetVendutoEUR ?? 0),
  );
  const [budgetDetailOpen, setBudgetDetailOpen] = useState<boolean>(false);
  const [vendutoDetailOpen, setVendutoDetailOpen] = useState<boolean>(false);
  const [productBudgetOpen, setProductBudgetOpen] = useState<boolean>(true);
  const [teamViewType, setTeamViewType] = useState<"mensile" | "annuale">("mensile");
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [productViewMonth, setProductViewMonth] = useState<number>(0); // Gennaio default
  const [incassoPct, setIncassoPct] = useState<number>(() => {
    const vend = toNum(value.team?.targetVendutoEUR ?? 0);
    const inc = toNum(value.team?.targetIncassatoEUR ?? 0);
    if (vend <= 0) return 0.8;
    return clamp01(inc / vend);
  });

  const [coveragePctByTeam, setCoveragePctByTeam] = useState<Record<string, number>>({});

  const [weights, setWeights] = useState({
    director: DEFAULT_WEIGHTS.director,
    teamlead: DEFAULT_WEIGHTS.teamlead,
    consulente: DEFAULT_WEIGHTS.consulente,
  });

  useEffect(() => {
    setCoveragePctByTeam((prev) => {
      const next = { ...prev };
      for (const t of teams) {
        if (next[t.id] === undefined) next[t.id] = DEFAULT_TEAM_COVERAGE_PCT;
      }
      for (const k of Object.keys(next)) {
        if (!teams.some((t) => t.id === k)) delete next[k];
      }
      return next;
    });
  }, [teams]);

  const [rows, setRows] = useState<Record<string, TeamKPIs>>({});

  const dirtyRef = useRef<Record<string, Partial<Record<keyof TeamKPIs, boolean>>>>({});

  const markDirty = (code: string, key: keyof TeamKPIs) => {
    dirtyRef.current[code] = { ...(dirtyRef.current[code] ?? {}), [key]: true };
  };
  const isDirty = (code: string, key: keyof TeamKPIs) => !!dirtyRef.current?.[code]?.[key];

  const updateRow = (code: string, patch: Partial<TeamKPIs>) => {
    setRows((prev) => {
      const base = prev[code] ?? { ...DEFAULT_ROW };
      const next = {
        ...base,
        ...patch,
        targetConversionPct:
          patch.targetConversionPct !== undefined
            ? clamp01(toNum(patch.targetConversionPct))
            : clamp01(toNum(base.targetConversionPct)),
      };
      return { ...prev, [code]: next };
    });
    for (const k of Object.keys(patch) as (keyof TeamKPIs)[]) {
      markDirty(code, k);
    }
  };

  const grouped = useMemo(() => {
    const map = new Map<string, typeof people>();
    for (const p of people) {
      const key = p.teamId ?? "NO_TEAM";
      const arr = map.get(key) ?? [];
      arr.push(p);
      map.set(key, arr);
    }
    return map;
  }, [people]);

  const companyTarget: TeamKPIs = useMemo(() => {
    const vend = Math.max(0, toNum(budgetVendutoAnnualeEUR));
    const inc = Math.round(vend * clamp01(incassoPct));
    return { ...DEFAULT_ROW, targetVendutoEUR: vend, targetIncassatoEUR: inc, targetContratti: 0, targetConversionPct: 0 };
  }, [budgetVendutoAnnualeEUR, incassoPct]);

  const teamTargets = useMemo(() => {
    const out: Record<string, TeamKPIs> = {};
    const vendCompany = Math.max(0, toNum(companyTarget.targetVendutoEUR));
    const ratio = clamp01(incassoPct);

    for (const t of teams) {
      const cov = clamp01(toNum(coveragePctByTeam[t.id] ?? 0));
      const vend = Math.round(vendCompany * cov);
      const inc = Math.round(vend * ratio);
      out[t.id] = { ...DEFAULT_ROW, targetVendutoEUR: vend, targetIncassatoEUR: inc, targetContratti: 0, targetConversionPct: 0 };
    }

    const noTeamPeople = people.filter((p) => !p.teamId);
    if (noTeamPeople.length) {
      const used = Object.values(out).reduce((a, r) => a + toNum(r.targetVendutoEUR), 0);
      const vendResidual = Math.max(0, toNum(companyTarget.targetVendutoEUR) - used);
      const incResidual = Math.round(vendResidual * ratio);
      out["NO_TEAM"] = { ...DEFAULT_ROW, targetVendutoEUR: Math.round(vendResidual), targetIncassatoEUR: Math.round(incResidual), targetContratti: 0, targetConversionPct: 0 };
    }

    return out;
  }, [teams, people, coveragePctByTeam, companyTarget.targetVendutoEUR, incassoPct]);

  const weightForPerson = (role: CommercialRole) => {
    const k = roleKey(role);
    return k === "director" ? Math.max(0, toNum(weights.director)) : k === "teamlead" ? Math.max(0, toNum(weights.teamlead)) : Math.max(0, toNum(weights.consulente));
  };

  const baseRowForPerson = (role: CommercialRole) => {
    const preset = value.roles?.[roleKey(role)];
    return applyPresetRow({ ...DEFAULT_ROW }, preset);
  };

  useEffect(() => {
    const auto: Record<string, TeamKPIs> = {};

    for (const [teamId, members] of grouped.entries()) {
      const teamKpi = teamTargets[teamId] ?? { ...DEFAULT_ROW };
      const memberWeights = members.map((m) => weightForPerson(m.role));
      const vendSplit = distributeProRataExact(teamKpi.targetVendutoEUR, memberWeights);
      const incSplit = distributeProRataExact(teamKpi.targetIncassatoEUR, memberWeights);
      const contrSplit = teamKpi.targetContratti > 0 ? distributeProRataExact(teamKpi.targetContratti, memberWeights) : members.map(() => 0);
      const teamConv = clamp01(toNum(teamKpi.targetConversionPct));

      members.forEach((m, idx) => {
        const base = baseRowForPerson(m.role);
        auto[m.commercialCode] = {
          ...base,
          targetVendutoEUR: vendSplit[idx],
          targetIncassatoEUR: incSplit[idx],
          targetContratti: Math.max(0, toNum(base.targetContratti)) || contrSplit[idx],
          targetConversionPct: clamp01(toNum(base.targetConversionPct)) || teamConv,
        };
      });
    }

    for (const item of value.individuals ?? []) {
      const code = item.commercialCode;
      if (!code) continue;
      const cur = auto[code] ?? baseRowForPerson("Comercial_consulente" as CommercialRole);
      auto[code] = { ...cur, ...(item.overrides ?? {}), targetConversionPct: clamp01(toNum((item.overrides as any)?.targetConversionPct ?? cur.targetConversionPct)) };
    }

    setRows((prev) => {
      const next: Record<string, TeamKPIs> = { ...prev };
      for (const p of people) {
        const code = p.commercialCode;
        const computed = auto[code] ?? baseRowForPerson(p.role);
        const existing = next[code] ?? computed;
        next[code] = {
          targetVendutoEUR: isDirty(code, "targetVendutoEUR") ? existing.targetVendutoEUR : computed.targetVendutoEUR,
          targetIncassatoEUR: isDirty(code, "targetIncassatoEUR") ? existing.targetIncassatoEUR : computed.targetIncassatoEUR,
          targetContratti: isDirty(code, "targetContratti") ? existing.targetContratti : computed.targetContratti,
          targetConversionPct: isDirty(code, "targetConversionPct") ? existing.targetConversionPct : computed.targetConversionPct,
        };
      }
      for (const code of Object.keys(next)) {
        if (!people.some((p) => p.commercialCode === code)) delete next[code];
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grouped, people, teams, teamTargets, incassoPct, weights.director, weights.teamlead, weights.consulente, value.roles, value.individuals]);

  const companyTotals = useMemo(() => {
    const allRows = people.map((p) => rows[p.commercialCode] ?? DEFAULT_ROW);
    return sumRows(allRows);
  }, [people, rows]);

  const handleSave = () => {
    const individuals = people.map((p) => ({ commercialCode: p.commercialCode, overrides: rows[p.commercialCode] ?? { ...DEFAULT_ROW } }));
    const next: AnnualCommercialKPIs = { ...value, year, team: companyTotals, individuals };
    onSave(next);
  };

  const updateRolePreset = (which: "director" | "teamlead" | "consulente", patch: Partial<TeamKPIs>) => {
    onSave({ ...value, year, roles: { ...(value.roles ?? {}), [which]: { ...((value.roles as any)?.[which] ?? {}), ...patch } } });
  };

  const coverageSumPct = useMemo(() => {
    const sum = teams.reduce((a, t) => a + clamp01(toNum(coveragePctByTeam[t.id] ?? 0)), 0);
    return clamp01(sum);
  }, [teams, coveragePctByTeam]);

  const normalizeCoverage = () => {
    const sum = teams.reduce((a, t) => a + clamp01(toNum(coveragePctByTeam[t.id] ?? 0)), 0);
    if (sum <= 0) return;
    setCoveragePctByTeam((prev) => {
      const next = { ...prev };
      for (const t of teams) next[t.id] = clamp01(toNum(next[t.id] ?? 0) / sum);
      return next;
    });
  };

  const setEvenCoverage = () => {
    if (!teams.length) return;
    const each = 1 / teams.length;
    setCoveragePctByTeam((prev) => {
      const next = { ...prev };
      for (const t of teams) next[t.id] = each;
      return next;
    });
  };

  return (
    <main className="p-4 pt-[120px] md:p-6 md:pt-[130px] lg:pt-[160px]">
      <section className="mx-auto max-w-6xl rounded-2xl border border-zinc-200 bg-white/90 p-6 dark:border-zinc-800 dark:bg-zinc-900/80">
        {/* HEADER */}
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Target className="h-4 w-4" />
            <span>Budget</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500 px-3 py-1 text-[11px] text-emerald-700 dark:border-emerald-400 dark:text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Solo Director
            </span>
            <button type="button" onClick={handleSave} className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-xs font-medium text-white shadow hover:bg-emerald-700">
              <Save className="h-3.5 w-3.5" />
              Salva budget & KPI
            </button>
          </div>
        </div>

        {/* 1) COMPANY STRATEGY */}
        <div className="mb-5 rounded-2xl border border-zinc-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/30">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">1) Overview</div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Il resto viene calcolato automaticamente</div>
          </div>

          {/* Budget annuale e mensile con toggle */}
          <button
            type="button"
            onClick={() => setBudgetDetailOpen(!budgetDetailOpen)}
            className="w-full flex items-center justify-between gap-4 rounded-xl bg-zinc-100 px-5 py-4 hover:bg-zinc-150 dark:bg-zinc-800/50 dark:hover:bg-zinc-800/70 transition-colors"
          >
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Budget annuale:</span>
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">{fmtEUR(budgetVendutoAnnualeEUR)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Budget mese corrente</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">(gen 2026):</span>
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">{fmtEUR(Math.round(budgetVendutoAnnualeEUR / 12))}</span>
              </div>
            </div>
            <ChevronDown className={`h-5 w-5 text-zinc-500 transition-transform duration-200 ${budgetDetailOpen ? "rotate-180" : ""}`} />
          </button>

          {/* Dettaglio budget (collassabile) */}
          {budgetDetailOpen && (
            <div className="mt-4 space-y-4">
              {/* Scostamento mese corrente */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900/50">
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Business on the book</div>
                  <div className="mt-1 text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    {fmtEUR(MOCK_BUDGET_TRACKING.vendutoMeseCorrente)}
                    {!MOCK_BUDGET_TRACKING.mesePrecedenteABudget && (
                      <span className="ml-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        (+{fmtEUR(Math.abs(MOCK_BUDGET_TRACKING.scostamentoMesePrecedente))} mese precedente)
                      </span>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900/50">
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Scostamento budget</div>
                  <div className="mt-1 text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    {MOCK_BUDGET_TRACKING.vendutoMeseCorrente >= MOCK_BUDGET_TRACKING.budgetMensile ? "+" : ""}{fmtEUR(MOCK_BUDGET_TRACKING.vendutoMeseCorrente - MOCK_BUDGET_TRACKING.budgetMensile)}
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900/50">
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Mese precedente</div>
                  <div className="mt-1 text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    {MOCK_BUDGET_TRACKING.mesePrecedenteABudget ? "A budget ✓" : `Non a budget (${fmtEUR(MOCK_BUDGET_TRACKING.scostamentoMesePrecedente)})`}
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900/50">
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Venduto mese corrente</div>
                  <button
                    type="button"
                    onClick={() => setVendutoDetailOpen(!vendutoDetailOpen)}
                    className="mt-1 flex items-center gap-2 text-lg font-bold text-zinc-900 dark:text-zinc-50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {fmtEUR(MOCK_BUDGET_TRACKING.vendutoMeseCorrente)}
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${vendutoDetailOpen ? "rotate-180" : ""}`} />
                  </button>
                </div>
              </div>

              {/* Dettaglio vendite (toggle) */}
              {vendutoDetailOpen && (
                <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900/50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50">
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Dettaglio vendite mese corrente</span>
                  </div>
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b border-zinc-200 text-[10px] uppercase tracking-wide text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
                        <th className="px-4 py-2 text-left">Tipo</th>
                        <th className="px-4 py-2 text-left">Nome</th>
                        <th className="px-4 py-2 text-left">Cliente</th>
                        <th className="px-4 py-2 text-left">Venditore</th>
                        <th className="px-4 py-2 text-left">Team</th>
                        <th className="px-4 py-2 text-left">Data</th>
                        <th className="px-4 py-2 text-right">Valore</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700">
                      {MOCK_BUDGET_TRACKING.venditeDettaglio.map((v, idx) => (
                        <tr key={idx} className="text-sm">
                          <td className="px-4 py-2">
                            <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${v.tipo === "Percorso" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300" : "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300"}`}>
                              {v.tipo}
                            </span>
                          </td>
                          <td className="px-4 py-2 font-medium text-zinc-900 dark:text-zinc-100">{v.nome}</td>
                          <td className="px-4 py-2 text-zinc-600 dark:text-zinc-400">{v.cliente}</td>
                          <td className="px-4 py-2">
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                              <Users className="h-3 w-3" />
                              {v.venditore}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                              {v.team}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-zinc-500 dark:text-zinc-400">{v.data}</td>
                          <td className="px-4 py-2 text-right font-semibold text-emerald-600 dark:text-emerald-400">{fmtEUR(v.valore)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-zinc-300 dark:border-zinc-600 bg-zinc-50 dark:bg-zinc-800/50">
                        <td colSpan={6} className="px-4 py-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Totale</td>
                        <td className="px-4 py-2 text-right text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          {fmtEUR(MOCK_BUDGET_TRACKING.venditeDettaglio.reduce((sum, v) => sum + v.valore, 0))}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}

                          </div>
          )}
        </div>

        {/* 2) MONITORAGGIO PRODOTTI - Aligned with Excel */}
        <div className="mb-5 rounded-2xl border border-zinc-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/30">
          <button
            type="button"
            onClick={() => setProductBudgetOpen(!productBudgetOpen)}
            className="w-full flex items-center justify-between mb-3"
          >
            <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">2) Monitoraggio Budget per Prodotto</div>
            <ChevronDown className={`h-4 w-4 text-zinc-500 transition-transform duration-200 ${productBudgetOpen ? "rotate-180" : ""}`} />
          </button>

          {productBudgetOpen && (
            <div className="space-y-4">
              {/* Month selector */}
              <div className="flex items-center gap-3">
                <span className="text-xs text-zinc-600 dark:text-zinc-400">Mese visualizzato:</span>
                <select
                  value={productViewMonth}
                  onChange={(e) => setProductViewMonth(Number(e.target.value))}
                  className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
                >
                  {MONTH_NAMES.map((m, idx) => (
                    <option key={idx} value={idx}>{m} {year}</option>
                  ))}
                </select>
              </div>

              {/* Product Budget Table */}
              <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950/40">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50 text-[10px] uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400">
                      <th className="px-4 py-2 text-left" rowSpan={2}>Prodotto</th>
                      <th className="px-4 py-2 text-left" rowSpan={2}>Prezzo</th>
                      <th className="px-4 py-2 text-center border-l border-zinc-200 dark:border-zinc-700" colSpan={2}>Budget</th>
                      <th className="px-4 py-2 text-center border-l border-zinc-200 dark:border-zinc-700" colSpan={2}>Business on Book</th>
                      <th className="px-4 py-2 text-center border-l border-zinc-200 dark:border-zinc-700" colSpan={2}>Scostamento</th>
                    </tr>
                    <tr className="border-b border-zinc-200 bg-zinc-50 text-[10px] uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400">
                      <th className="px-3 py-2 text-center border-l border-zinc-200 dark:border-zinc-700">Qt</th>
                      <th className="px-3 py-2 text-center">CA</th>
                      <th className="px-3 py-2 text-center border-l border-zinc-200 dark:border-zinc-700">Qt</th>
                      <th className="px-3 py-2 text-center">CA</th>
                      <th className="px-3 py-2 text-center border-l border-zinc-200 dark:border-zinc-700">Qt</th>
                      <th className="px-3 py-2 text-center">CA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {PRODUCTS.map((product) => {
                      const data = MOCK_PRODUCT_DATA[product];
                      const budgetMonth = data.budget[productViewMonth] ?? { quantita: 0, ca: 0 };
                      const bobMonth = data.businessOnBook[productViewMonth] ?? { quantita: 0, ca: 0 };
                      const actualMonth = data.actual[productViewMonth] ?? { quantita: 0, ca: 0 };

                      return (
                        <tr key={product} className="align-middle">
                          <td className="px-4 py-3">
                            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{product}</span>
                          </td>
                          <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-200">
                            {fmtEUR(data.prezzo)}
                          </td>
                          <td className="px-3 py-3 text-center border-l border-zinc-100 dark:border-zinc-800">
                            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">{budgetMonth.quantita}</span>
                          </td>
                          <td className="px-3 py-3 text-center">
                            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">{fmtEUR(budgetMonth.ca)}</span>
                          </td>
                          <td className="px-3 py-3 text-center border-l border-zinc-100 dark:border-zinc-800">
                            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">{bobMonth.quantita}</span>
                          </td>
                          <td className="px-3 py-3 text-center">
                            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">{fmtEUR(bobMonth.ca)}</span>
                          </td>
                          <td className="px-3 py-3 text-center border-l border-zinc-100 dark:border-zinc-800">
                            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                              {actualMonth.quantita >= 0 ? "+" : ""}{actualMonth.quantita}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-center">
                            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                              {actualMonth.ca >= 0 ? "+" : ""}{fmtEUR(actualMonth.ca)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-zinc-300 dark:border-zinc-600 bg-zinc-50 dark:bg-zinc-800/50">
                      <td className="px-4 py-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300" colSpan={2}>Totale</td>
                      <td className="px-3 py-3 text-center border-l border-zinc-200 dark:border-zinc-700">
                        <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                          {PRODUCTS.reduce((sum, p) => sum + (MOCK_PRODUCT_DATA[p].budget[productViewMonth]?.quantita ?? 0), 0)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                          {fmtEUR(PRODUCTS.reduce((sum, p) => sum + (MOCK_PRODUCT_DATA[p].budget[productViewMonth]?.ca ?? 0), 0))}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center border-l border-zinc-200 dark:border-zinc-700">
                        <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                          {PRODUCTS.reduce((sum, p) => sum + (MOCK_PRODUCT_DATA[p].businessOnBook[productViewMonth]?.quantita ?? 0), 0)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                          {fmtEUR(PRODUCTS.reduce((sum, p) => sum + (MOCK_PRODUCT_DATA[p].businessOnBook[productViewMonth]?.ca ?? 0), 0))}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center border-l border-zinc-200 dark:border-zinc-700">
                        <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                          {(() => {
                            const tot = PRODUCTS.reduce((sum, p) => sum + (MOCK_PRODUCT_DATA[p].actual[productViewMonth]?.quantita ?? 0), 0);
                            return `${tot >= 0 ? "+" : ""}${tot}`;
                          })()}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                          {(() => {
                            const tot = PRODUCTS.reduce((sum, p) => sum + (MOCK_PRODUCT_DATA[p].actual[productViewMonth]?.ca ?? 0), 0);
                            return `${tot >= 0 ? "+" : ""}${fmtEUR(tot)}`;
                          })()}
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Annual Summary */}
              <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900/50">
                <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-3">Riepilogo Annuale per Prodotto</div>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b border-zinc-200 text-[10px] uppercase tracking-wide text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
                        <th className="px-4 py-2 text-left">Prodotto</th>
                        <th className="px-4 py-2 text-center">Prezzo</th>
                        <th className="px-4 py-2 text-center">Qt Budget Anno</th>
                        <th className="px-4 py-2 text-center">CA Budget Anno</th>
                        <th className="px-4 py-2 text-center">Qt BoB YTD</th>
                        <th className="px-4 py-2 text-center">CA BoB YTD</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700">
                      {PRODUCTS.map((product) => {
                        const data = MOCK_PRODUCT_DATA[product];
                        const annualBudgetQt = Object.values(data.budget).reduce((sum, m) => sum + m.quantita, 0);
                        const annualBudgetCa = Object.values(data.budget).reduce((sum, m) => sum + m.ca, 0);
                        const annualBobQt = Object.values(data.businessOnBook).reduce((sum, m) => sum + m.quantita, 0);
                        const annualBobCa = Object.values(data.businessOnBook).reduce((sum, m) => sum + m.ca, 0);

                        return (
                          <tr key={product}>
                            <td className="px-4 py-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">{product}</td>
                            <td className="px-4 py-2 text-sm text-center text-zinc-700 dark:text-zinc-300">{fmtEUR(data.prezzo)}</td>
                            <td className="px-4 py-2 text-sm text-center font-medium text-zinc-700 dark:text-zinc-300">{annualBudgetQt}</td>
                            <td className="px-4 py-2 text-sm text-center font-medium text-zinc-700 dark:text-zinc-300">{fmtEUR(annualBudgetCa)}</td>
                            <td className="px-4 py-2 text-sm text-center font-medium text-zinc-700 dark:text-zinc-300">{annualBobQt}</td>
                            <td className="px-4 py-2 text-sm text-center font-medium text-zinc-700 dark:text-zinc-300">{fmtEUR(annualBobCa)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800/50">
                        <td className="px-4 py-2 text-sm font-bold text-zinc-700 dark:text-zinc-300" colSpan={2}>Totale</td>
                        <td className="px-4 py-2 text-sm text-center font-bold text-zinc-900 dark:text-zinc-50">
                          {PRODUCTS.reduce((sum, p) => sum + Object.values(MOCK_PRODUCT_DATA[p].budget).reduce((s, m) => s + m.quantita, 0), 0)}
                        </td>
                        <td className="px-4 py-2 text-sm text-center font-bold text-zinc-900 dark:text-zinc-50">
                          {fmtEUR(PRODUCTS.reduce((sum, p) => sum + Object.values(MOCK_PRODUCT_DATA[p].budget).reduce((s, m) => s + m.ca, 0), 0))}
                        </td>
                        <td className="px-4 py-2 text-sm text-center font-bold text-zinc-900 dark:text-zinc-50">
                          {PRODUCTS.reduce((sum, p) => sum + Object.values(MOCK_PRODUCT_DATA[p].businessOnBook).reduce((s, m) => s + m.quantita, 0), 0)}
                        </td>
                        <td className="px-4 py-2 text-sm text-center font-bold text-zinc-900 dark:text-zinc-50">
                          {fmtEUR(PRODUCTS.reduce((sum, p) => sum + Object.values(MOCK_PRODUCT_DATA[p].businessOnBook).reduce((s, m) => s + m.ca, 0), 0))}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3) TEAM COVERAGE */}
        <div className="mb-5 rounded-2xl border border-zinc-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/30">
          <div className="mb-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">3) Copertura budget per Team</div>
          </div>
          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950/40">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-[10px] uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400">
                  <th className="px-4 py-2 text-left">Team</th>
                  <th className="px-4 py-2 text-left">Budget</th>
                  <th className="px-4 py-2 text-left">Business on the book</th>
                  <th className="px-4 py-2 text-left">Scostamento</th>
                  <th className="px-4 py-2 text-left">% Budget Mese</th>
                  <th className="px-4 py-2 text-left">% Budget Anno</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {(() => {
                  const totBudgetMese = Object.values(MOCK_TEAM_REVENUE).reduce((sum: number, t: any) => sum + t.budgetMensile, 0);
                  const totBudgetAnno = budgetVendutoAnnualeEUR;
                  const totBusinessMese = Object.values(MOCK_TEAM_REVENUE).reduce((sum: number, t: any) => sum + t.revenueMese, 0);
                  const totBusinessAnno = Object.values(MOCK_TEAM_REVENUE).reduce((sum: number, t: any) => sum + t.revenueYTD, 0);

                  return teams.map((t) => {
                    const teamData = (MOCK_TEAM_REVENUE as any)[t.id] ?? { budgetMensile: 0, revenueMese: 0, revenueYTD: 0 };
                    const scostamento = teamData.revenueMese - teamData.budgetMensile;
                    const pctMese = totBusinessMese > 0 ? Math.round((teamData.revenueMese / totBusinessMese) * 100) : 0;
                    const pctAnno = totBusinessAnno > 0 ? Math.round((teamData.revenueYTD / totBusinessAnno) * 100) : 0;

                    return (
                      <tr key={t.id} className="align-middle">
                        <td className="px-4 py-3">
                          <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{t.name}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-200">
                          <span className="font-semibold">{fmtEUR(teamData.budgetMensile)}</span>
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-200">
                          <span className="font-semibold">{fmtEUR(teamData.revenueMese)}</span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className="font-semibold text-zinc-900 dark:text-zinc-50">
                            {scostamento >= 0 ? "+" : ""}{fmtEUR(scostamento)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-200">
                          <span className="font-semibold">{pctMese}%</span>
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-200">
                          <span className="font-semibold">{pctAnno}%</span>
                        </td>
                      </tr>
                    );
                  });
                })()}
                {teams.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-[11px] text-zinc-500">Nessun team configurato.</td></tr>}
              </tbody>
              <tfoot>
                <tr className="border-t border-zinc-300 dark:border-zinc-600 bg-zinc-50 dark:bg-zinc-800/50">
                  <td className="px-4 py-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">Totale</td>
                  <td className="px-4 py-3 text-sm font-bold text-zinc-900 dark:text-zinc-50">
                    {fmtEUR(Object.values(MOCK_TEAM_REVENUE).reduce((sum: number, t: any) => sum + t.budgetMensile, 0))}
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-zinc-900 dark:text-zinc-50">
                    {fmtEUR(Object.values(MOCK_TEAM_REVENUE).reduce((sum: number, t: any) => sum + t.revenueMese, 0))}
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-zinc-900 dark:text-zinc-50">
                    {(() => {
                      const totBudget = Object.values(MOCK_TEAM_REVENUE).reduce((sum: number, t: any) => sum + t.budgetMensile, 0);
                      const totRevenue = Object.values(MOCK_TEAM_REVENUE).reduce((sum: number, t: any) => sum + t.revenueMese, 0);
                      const diff = totRevenue - totBudget;
                      return `${diff >= 0 ? "+" : ""}${fmtEUR(diff)}`;
                    })()}
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-zinc-900 dark:text-zinc-50">100%</td>
                  <td className="px-4 py-3 text-sm font-bold text-zinc-900 dark:text-zinc-50">100%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* COMPANY TOTALS */}
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <TotalPill label="Totale venduto (somma righe)" value={fmtEUR(companyTotals.targetVendutoEUR)} />
          <TotalPill label="Totale incassato (somma righe)" value={fmtEUR(companyTotals.targetIncassatoEUR)} />
          <TotalPill label="Totale contratti (somma righe)" value={String(companyTotals.targetContratti)} />
          <TotalPill label="Conversione company (derivata)" value={`${pctStateToUI(companyTotals.targetConversionPct)}%`} />
        </div>

        {/* TEAM VIEW SELECTOR */}
        <div className="mb-5 rounded-2xl border border-zinc-200 bg-white/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/30">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">4) Performance Team</div>
            <div className="flex flex-wrap items-center gap-3">
              {/* Toggle Vista */}
              <div className="flex items-center rounded-full border border-zinc-200 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => setTeamViewType("mensile")}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${teamViewType === "mensile" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"}`}
                >
                  Vista Mensile
                </button>
                <button
                  type="button"
                  onClick={() => setTeamViewType("annuale")}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${teamViewType === "annuale" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"}`}
                >
                  Vista Annuale
                </button>
              </div>

              {/* Selettore Mese o Anno */}
              {teamViewType === "mensile" ? (
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
                >
                  {["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"].map((m, idx) => (
                    <option key={idx} value={idx}>{m} {selectedYear}</option>
                  ))}
                </select>
              ) : (
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
                >
                  {[2024, 2025, 2026, 2027].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        {/* GROUPED TABLES */}
        <div className="space-y-6">
          {[...grouped.entries()].map(([teamId, members]) => {
            const teamRows = members.map((m) => rows[m.commercialCode] ?? DEFAULT_ROW);
            const teamTotals = sumRows(teamRows);
            // Moltiplica per 12 se vista annuale
            const multiplier = teamViewType === "annuale" ? 12 : 1;
            const periodLabel = teamViewType === "mensile"
              ? ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"][selectedMonth] + " " + selectedYear
              : String(selectedYear);

            return (
              <div key={teamId} className="rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div className="flex flex-col gap-2 border-b border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/60 md:flex-row md:items-center md:justify-between">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    <Users className="h-4 w-4" />
                    <span>{teamLabelById(teams, teamId)}</span>
                    <span className="text-[11px] font-normal text-zinc-500 dark:text-zinc-400">({members.length} membri)</span>
                    <span className="ml-2 rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">{periodLabel}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] text-zinc-600 dark:text-zinc-300">
                    <span className="rounded-full bg-white px-2 py-0.5 dark:bg-zinc-950/40">Venduto: <strong>{fmtEUR(teamTotals.targetVendutoEUR * multiplier)}</strong></span>
                    <span className="rounded-full bg-white px-2 py-0.5 dark:bg-zinc-950/40">Incassato: <strong>{fmtEUR(teamTotals.targetIncassatoEUR * multiplier)}</strong></span>
                    <span className="rounded-full bg-white px-2 py-0.5 dark:bg-zinc-950/40">Contratti: <strong>{teamTotals.targetContratti * multiplier}</strong></span>
                    <span className="rounded-full bg-white px-2 py-0.5 dark:bg-zinc-950/40">Conv: <strong>{pctStateToUI(teamTotals.targetConversionPct)}%</strong></span>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b border-zinc-200 text-[10px] uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                        <th className="px-4 py-2 text-left">Persona</th>
                        <th className="px-4 py-2 text-left">Codice</th>
                        <th className="px-4 py-2 text-left">Venduto (€)</th>
                        <th className="px-4 py-2 text-left">Incassato (€)</th>
                        <th className="px-4 py-2 text-left">Contratti</th>
                        <th className="px-4 py-2 text-left">Conversione (%)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {members.map((m) => {
                        const r = rows[m.commercialCode] ?? DEFAULT_ROW;
                        const isDirector = m.role === "Comercial_director";
                        const isLeader = m.isLeader && !isDirector;
                        const dirtyBadge = (key: keyof TeamKPIs) => isDirty(m.commercialCode, key) ? <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">override</span> : null;
                        return (
                          <tr key={m.commercialCode} className="align-middle">
                            <td className="px-4 py-2">
                              <div className="flex items-center gap-2">
                                {(isDirector || isLeader) && (
                                  <span className={clsx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold", isDirector ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200" : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200")}>
                                    <Crown className="h-3.5 w-3.5" />
                                    {isDirector ? "Director" : "Team Lead"}
                                  </span>
                                )}
                                <div className="flex flex-col">
                                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-50">{m.name}</span>
                                  {m.email && <span className="text-[11px] text-zinc-500">{m.email}</span>}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-2 font-mono text-[11px] text-zinc-600 dark:text-zinc-300">{m.commercialCode}</td>
                            <td className="px-4 py-2"><NumInput value={r.targetVendutoEUR} onChange={(v) => updateRow(m.commercialCode, { targetVendutoEUR: v })} />{dirtyBadge("targetVendutoEUR")}</td>
                            <td className="px-4 py-2"><NumInput value={r.targetIncassatoEUR} onChange={(v) => updateRow(m.commercialCode, { targetIncassatoEUR: v })} />{dirtyBadge("targetIncassatoEUR")}</td>
                            <td className="px-4 py-2"><NumInput value={r.targetContratti} onChange={(v) => updateRow(m.commercialCode, { targetContratti: v })} />{dirtyBadge("targetContratti")}</td>
                            <td className="px-4 py-2"><NumInput value={pctStateToUI(r.targetConversionPct)} onChange={(v) => updateRow(m.commercialCode, { targetConversionPct: safePctUIToState(v) })} suffix="%" />{dirtyBadge("targetConversionPct")}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-3 text-[11px] text-zinc-500 dark:text-zinc-400">I valori arrivano dall'allocazione top-down (budget → team → persone). Se modifichi un campo, diventa <em>override</em> e non viene più sovrascritto dai ricalcoli automatici.</div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

/* =========================
   UI Components
========================= */

function TotalPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-950/40">
      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-50">{value}</div>
    </div>
  );
}

function ReadOnlyPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-950/40">
      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-50">{value}</div>
    </div>
  );
}

function NumInput({ value, onChange, suffix }: { value: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <div className="flex items-center gap-2">
      <input type="number" value={toNum(value)} onChange={(e) => onChange(toNum(e.target.value))} className="h-8 w-32 rounded-full border border-zinc-200 bg-white px-3 text-[11px] dark:border-zinc-700 dark:bg-zinc-900" />
      {suffix && <span className="text-[11px] text-zinc-400">{suffix}</span>}
    </div>
  );
}

function MiniField({ label, value, onChange, suffix }: { label: string; value: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <label className="flex items-center justify-between gap-2">
      <span className="text-[11px] text-zinc-600 dark:text-zinc-300">{label}</span>
      <div className="flex items-center gap-2">
        <input type="number" value={toNum(value)} onChange={(e) => onChange(toNum(e.target.value))} className="h-8 w-24 rounded-full border border-zinc-200 bg-white px-3 text-[11px] dark:border-zinc-700 dark:bg-zinc-900" />
        {suffix && <span className="text-[11px] text-zinc-400">{suffix}</span>}
      </div>
    </label>
  );
}
