// file: src/app/(site)/backoffice/commerciale/performance/page.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import {
  Users,
  ShieldCheck,
  UserCircle2,
  LineChart,
  Crown,
  ArrowLeft,
} from "lucide-react";
import { useCommercial } from "@/context/CommercialContext";

import {
    type AnnualCommercialKPIs,
    type CommercialRole,
  } from "./_components_backoffice_commerciale/commercialeTypes";

import { Card, CardContent } from "@/app/(site)/about/components_about/card";
import { Button } from "@/app/(site)/about/components_about/button";
import { Input } from "@/components/ui/input";

/* ===========================
   Tipi stub per PERFORMANCE
=========================== */

type PlatformUserStub = {
  id: string;
  name: string;
  email: string;
};

type CommercialTeamStub = {
  id: string;
  name: string;
};

type CommercialAssignment = {
  userId: string;
  commercialRole: CommercialRole | null;
  commercialCode: string;
  teamId: string | null;
  isTeamLeader: boolean;
};

/* ===========================
   MOCK: utenti + team
=========================== */

const MOCK_USERS: PlatformUserStub[] = [
  {
    id: "U-Setta",
    name: "Francesco Settacioli",
    email: "francesco.settacioli@gumpab.it",
  },
  {
    id: "U-GIU",
    name: "Giulia Bianchi",
    email: "giulia.bianchi@example.com",
  },
  {
    id: "U-LUC",
    name: "Luca Rossi",
    email: "luca.rossi@example.com",
  },
  {
    id: "U-VAL",
    name: "Valentina Verdi",
    email: "valentina.verdi@example.com",
  },
];

const MOCK_TEAMS: CommercialTeamStub[] = [
  { id: "TEAM-NORD", name: "Team Nord" },
  { id: "TEAM-CENTRO", name: "Team Centro" },
  { id: "TEAM-SUD", name: "Team Sud" },
];

const INITIAL_ASSIGNMENTS: CommercialAssignment[] = [
  {
    userId: "U-Setta",
    commercialRole: "Comercial_director",
    commercialCode: "FSettacioli-3F9A7C2D-D",
    teamId: "TEAM-NORD",
    isTeamLeader: true,
  },
  {
    userId: "U-GIU",
    commercialRole: "Comercial_consulente",
    commercialCode: "GBianchi-8A1C9D2F-C",
    teamId: "TEAM-NORD",
    isTeamLeader: false,
  },
  {
    userId: "U-LUC",
    commercialRole: "Comercial_consulente",
    commercialCode: "LRossi-7B3E0A4C-C",
    teamId: "TEAM-CENTRO",
    isTeamLeader: false,
  },
  {
    userId: "U-VAL",
    commercialRole: "Comercial_consulente",
    commercialCode: "VVerdi-0C9D2A7B-C",
    teamId: "TEAM-CENTRO",
    isTeamLeader: false,
  },
];

/* ===========================
   Helpers
=========================== */

function roleSuffix(role: CommercialRole | null): string {
  if (role === "Comercial_director") return "D";
  if (role === "Comercial_teamlead") return "TL";
  if (role === "Comercial_consulente") return "C";
  return "";
}

function basePrefixFromName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  const firstInitial = parts[0]?.[0]?.toUpperCase() ?? "X";
  const lastRaw = parts.length > 1 ? parts[parts.length - 1] : "User";
  const last =
    lastRaw.length > 0 ? lastRaw[0].toUpperCase() + lastRaw.slice(1) : "User";
  return `${firstInitial}${last}`;
}

function randomSegment(len = 8): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

function generateCommercialCode(
  fullName: string,
  role: CommercialRole,
): string {
  const prefix = basePrefixFromName(fullName);
  const rand = randomSegment(8);
  const suffix = roleSuffix(role);
  return `${prefix}-${rand}-${suffix}`;
}

function ensureCodeForRole(
  fullName: string,
  currentCode: string,
  role: CommercialRole,
): string {
  const suffix = roleSuffix(role);
  if (!suffix) return currentCode;

  if (!currentCode) {
    return generateCommercialCode(fullName, role);
  }

  const parts = currentCode.split("-");
  if (parts.length === 3) {
    parts[2] = suffix;
    return parts.join("-");
  }

  return generateCommercialCode(fullName, role);
}

function generateTeamId() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let random = "";
  for (let i = 0; i < 6; i++) {
    random += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `TEAM-${random}`;
}

