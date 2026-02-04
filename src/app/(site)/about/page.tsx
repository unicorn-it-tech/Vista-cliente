"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Activity,
  FileSpreadsheet,
  FileText,
  Clock,
  Plus,
  User,
  Calendar,
  CheckCircle2,
  Circle,
  MessageSquare,
  AlertTriangle,
  Eye,
  Download,
  FileCheck,
  FileClock,
  FileX,
  ChevronDown,
} from "lucide-react";
import { Card, CardContent } from "@/app/(site)/about/components_about/card";
import { Button } from "@/app/(site)/about/components_about/button";

/* =========================
      MOCK DATA
========================= */
const MOCK_COMMERCIALI = [
  { id: "U-Setta", name: "Francesco Settacioli" },
  { id: "U-GIU", name: "Giulia Bianchi" },
  { id: "U-LUC", name: "Luca Rossi" },
  { id: "U-VAL", name: "Valentina Verdi" },
];

type Task = {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  dueDate: string;
  completed: boolean;
  createdAt: string;
};

const MOCK_CLIENTI: any = {
  "CL-001": {
    id: "CL-001",
    name: "Marco Bianchi",
    email: "marco.bianchi@example.com",
    phone: "+39 333 1122333",
    whatsapp: "+393331122333",
    discord: "marco.bianchi#1234",
    stage: "cliente",
    company: null,
    leadSource: "Landing Page",
    totalSpend: 130000,
    totalPaid: 80000,
    lastPaymentDate: "2025-01-15",
    nextPaymentDue: "2025-02-10",
    recentActivity: [
      {
        type: "contratto",
        label: "Firmato contratto EMF",
        date: "2025-11-25",
      },
      {
        type: "note",
        label: "Il cliente vuole parlare del modulo fiscale",
        date: "2025-11-20",
      },
      {
        type: "call",
        label: "Chiamata con il consulente",
        date: "2025-11-18",
      },
    ],
    // Attività fatte DAL CLIENTE verso di noi
    clientActivities: [
      {
        type: "pagamento",
        label: "Pagamento rata mensile",
        date: "2025-01-15",
      },
      {
        type: "richiesta",
        label: "Richiesta informazioni modulo fiscale",
        date: "2025-01-10",
      },
      {
        type: "firma",
        label: "Firmato contratto EMF",
        date: "2025-11-25",
      },
      {
        type: "accesso",
        label: "Accesso alla piattaforma",
        date: "2025-01-08",
      },
    ],
    // Attività fatte DA NOI verso il cliente
    ourActivities: [
      {
        type: "chiamata",
        label: "Chiamata di follow-up",
        date: "2025-01-20",
        author: "Francesco Settacioli",
      },
      {
        type: "email",
        label: "Invio documentazione fiscale",
        date: "2025-01-12",
        author: "Giulia Bianchi",
      },
      {
        type: "meeting",
        label: "Meeting revisione KPI Q4",
        date: "2025-01-10",
        author: "Francesco Settacioli",
      },
      {
        type: "supporto",
        label: "Risoluzione problema password",
        date: "2025-01-05",
        author: "Luca Rossi",
      },
      {
        type: "proposta",
        label: "Invio proposta rinnovo contratto",
        date: "2024-12-28",
        author: "Valentina Verdi",
      },
    ],
    contratti: [
      {
        id: "C-EMF-001",
        percorso: "UNICORN_ELITE",
        descrizione: "Percorso Elite completo con mentorship e accesso VIP",
        valore: 130000,
        incassato: 80000,
        stato: "attivo",
        dataFirma: "2025-11-25",
        dataInizio: "2025-12-01",
        dataScadenza: "2026-11-30",
        rateRimanenti: 5,
        pdfUrl: "/contratti/C-EMF-001.pdf",
        commerciale: "Francesco Settacioli",
      },
      {
        id: "C-MOD-002",
        percorso: "MODULO_FISCALE",
        descrizione: "Modulo aggiuntivo gestione fiscale avanzata",
        valore: 15000,
        incassato: 15000,
        stato: "completato",
        dataFirma: "2025-06-10",
        dataInizio: "2025-06-15",
        dataScadenza: "2025-12-15",
        rateRimanenti: 0,
        pdfUrl: "/contratti/C-MOD-002.pdf",
        commerciale: "Giulia Bianchi",
      },
      {
        id: "C-CONS-003",
        percorso: "CONSULENZA_BASE",
        descrizione: "Pacchetto consulenza iniziale",
        valore: 5000,
        incassato: 5000,
        stato: "completato",
        dataFirma: "2025-03-01",
        dataInizio: "2025-03-05",
        dataScadenza: "2025-06-05",
        rateRimanenti: 0,
        pdfUrl: "/contratti/C-CONS-003.pdf",
        commerciale: "Luca Rossi",
      },
    ],
    ordini: [
      {
        id: "ORD-5501",
        prodotto: "EMF Offerta Elite",
        importo: 9900,
        status: "pagato",
        date: "2025-11-16",
      },
    ],
  },
};

/* =========================
      COMPONENTE PRINCIPALE
========================= */
export default function ClienteDetailPage() {
  // Using a default client ID since this page doesn't have dynamic routing
  const id = "CL-001";

  const [cliente, setCliente] = useState<any | null>(null);
  const [tab, setTab] = useState<"overview" | "contratti" | "ordini" | "note">(
    "overview"
  );
  const [note, setNote] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    // Simula fetch real
    setCliente(MOCK_CLIENTI[id] ?? null);
  }, [id]);

  if (!cliente)
    return (
      <main className="p-8 text-sm opacity-70">
        Caricamento cliente…
      </main>
    );

  const stageColor =
    cliente.stage === "cliente"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200"
      : cliente.stage === "prospect"
        ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200"
        : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200";

  /* =========================
        RENDER
  ========================= */
  return (
    <main className="space-y-8 p-8 pt-[120px] md:pt-[130px] lg:pt-[160px] mx-auto max-w-6xl">
      {/* HEADER NAV */}
      <div>
        <Link
          href="/backoffice/commerciale/clienti"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Torna alla lista clienti
        </Link>
      </div>

      {/* CUSTOMER HEADER */}
      <Card className="border border-slate-200 dark:border-slate-800">
        <CardContent className="px-10 pt-10 pb-8 flex flex-col gap-6 md:flex-row md:justify-between">
          <div className="flex gap-5">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center text-white font-bold text-2xl shadow-md">
              {cliente.name[0]}
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold leading-tight">{cliente.name}</h1>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span>ID Cliente: {cliente.id}</span>
                <span className={stageColor + " px-2 py-0.5 rounded-full"}>
                  {cliente.stage.toUpperCase()}
                </span>
                {cliente.company && (
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3 w-3" /> {cliente.company}
                  </span>
                )}
              </div>
              {/* Social/Contact Icons */}
              <div className="flex items-center gap-2 pt-1">
                {cliente.whatsapp && (
                  <a
                    href={`https://wa.me/${cliente.whatsapp.replace(/\s/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-green-500 hover:bg-green-600 text-white transition-colors"
                    title="Invia messaggio WhatsApp"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                  </a>
                )}
                {cliente.discord && (
                  <a
                    href={`https://discord.com/users/${cliente.discord}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white transition-colors"
                    title="Contatta su Discord"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z"/>
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>
          <div className="text-sm space-y-2">
            {cliente.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{cliente.email}</span>
              </div>
            )}
            {cliente.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{cliente.phone}</span>
              </div>
            )}
            <div className="text-muted-foreground text-xs pt-1">
              Origine lead: {cliente.leadSource}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI */}
      {(() => {
        const dueDateStatus = getDueDateStatus(cliente.nextPaymentDue);
        return (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Totale contratti"
              value={`€ ${cliente.totalSpend.toLocaleString("it-IT")}`}
              icon={<FileSpreadsheet />}
            />
            <KpiCard
              label="Incassato"
              value={`€ ${cliente.totalPaid.toLocaleString("it-IT")}`}
              icon={<Activity />}
              subtext={cliente.lastPaymentDate ? `Ultimo pagamento: ${cliente.lastPaymentDate}` : undefined}
            />
            <KpiCard
              label="Residuo"
              value={`€ ${(cliente.totalSpend - cliente.totalPaid).toLocaleString("it-IT")}`}
              icon={<FileText />}
              subtext={cliente.nextPaymentDue ? `Scadenza: ${cliente.nextPaymentDue}` : undefined}
              subtextColor={dueDateStatus.textColor}
              showWarning={dueDateStatus.isOverdue}
            />
            <KpiCard
              label="Ultima attività"
              value={cliente.recentActivity[0]?.date}
              icon={<Clock />}
            />
          </div>
        );
      })()}

      {/* TABS */}
      <Tabs tab={tab} setTab={setTab} />

      {/* CONTENT */}
      {tab === "overview" && <Overview cliente={cliente} />}
      {tab === "contratti" && <ContrattiView contratti={cliente.contratti} />}
      {tab === "ordini" && <OrdiniView ordini={cliente.ordini} />}
      {tab === "note" && <NoteView note={note} setNote={setNote} tasks={tasks} setTasks={setTasks} />}
    </main>
  );
}