function isValidCommercialCode(code: string | null | undefined) {
  // formato atteso: Prefix-XXXXXXXX-(C|TL|D)
  if (!code) return false;
  const parts = code.split("-");
  if (parts.length !== 3) return false;
  const suffix = parts[2];
  return suffix === "C" || suffix === "TL" || suffix === "D";
}

/* ===========================
   Pagina PERFORMANCE
=========================== */

export default function CommercialePerformancePage() {
  // Commercial role is guaranteed by CommercialeLayout guard
  const { commercialRole, userDisplayName } = useCommercial();

  const [assignments, setAssignments] =
    useState<CommercialAssignment[]>(INITIAL_ASSIGNMENTS);

  const [teams, setTeams] = useState<CommercialTeamStub[]>(MOCK_TEAMS);
  const [newTeamName, setNewTeamName] = useState("");
  const [creatingTeam, setCreatingTeam] = useState(false);

  const handleCreateTeam = () => {
    const name = newTeamName.trim();
    if (!name) return;

    const newTeam: CommercialTeamStub = { id: generateTeamId(), name };
    setTeams((prev) => [...prev, newTeam]);
    setNewTeamName("");
    setCreatingTeam(false);
  };

  const year = new Date().getFullYear();

  const [, setAnnualKPIs] = useState<AnnualCommercialKPIs>({
    year,
    team: {
      targetVendutoEUR: 0,
      targetIncassatoEUR: 0,
      targetContratti: 0,
      targetConversionPct: 0,
    },
    individuals: [], // acá vive lo editable
  });

  // si querés blindarlo:
  React.useEffect(() => {
    setAnnualKPIs((prev) => (prev.year === year ? prev : { ...prev, year }));
  }, [year]);

  // KPI leggeri
  const totalWithRole = assignments.filter(
    (a) => a.commercialRole !== null,
  ).length;
  const totalConsultants = assignments.filter(
    (a) => a.commercialRole === "Comercial_consulente",
  ).length;
  const totalTeamsUsed = new Set(
    assignments.map((a) => a.teamId).filter(Boolean),
  ).size;


  // Commercial role is guaranteed by CommercialeLayout guard
  if (commercialRole !== "Comercial_director") {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-6 pt-[120px] md:pt-[130px] lg:pt-[160px]">
        <Link
          href="/backoffice/commerciale"
          className="inline-flex items-center gap-2 text-xs text-zinc-600 underline-offset-2 hover:underline dark:text-zinc-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Torna al pannello commerciale
        </Link>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-100">
          Solo il <strong>direttore commerciale</strong> può accedere alla
          sezione di performance e gestione ruoli.
        </div>
      </div>
    );
  }

  /* ===========================
     Handlers
  ============================ */

  const enforceSingleLeaderPerTeam = (teamId: string, keepUserId: string) => {
    setAssignments((prev) =>
      prev.map((a) => {
        if (a.teamId !== teamId) return a;
        if (a.userId === keepUserId) return a;
        // tutti gli altri nello stesso team perdono leader
        if (a.commercialRole === "Comercial_teamlead" || a.isTeamLeader) {
          return {
            ...a,
            commercialRole:
              a.commercialRole === "Comercial_teamlead"
                ? "Comercial_consulente"
                : a.commercialRole,
            isTeamLeader: false,
            commercialCode: a.commercialRole
              ? ensureCodeForRole(
                  MOCK_USERS.find((u) => u.id === a.userId)?.name ?? "User",
                  a.commercialCode,
                  a.commercialRole === "Comercial_teamlead"
                    ? "Comercial_consulente"
                    : a.commercialRole,
                )
              : a.commercialCode,
          };
        }
        return a;
      }),
    );
  };

  const handleChangeRole = (userId: string, role: CommercialRole | "") => {
    setAssignments((prev) =>
      prev.map((a) => {
        if (a.userId !== userId) return a;

        const newRole = role === "" ? null : (role as CommercialRole);

        let newCode = a.commercialCode;
        const u = MOCK_USERS.find((uu) => uu.id === userId);
        const fullName = u?.name ?? "User";

        if (newRole) {
          newCode = ensureCodeForRole(fullName, newCode, newRole);
        } else {
          newCode = "";
        }

        // Director non può essere leader di team (coerenza)
        const nextIsLeader = newRole === "Comercial_teamlead";
        const cleanedIsLeader =
          newRole === "Comercial_director" ? false : nextIsLeader;

        return {
          ...a,
          commercialRole: newRole,
          commercialCode: newCode,
          isTeamLeader: cleanedIsLeader,
        };
      }),
    );
  };

  const handleChangeTeam = (userId: string, teamId: string) => {
    setAssignments((prev) =>
      prev.map((a) => {
        if (a.userId !== userId) return a;

        const nextTeamId = teamId === "" ? null : teamId;

        // se tolgo il team, tolgo anche leader
        const shouldClearLeader = !nextTeamId;

        // se è director, lo lascio senza team (evita ambiguità di leader/struttura)
        if (a.commercialRole === "Comercial_director") {
          return {
            ...a,
            teamId: null,
            isTeamLeader: false,
          };
        }

        return {
          ...a,
          teamId: nextTeamId,
          isTeamLeader: shouldClearLeader ? false : a.isTeamLeader,
        };
      }),
    );
  };

  // Leader di team: alterna consulente <-> teamlead, ma solo se ha team e non è director
  const handleToggleLeader = (userId: string) => {
    const current = assignments.find((a) => a.userId === userId);
    if (!current) return;
    if (!current.teamId) return;
    if (!current.commercialRole) return;
    if (current.commercialRole === "Comercial_director") return;

    setAssignments((prev) =>
      prev.map((a) => {
        if (a.userId !== userId) return a;

        const isCurrentlyLeader = a.commercialRole === "Comercial_teamlead";
        const newRole: CommercialRole = isCurrentlyLeader
          ? "Comercial_consulente"
          : "Comercial_teamlead";

        const u = MOCK_USERS.find((uu) => uu.id === userId);
        const fullName = u?.name ?? "User";
        const newCode = ensureCodeForRole(fullName, a.commercialCode, newRole);

        return {
          ...a,
          commercialRole: newRole,
          isTeamLeader: !isCurrentlyLeader,
          commercialCode: newCode,
        };
      }),
    );

    // se sto impostando leader, assicurati che nel team ce ne sia uno solo
    if (current.commercialRole !== "Comercial_teamlead") {
      enforceSingleLeaderPerTeam(current.teamId, userId);
    }
  };

  const handleSave = () => {
    console.log("Salvataggio configurazione commerciale (stub):", {
      assignments,
      teams,
    });
  };

  const getAssignmentForUser = (userId: string): CommercialAssignment => {
    const found = assignments.find((a) => a.userId === userId);
    if (found) return found;
    return {
      userId,
      commercialRole: null,
      commercialCode: "",
      teamId: null,
      isTeamLeader: false,
    };
  };

  const usersWithAssignments = MOCK_USERS.map((u) => ({
    user: u,
    assignment: getAssignmentForUser(u.id),
  }));

  /* ===========================
     Render
  ============================ */

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 pt-[120px] md:p-6 md:pt-[130px] lg:pt-[160px]">
      {/* HEADER */}
      <header className="rounded-2xl border border-zinc-200 bg-white/90 p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Performance commerciale &amp; ruoli
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Assegna il <strong>ruolo commerciale</strong> agli utenti,
              definisci il loro <strong>codice commerciale</strong> e organizza
              i consulenti in <strong>team</strong> con un leader.
            </p>
          </div>

          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center gap-2">
                <UserCircle2 className="h-5 w-5" />
                <div className="flex flex-col">
                  <span className="font-medium">
                    {userDisplayName}
                  </span>
                  <span className="text-[11px] uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                    COMMERCIALE · DIRECTOR
                  </span>
                </div>
              </div>
            </div>

            <Button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs"
            >
              <ShieldCheck className="h-4 w-4" />
              Salva configurazione
            </Button>
          </div>
        </div>

        {/* KPI sintetici */}
        <div className="mt-2 grid gap-3 text-xs sm:grid-cols-3">
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            <Users className="h-4 w-4" />
            <div className="flex flex-col">
              <span className="font-semibold">
                {totalWithRole} utenti con ruolo commerciale
              </span>
              <span className="opacity-80">
                su {MOCK_USERS.length} utenti totali
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-sky-50 px-3 py-2 text-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
            <LineChart className="h-4 w-4" />
            <div className="flex flex-col">
              <span className="font-semibold">
                {totalConsultants} consulenti attivi
              </span>
              <span className="opacity-80">
                con codice commerciale EMF / Unicorn
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-violet-50 px-3 py-2 text-violet-800 dark:bg-violet-950/40 dark:text-violet-200">
            <Crown className="h-4 w-4" />
            <div className="flex flex-col">
              <span className="font-semibold">
                {totalTeamsUsed} team configurati
              </span>
              <span className="opacity-80">con almeno un membro assegnato</span>
            </div>
          </div>
        </div>
      </header>

      {/* SEZIONE 1 */}
      <section className="rounded-2xl border border-zinc-200 bg-white/90 p-5 text-xs dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Users className="h-4 w-4" />
            <span>Mappa ruoli commerciali e codici EMF</span>
          </h2>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Il <strong>codice commerciale</strong> è usato in contratti,
            provvigioni e nelle altre viste.
          </p>
        </div>

        {/* CREAZIONE TEAM */}
        <div className="mb-4 flex items-center gap-3">
          {!creatingTeam && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreatingTeam(true)}
              className="text-xs"
            >
              + Crea nuovo team
            </Button>
          )}

          {creatingTeam && (
            <div className="flex flex-wrap items-center gap-2">
              <Input
                placeholder="Nome del team"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                className="h-8 text-xs"
              />
              <Button
                type="button"
                onClick={handleCreateTeam}
                className="text-xs"
              >
                Crea
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setCreatingTeam(false);
                  setNewTeamName("");
                }}
                className="text-xs"
              >
                Annulla
              </Button>
            </div>
          )}
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white text-xs dark:border-zinc-800 dark:bg-zinc-950/40">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-[10px] uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400">
                <th className="px-4 py-2 text-left">Utente</th>
                <th className="px-4 py-2 text-left">Ruolo commerciale</th>
                <th className="px-4 py-2 text-left">Codice commerciale</th>
                <th className="px-4 py-2 text-left">Team</th>
                <th className="px-4 py-2 text-left">Leader di team</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {usersWithAssignments.map(({ user: u, assignment: a }) => {
                const isTeamLead = a.commercialRole === "Comercial_teamlead";
                const isDirector = a.commercialRole === "Comercial_director";

                const canOpenDashboard =
                  !!a.commercialRole && isValidCommercialCode(a.commercialCode);

                const dashboardHref = `/backoffice/commerciale/consulente/${a.commercialCode}`;

                return (
                  <tr key={u.id} className="align-middle">
                    {/* Utente */}
                    <td className="px-4 py-2">
                      <div className="flex flex-col">
                        {canOpenDashboard ? (
                          <Link
                            href={dashboardHref}
                            className="text-sm font-medium text-violet-600 hover:underline dark:text-violet-300"
                          >
                            {u.name}
                          </Link>
                        ) : (
                          <span className="text-sm font-medium text-zinc-500 dark:text-zinc-300">
                            {u.name}
                          </span>
                        )}

                        <span className="text-[11px] text-zinc-500">
                          {u.email}
                        </span>

                        {!canOpenDashboard && (
                          <span className="mt-1 text-[10px] text-zinc-400">
                            Dashboard non disponibile finché non esiste un
                            codice valido.
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Ruolo */}
                    <td className="px-4 py-2">
                      <select
                        className="h-8 w-full rounded-full border border-zinc-200 bg-white px-3 text-[11px] dark:border-zinc-700 dark:bg-zinc-900"
                        value={a.commercialRole ?? ""}
                        onChange={(e) =>
                          handleChangeRole(
                            u.id,
                            e.target.value as CommercialRole | "",
                          )
                        }
                      >
                        <option value="">Nessun ruolo</option>
                        <option value="Comercial_consulente">
                          Consulente commerciale
                        </option>
                        <option value="Comercial_teamlead">Team Lead</option>
                        <option value="Comercial_director">
                          Direttore commerciale
                        </option>
                      </select>
                    </td>

                    {/* Codice */}
                    <td className="px-4 py-2">
                      <Input
                        value={a.commercialCode}
                        disabled
                        readOnly
                        className={clsx(
                          "h-8 rounded-full px-3 font-mono text-[11px]",
                          !a.commercialRole &&
                            "border-dashed border-zinc-300 text-zinc-400 dark:border-zinc-700 dark:text-zinc-500",
                        )}
                        placeholder="Nessun codice assegnato"
                      />
                    </td>

                    {/* Team */}
                    <td className="px-4 py-2">
                      <select
                        className="h-8 w-full rounded-full border border-zinc-200 bg-white px-3 text-[11px] dark:border-zinc-700 dark:bg-zinc-900"
                        value={a.teamId ?? ""}
                        onChange={(e) => handleChangeTeam(u.id, e.target.value)}
                        disabled={isDirector}
                      >
                        <option value="">
                          {isDirector ? "Director: nessun team" : "Nessun team"}
                        </option>
                        {!isDirector &&
                          teams.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                      </select>
                    </td>

                    {/* Leader */}
                    <td className="px-4 py-2">
                      <button
                        type="button"
                        disabled={!a.teamId || !a.commercialRole || isDirector}
                        onClick={() => handleToggleLeader(u.id)}
                        className={clsx(
                          "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition",
                          !a.teamId || !a.commercialRole || isDirector
                            ? "cursor-not-allowed border-zinc-300 text-zinc-400 opacity-50 dark:border-zinc-700 dark:text-zinc-600"
                            : isTeamLead
                              ? "border-amber-500 bg-amber-50 text-amber-700 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-200"
                              : "border-zinc-300 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800",
                        )}
                      >
                        <Crown className="h-3.5 w-3.5" />
                        {isTeamLead ? "Leader di team" : "Imposta leader"}
                      </button>
                      {isDirector && (
                        <div className="mt-1 text-[10px] text-zinc-400">
                          Director non può essere leader di team.
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}

              {usersWithAssignments.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-[11px] text-zinc-500"
                  >
                    Nessun utente trovato.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* SEZIONE 2 */}
      <section className="rounded-2xl border border-zinc-200 bg-white/90 p-5 text-xs dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <LineChart className="h-4 w-4" />
            <span>Struttura team commerciali (vista veloce)</span>
          </h2>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Riepilogo dei team, leader e numero di consulenti assegnati.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => {
            const members = assignments.filter((a) => a.teamId === team.id);

            const leaders = members.filter(
              (m) =>
                m.commercialRole === "Comercial_teamlead" || m.isTeamLeader,
            );
            const leader = leaders[0] ?? null;

            const leaderUser = leader
              ? MOCK_USERS.find((u) => u.id === leader.userId)
              : null;

            const consultantsCount = members.filter(
              (m) => m.commercialRole === "Comercial_consulente",
            ).length;

            return (
              <Card
                key={team.id}
                className="border border-zinc-200 bg-white/95 dark:border-zinc-800 dark:bg-zinc-900/80"
              >
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">{team.name}</h3>
                      <p className="text-[11px] text-zinc-500">
                        ID team: <code>{team.id}</code>
                      </p>
                    </div>
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {consultantsCount} consulenti
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                      Leader di team
                    </p>
                    {leader && leaderUser ? (
                      <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-[11px] text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                        <Crown className="h-3.5 w-3.5" />
                        <span>{leaderUser.name}</span>
                        {leader.commercialCode && (
                          <span className="text-[10px] text-amber-700/80 dark:text-amber-200/80">
                            {leader.commercialCode}
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] text-zinc-500">
                        Nessun leader impostato.
                      </p>
                    )}

                    {leaders.length > 1 && (
                      <p className="text-[10px] text-rose-500">
                        Attenzione: più di un leader rilevato (stub). In
                        produzione: vincolo 1 leader/team.
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                      Membri del team
                    </p>
                    {members.length === 0 ? (
                      <p className="text-[11px] text-zinc-500">
                        Nessun membro assegnato.
                      </p>
                    ) : (
                      <ul className="space-y-1 text-[11px] text-zinc-600 dark:text-zinc-300">
                        {members.map((m) => {
                          const u = MOCK_USERS.find((x) => x.id === m.userId);
                          if (!u) return null;

                          return (
                            <li
                              key={m.userId}
                              className="flex items-center gap-1"
                            >
                              <span className="font-medium">{u.name}</span>

                              {m.commercialRole === "Comercial_director" && (
                                <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                                  Director
                                </span>
                              )}
                              {m.commercialRole === "Comercial_consulente" && (
                                <span className="rounded-full bg-sky-100 px-1.5 py-0.5 text-[9px] font-semibold text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
                                  Consulente
                                </span>
                              )}
                              {m.commercialRole === "Comercial_teamlead" && (
                                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
                                  Team Lead
                                </span>
                              )}
                              {m.commercialCode && (
                                <span className="text-[10px] text-zinc-400">
                                  ({m.commercialCode})
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* SEZIONE KPI ANNUALI (solo Director) 
<CommercialTeamAnnualKPIs
  year={year}
  users={MOCK_USERS}
  teams={teams}
  assignments={assignments}
  value={annualKPIs}
  onSave={(next) => {
    setAnnualKPIs(next);
    console.log("SAVE KPIs", next);
  }}
/>
*/}
    </div>
  );
}