/* ============================
      COMPONENTES DE VISTA
============================ */

function getDueDateStatus(dueDate: string | null): { color: string; textColor: string; isOverdue: boolean } {
  if (!dueDate) return { color: "text-muted-foreground", textColor: "text-muted-foreground", isOverdue: false };

  const today = new Date();
  const due = new Date(dueDate);
  const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    // Scaduta
    return { color: "text-red-600 dark:text-red-500", textColor: "text-red-600 dark:text-red-500", isOverdue: true };
  } else if (diffDays <= 7) {
    // Vicina (entro 7 giorni)
    return { color: "text-red-600 dark:text-red-500", textColor: "text-red-600 dark:text-red-500", isOverdue: false };
  } else if (diffDays <= 30) {
    // Media (entro 30 giorni)
    return { color: "text-orange-500 dark:text-orange-400", textColor: "text-orange-500 dark:text-orange-400", isOverdue: false };
  } else {
    // Lontana
    return { color: "text-emerald-600 dark:text-emerald-500", textColor: "text-emerald-600 dark:text-emerald-500", isOverdue: false };
  }
}

function KpiCard({ label, value, icon, subtext, subtextColor, showWarning }: {
  label: string;
  value: string;
  icon: React.ReactNode;
  subtext?: string;
  subtextColor?: string;
  showWarning?: boolean;
}) {
  return (
    <Card className="border border-slate-200 dark:border-slate-800">
      <CardContent className="px-4 pt-5 pb-4 flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {icon}
          {label}
        </div>
        <div className="text-xl font-bold">{value}</div>
        {subtext && (
          <div className={`flex items-center gap-1.5 text-xs font-medium ${subtextColor || "text-muted-foreground"}`}>
            {showWarning && <AlertTriangle className="h-3.5 w-3.5 text-black dark:text-zinc-900" />}
            {subtext}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Tabs({ tab, setTab }: any) {
  const items = [
    { key: "overview", label: "Attività" },
    { key: "contratti", label: "Contratti" },
    { key: "ordini", label: "Ordini" },
    { key: "note", label: "Note" },
  ];
  return (
    <div className="flex gap-3 border-b border-slate-200 dark:border-slate-800 text-sm">
      {items.map((t) => (
        <button
          key={t.key}
          onClick={() => setTab(t.key)}
          className={
            "pb-2 px-1 -mb-px border-b-2 transition " +
            (tab === t.key
              ? "border-primary font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground")
          }
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function Overview({ cliente }: any) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Colonna sinistra: Attività del cliente verso di noi */}
      <Card className="border border-slate-200 dark:border-slate-800">
        <CardContent className="px-6 pt-8 pb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
              <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-lg font-semibold">Attività del cliente</h2>
          </div>
          <p className="text-xs text-muted-foreground mb-4">Azioni svolte dal cliente verso di noi</p>
          <div className="space-y-3">
            {(cliente.clientActivities || []).map((a: any, idx: number) => (
              <div key={idx} className="flex gap-3 items-start p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50">
                <Clock className="h-4 w-4 text-blue-500 mt-0.5" />
                <div className="flex-1">
                  <div className="font-medium text-sm">{a.label}</div>
                  <div className="text-xs text-muted-foreground mt-1">{a.date}</div>
                </div>
              </div>
            ))}
            {(!cliente.clientActivities || cliente.clientActivities.length === 0) && (
              <p className="text-sm text-muted-foreground text-center py-4">Nessuna attività registrata.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Colonna destra: Attività nostre verso il cliente */}
      <Card className="border border-slate-200 dark:border-slate-800">
        <CardContent className="px-6 pt-8 pb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
              <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-lg font-semibold">Le nostre attività</h2>
          </div>
          <p className="text-xs text-muted-foreground mb-4">Azioni svolte da noi verso il cliente</p>
          <div className="space-y-3">
            {(cliente.ourActivities || []).map((a: any, idx: number) => (
              <div key={idx} className="flex gap-3 items-start p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50">
                <Clock className="h-4 w-4 text-emerald-500 mt-0.5" />
                <div className="flex-1">
                  <div className="font-medium text-sm">{a.label}</div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-muted-foreground">{a.date}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                      <User className="h-3 w-3" />
                      {a.author}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {(!cliente.ourActivities || cliente.ourActivities.length === 0) && (
              <p className="text-sm text-muted-foreground text-center py-4">Nessuna attività registrata.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ContrattiView({ contratti }: any) {
  const [expandedContracts, setExpandedContracts] = useState<string[]>([]);
  const [viewingContract, setViewingContract] = useState<string | null>(null);

  const toggleContract = (id: string) => {
    setExpandedContracts((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const isExpanded = (id: string) => expandedContracts.includes(id);

  const getStatoStyle = (stato: string) => {
    switch (stato) {
      case "attivo":
        return { bg: "bg-emerald-100 dark:bg-emerald-900/40", text: "text-emerald-700 dark:text-emerald-300", icon: FileCheck };
      case "completato":
        return { bg: "bg-blue-100 dark:bg-blue-900/40", text: "text-blue-700 dark:text-blue-300", icon: FileCheck };
      case "in_attesa":
        return { bg: "bg-amber-100 dark:bg-amber-900/40", text: "text-amber-700 dark:text-amber-300", icon: FileClock };
      case "scaduto":
        return { bg: "bg-red-100 dark:bg-red-900/40", text: "text-red-700 dark:text-red-300", icon: FileX };
      default:
        return { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-700 dark:text-slate-300", icon: FileText };
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Contratti ({contratti.length})</h2>
      </div>

      <div className="grid gap-4">
        {contratti.map((c: any) => {
          const statoStyle = getStatoStyle(c.stato);
          const StatoIcon = statoStyle.icon;
          const residuo = c.valore - c.incassato;
          const percentualeIncassato = Math.round((c.incassato / c.valore) * 100);

          return (
            <Card key={c.id} className="border border-slate-200 dark:border-slate-800 overflow-hidden">
              <CardContent className="p-0">
                {/* Header contratto - Cliccabile per toggle */}
                <button
                  type="button"
                  onClick={() => toggleContract(c.id)}
                  className="w-full px-6 pt-5 pb-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors text-left"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-base">{c.percorso}</h3>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${statoStyle.bg} ${statoStyle.text}`}>
                        <StatoIcon className="h-3 w-3" />
                        {c.stato.charAt(0).toUpperCase() + c.stato.slice(1).replace("_", " ")}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-xs text-muted-foreground">ID: {c.id}</p>
                      <span className="text-xs text-muted-foreground">•</span>
                      <p className="text-sm font-semibold">€ {c.valore.toLocaleString("it-IT")}</p>
                      {c.commerciale && (
                        <>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400">
                            <User className="h-3 w-3" />
                            {c.commerciale}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${isExpanded(c.id) ? "rotate-180" : ""}`} />
                </button>

                {/* Contenuto espandibile */}
                {isExpanded(c.id) && (
                  <>
                    {/* Descrizione e azioni */}
                    <div className="px-6 pb-4 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-sm text-muted-foreground mb-3">{c.descrizione}</p>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingContract(viewingContract === c.id ? null : c.id)}
                          className="text-xs"
                        >
                          <Eye className="h-3.5 w-3.5 mr-1" />
                          Visualizza
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(c.pdfUrl, "_blank")}
                          className="text-xs"
                        >
                          <Download className="h-3.5 w-3.5 mr-1" />
                          PDF
                        </Button>
                      </div>
                    </div>

                    {/* Dettagli economici */}
                    <div className="px-6 py-4 bg-slate-50/50 dark:bg-slate-900/30">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Valore totale</div>
                          <div className="font-semibold">€ {c.valore.toLocaleString("it-IT")}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Incassato</div>
                          <div className="font-semibold text-emerald-600 dark:text-emerald-400">€ {c.incassato.toLocaleString("it-IT")}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Residuo</div>
                          <div className={`font-semibold ${residuo > 0 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                            € {residuo.toLocaleString("it-IT")}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Rate rimanenti</div>
                          <div className="font-semibold">{c.rateRimanenti}</div>
                        </div>
                      </div>

                      {/* Barra progresso */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Progresso incasso</span>
                          <span className="font-medium">{percentualeIncassato}%</span>
                        </div>
                        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                            style={{ width: `${percentualeIncassato}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Date */}
                    <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Firma: {c.dataFirma}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Inizio: {c.dataInizio}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Scadenza: {c.dataScadenza}
                      </span>
                    </div>

                    {/* Anteprima contratto (espandibile) */}
                    {viewingContract === c.id && (
                      <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-6 min-h-[300px] flex items-center justify-center">
                          <div className="text-center text-muted-foreground">
                            <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                            <p className="text-sm font-medium">Anteprima contratto</p>
                            <p className="text-xs mt-1">Il documento PDF verrà visualizzato qui</p>
                            <p className="text-xs mt-2 font-mono bg-slate-200 dark:bg-slate-800 px-2 py-1 rounded">{c.pdfUrl}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {contratti.length === 0 && (
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardContent className="p-8 text-center text-muted-foreground">
            <FileText className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p>Nessun contratto sottoscritto.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function OrdiniView({ ordini }: any) {
  return (
    <Card>
      <CardContent className="px-6 pt-8 pb-6 space-y-4">
        <h2 className="text-lg font-semibold">Ordini</h2>
        {ordini.map((o: any) => (
          <div key={o.id} className="border-b pb-4 last:border-0">
            <div className="font-medium">{o.prodotto}</div>
            <div className="text-xs text-muted-foreground">
              Ordine: {o.id} — Importo: € {o.importo.toLocaleString("it-IT")}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function ActivityView({ items }: any) {
  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <h2 className="text-lg font-semibold">Timeline attività</h2>
        {items.map((a: any, idx: number) => (
          <div key={idx} className="flex gap-3">
            <Clock className="h-4 w-4 text-muted-foreground mt-1" />
            <div>
              <div className="font-medium">{a.label}</div>
              <div className="text-xs text-muted-foreground">{a.date}</div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

const MOCK_SAVED_NOTES = [
  {
    id: "N-001",
    text: "Il cliente ha richiesto informazioni aggiuntive sul modulo fiscale. Inviata documentazione via email.",
    author: "Francesco Settacioli",
    createdAt: "2025-01-28 14:32",
  },
  {
    id: "N-002",
    text: "Chiamata di follow-up completata. Il cliente è interessato all'upgrade del pacchetto Elite.",
    author: "Giulia Bianchi",
    createdAt: "2025-01-25 10:15",
  },
  {
    id: "N-003",
    text: "Verificato pagamento rata di dicembre - tutto regolare.",
    author: "Francesco Settacioli",
    createdAt: "2025-01-20 16:45",
  },
  {
    id: "N-004",
    text: "Il cliente ha segnalato difficoltà nell'accesso alla piattaforma. Risolto problema password.",
    author: "Luca Rossi",
    createdAt: "2025-01-15 09:20",
  },
  {
    id: "N-005",
    text: "Meeting online per revisione KPI Q4. Cliente soddisfatto dei risultati.",
    author: "Valentina Verdi",
    createdAt: "2025-01-10 11:00",
  },
  {
    id: "N-006",
    text: "Inviata proposta di rinnovo contratto annuale con sconto fedeltà 10%.",
    author: "Francesco Settacioli",
    createdAt: "2025-01-05 15:30",
  },
];

function NoteView({ note, setNote, tasks, setTasks }: { note: string; setNote: (v: string) => void; tasks: Task[]; setTasks: (v: Task[] | ((prev: Task[]) => Task[])) => void }) {
  const [savedNotes, setSavedNotes] = useState(MOCK_SAVED_NOTES);

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    assigneeId: MOCK_COMMERCIALI[0]?.id || "",
    dueDate: "",
  });

  const handleSaveNote = () => {
    if (!note.trim()) return;
    const newNote = {
      id: `N-${Date.now()}`,
      text: note,
      author: "Francesco Settacioli", // Mock current user
      createdAt: new Date().toLocaleString("it-IT", {
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit"
      }).replace(",", ""),
    };
    setSavedNotes([newNote, ...savedNotes]);
    setNote("");
  };

  const handleAddTask = () => {
    if (!newTask.title.trim()) return;
    const task: Task = {
      id: `TASK-${Date.now()}`,
      title: newTask.title,
      description: newTask.description,
      assigneeId: newTask.assigneeId,
      dueDate: newTask.dueDate,
      completed: false,
      createdAt: new Date().toISOString().split("T")[0],
    };
    setTasks((prev: Task[]) => [...prev, task]);
    setNewTask({ title: "", description: "", assigneeId: MOCK_COMMERCIALI[0]?.id || "", dueDate: "" });
  };

  const toggleTask = (taskId: string) => {
    setTasks((prev: Task[]) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const getAssigneeName = (id: string) =>
    MOCK_COMMERCIALI.find((c) => c.id === id)?.name || "Non assegnato";

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* LEFT: Task Creation + Task List */}
      <div className="lg:col-span-2 space-y-4">
        {/* New Task Form */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardContent className="px-5 pt-8 pb-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Plus className="h-4 w-4" />
              Nuovo Task
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Titolo task *"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-background px-3 py-2 text-sm"
              />
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <select
                  value={newTask.assigneeId}
                  onChange={(e) => setNewTask({ ...newTask, assigneeId: e.target.value })}
                  className="flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-background px-3 py-2 text-sm"
                >
                  {MOCK_COMMERCIALI.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <textarea
              placeholder="Descrizione (opzionale)"
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              className="w-full h-20 rounded-md border border-slate-300 dark:border-slate-700 bg-background p-3 text-sm resize-none"
            />
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-background px-3 py-2 text-sm"
                />
              </div>
              <Button onClick={handleAddTask} disabled={!newTask.title.trim()}>
                <Plus className="h-4 w-4 mr-1" /> Aggiungi Task
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Task List */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardContent className="px-5 pt-8 pb-5 space-y-3">
            <h3 className="text-sm font-semibold">Task ({tasks.length})</h3>
            {tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Nessun task creato per questo cliente.
              </p>
            ) : (
              <div className="space-y-2">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-start gap-3 p-3 rounded-lg border transition ${
                      task.completed
                        ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900"
                        : "bg-white border-slate-200 dark:bg-slate-950/40 dark:border-slate-800"
                    }`}
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="mt-0.5 text-muted-foreground hover:text-emerald-600 transition"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className={`font-medium text-sm ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                        {task.title}
                      </div>
                      {task.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">{task.description}</p>
                      )}
                      <div className="flex flex-wrap gap-2 mt-2 text-[11px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                          <User className="h-3 w-3" /> {getAssigneeName(task.assigneeId)}
                        </span>
                        {task.dueDate && (
                          <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                            <Calendar className="h-3 w-3" /> {task.dueDate}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* RIGHT: Notes */}
      <div className="lg:col-span-1">
        <Card className="border border-slate-200 dark:border-slate-800 h-full">
          <CardContent className="px-5 pt-8 pb-5 space-y-4 h-full flex flex-col">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Note interne
            </h3>

            {/* New note input */}
            <div className="space-y-2">
              <textarea
                className="w-full h-20 rounded-md border border-slate-300 dark:border-slate-700 bg-background p-3 text-sm resize-none"
                placeholder="Scrivi una nuova nota…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <Button className="w-full" onClick={handleSaveNote} disabled={!note.trim()}>
                Salva nota
              </Button>
            </div>

            {/* Saved notes list - scrollable */}
            <div className="flex-1 min-h-0">
              <div className="text-xs text-muted-foreground mb-2">
                Storico note ({savedNotes.length})
              </div>
              <div className="h-[300px] overflow-y-auto space-y-3 pr-1">
                {savedNotes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800"
                  >
                    <p className="text-sm text-foreground">{n.text}</p>
                    <div className="flex items-center justify-between mt-2 text-[11px] text-muted-foreground">
                      <span className="font-medium">{n.author}</span>
                      <span>{n.createdAt}</span>
                    </div>
                  </div>
                ))}
                {savedNotes.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-6">
                    Nessuna nota salvata.
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
