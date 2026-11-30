import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, RotateCcw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NMark } from "./brand";
import { useContentMap } from "@/lib/cms-content";
import { ASK_EVENT, AskNenodocBody } from "./ask-nenodoc";

type Language = "EN" | "FR";
type LocalizedCopy = { q: string; a: string; sources: [string, string][] };
export type PanelScript = {
  id: string;
  label: Record<Language, string>;
  copy: Record<Language, LocalizedCopy>;
  statusNote?: Record<Language, string> | undefined;
};

const script = (
  id: string,
  enLabel: string,
  frLabel: string,
  en: LocalizedCopy,
  fr: LocalizedCopy,
  statusNote?: Record<Language, string>,
): PanelScript => ({
  id,
  label: { EN: enLabel, FR: frLabel },
  copy: { EN: en, FR: fr },
  statusNote,
});

export const panelScripts: Record<string, PanelScript> = {
  meeting: script(
    "meeting",
    "Before a meeting",
    "Avant une réunion",
    {
      q: "What did we last say on this file, and what is still pending before the meeting?",
      a: "Last written position is in the outgoing note of 14 March, points 2 and 4. Two items remain open: a draft reply assigned last Friday and still unsent; an addendum to the 2024 agreement that was never signed. No later instruction is on file.",
      sources: [
        [
          "Note · 14 Mar · p.2",
          "Outgoing note of 14 March, points 2 and 4: the last written position on the file.",
        ],
        ["Mail · draft reply · pending", "Draft reply assigned last Friday; still unsent."],
        [
          "Agreement · addendum · unsigned",
          "Addendum to the 2024 agreement; signature field blank. No later instruction on file.",
        ],
      ],
    },
    {
      q: "Quelle était notre dernière position sur ce dossier, et que reste-t-il à traiter avant la réunion ?",
      a: "La dernière position écrite figure dans la note sortante du 14 mars, points 2 et 4. Deux éléments restent ouverts : un projet de réponse attribué vendredi dernier et toujours non envoyé ; un avenant à l’accord de 2024 qui n’a jamais été signé. Aucune instruction ultérieure ne figure au dossier.",
      sources: [
        [
          "Note · 14 mars · p.2",
          "Note sortante du 14 mars, points 2 et 4 : dernière position écrite au dossier.",
        ],
        [
          "Courrier · projet de réponse · en attente",
          "Projet de réponse attribué vendredi dernier ; toujours non envoyé.",
        ],
        [
          "Accord · avenant · non signé",
          "Avenant à l’accord de 2024 ; champ de signature vide. Aucune instruction ultérieure au dossier.",
        ],
      ],
    },
  ),
  letter: script(
    "letter",
    "A letter still open",
    "Une lettre encore ouverte",
    {
      q: "Who owns the incoming letter of 12 March, and is the delay past due?",
      a: "Registered the same day. Assigned. Due yesterday. Draft started, not sent.",
      sources: [
        ["Register · 12 Mar", "Incoming letter registered the same day it arrived."],
        ["Assignment · desk", "Assigned to a desk; the owner is on the register."],
        ["Draft · unsent", "Draft started; not sent. The reply is past its due date."],
      ],
    },
    {
      q: "Qui est responsable de la lettre reçue le 12 mars, et le délai est-il dépassé ?",
      a: "Enregistrée le jour même. Attribuée. Échéance hier. Projet commencé, non envoyé.",
      sources: [
        ["Registre · 12 mars", "Lettre reçue enregistrée le jour de son arrivée."],
        ["Attribution · bureau", "Attribuée à un bureau ; le responsable figure au registre."],
        ["Projet · non envoyé", "Projet commencé, non envoyé. Le délai de réponse est dépassé."],
      ],
    },
  ),
  filing: script(
    "filing",
    "Before filing",
    "Avant le dépôt",
    {
      q: "What is required for this activity, how many bodies are involved, and what should be complete before I submit?",
      a: "Checklist from the published rules. Four steps. Three bodies to notify or apply to. Two approvals. Three items usually missing if you file today: proof of premises, sector form, fee receipt. Each line cites the article. Confirm with the competent authority. Not a permit.",
      sources: [
        [
          "Registration rules · art. x",
          "Steps and required approvals, with the article behind each line.",
        ],
        [
          "Sector circular · s.3",
          "Proof of premises and the sector form are required before submission.",
        ],
        ["Fee schedule", "Fee receipt must accompany the file."],
      ],
    },
    {
      q: "Que faut-il pour cette activité, combien d’organismes interviennent et que faut-il compléter avant le dépôt ?",
      a: "Liste fondée sur les règles publiées. Quatre étapes. Trois organismes à informer ou solliciter. Deux approbations. Trois pièces généralement manquantes : preuve des locaux, formulaire sectoriel, reçu des frais. Chaque ligne cite l’article. À confirmer auprès de l’autorité compétente. Ceci n’est pas un permis.",
      sources: [
        [
          "Règles d’enregistrement · art. x",
          "Étapes et approbations requises, avec l’article cité pour chaque ligne.",
        ],
        [
          "Circulaire sectorielle · s.3",
          "La preuve des locaux et le formulaire sectoriel sont requis avant le dépôt.",
        ],
        ["Barème des frais", "Le reçu des frais doit accompagner le dossier."],
      ],
    },
  ),
  desk: script(
    "desk",
    "On the desk",
    "Sur le bureau",
    {
      q: "Pre-analyse this file. What is missing, which rule says so, and what do you recommend?",
      a: "Summary for the reviewer: activity declared, two of five required papers present. Flags: proof of premises missing (sector circular s.3); fee receipt missing (fee schedule); sector form unsigned. Recommendation proposed: return the file with those three reasons. Officer still decides.",
      sources: [
        ["File index", "Activity declared; two of five required papers present."],
        [
          "Sector circular · s.3",
          "Proof of premises missing — the circular requires it before submission.",
        ],
        ["Fee schedule", "Fee receipt missing from the submitted file."],
        ["Form checklist", "Sector form present but unsigned."],
      ],
    },
    {
      q: "Pré-analysez ce dossier. Que manque-t-il, quelle règle l’exige et que recommandez-vous ?",
      a: "Résumé pour examen : activité déclarée, deux pièces requises sur cinq présentes. Alertes : preuve des locaux absente (circulaire sectorielle s.3) ; reçu des frais absent (barème) ; formulaire sectoriel non signé. Recommandation proposée : retourner le dossier avec ces trois motifs. La décision revient à l’agent.",
      sources: [
        ["Index du dossier", "Activité déclarée ; deux pièces requises sur cinq présentes."],
        [
          "Circulaire sectorielle · s.3",
          "Preuve des locaux absente — la circulaire l’exige avant le dépôt.",
        ],
        ["Barème des frais", "Reçu des frais absent du dossier soumis."],
        ["Liste du formulaire", "Formulaire sectoriel présent mais non signé."],
      ],
    },
    { EN: "Proposed — waiting for the officer.", FR: "Proposé — en attente de l’agent." },
  ),
  agreements: script(
    "agreements",
    "Agreements due to lapse",
    "Accords arrivant à échéance",
    {
      q: "Which agreements lapse in the next six months, and who owns them?",
      a: "Two agreements on file lapse within six months: the framework agreement, whose renewal window opens in May, and the service contract, which expires in August. Each has a named owner on the register. The 2024 addendum remains unsigned and has no owner.",
      sources: [
        ["Register · agreements", "Lapse dates and named owners for both agreements."],
        ["Calendar · renewal", "Framework agreement renewal window opens in May."],
        ["Addendum · 2024 · unsigned", "Addendum unsigned; no owner recorded."],
      ],
    },
    {
      q: "Quels accords arrivent à échéance dans les six prochains mois, et qui en est responsable ?",
      a: "Deux accords au dossier arrivent à échéance dans les six mois : l’accord-cadre, dont la période de renouvellement s’ouvre en mai, et le contrat de service, qui expire en août. Chacun a un responsable nommé au registre. L’avenant de 2024 reste non signé et sans responsable.",
      sources: [
        ["Registre · accords", "Dates d’échéance et responsables nommés pour les deux accords."],
        [
          "Calendrier · renouvellement",
          "La période de renouvellement de l’accord-cadre s’ouvre en mai.",
        ],
        ["Avenant · 2024 · non signé", "Avenant non signé ; aucun responsable enregistré."],
      ],
    },
  ),
  rules: script(
    "rules",
    "Which rules changed?",
    "Quelles règles ont changé ?",
    {
      q: "Which rules changed for this activity in the last year?",
      a: "Two changes on file since last year: the sector circular was revised in January and the fee schedule in March. Previous versions are kept on record, so any file prepared under the old rules can be checked line by line.",
      sources: [
        [
          "Sector circular · rev. Jan",
          "Revised circular replaces the previous version; changes marked.",
        ],
        ["Fee schedule · rev. Mar", "Updated fees apply from March."],
        ["Register · rule history", "Both revisions dated and retained with prior versions."],
      ],
    },
    {
      q: "Quelles règles ont changé pour cette activité au cours de l’année écoulée ?",
      a: "Deux changements figurent au dossier : la circulaire sectorielle a été révisée en janvier et le barème des frais en mars. Les versions précédentes sont conservées au dossier afin de vérifier ligne par ligne tout dossier préparé selon les anciennes règles.",
      sources: [
        [
          "Circulaire sectorielle · rév. janv.",
          "La circulaire révisée remplace la version précédente ; changements signalés.",
        ],
        ["Barème des frais · rév. mars", "Les frais actualisés s’appliquent depuis mars."],
        [
          "Registre · historique des règles",
          "Les deux révisions sont datées et conservées avec les versions antérieures.",
        ],
      ],
    },
  ),
  lexicon: script(
    "lexicon",
    "Approved term",
    "Terme approuvé",
    {
      q: "What is the approved term for this idea, and which files already use it?",
      a: "The approved bilingual term is on the institution’s terminology register. The abbreviation, English term and French equivalent are linked to the same controlled entry.",
      sources: [
        [
          "Terminology register · approved",
          "Approved English and French terms are recorded together.",
        ],
        ["Abbreviation index", "The abbreviation resolves to the controlled terminology entry."],
      ],
    },
    {
      q: "Quel est le terme approuvé pour cette idée, et quels dossiers l’utilisent déjà ?",
      a: "Le terme bilingue approuvé figure dans le registre terminologique de l’institution. L’abréviation, le terme anglais et l’équivalent français sont reliés à la même entrée contrôlée.",
      sources: [
        [
          "Registre terminologique · approuvé",
          "Les termes approuvés en anglais et en français sont enregistrés ensemble.",
        ],
        ["Index des abréviations", "L’abréviation renvoie à l’entrée terminologique contrôlée."],
      ],
    },
  ),
  services: script(
    "services",
    "Signed agreement",
    "Accord signé",
    {
      q: "Which open files lack a signed agreement?",
      a: "Three open files have an agreement record but no signed copy attached. Each result includes the file reference, recorded owner and last follow-up date for use in the connected system.",
      sources: [
        ["Agreement register · open files", "Three open files have no signed copy attached."],
        ["File links · ownership", "Each result carries its file reference and recorded owner."],
        ["Follow-up log", "The last follow-up date is available for each open file."],
      ],
    },
    {
      q: "Quels dossiers ouverts n’ont pas d’accord signé en pièce jointe ?",
      a: "Trois dossiers ouverts comportent un enregistrement d’accord, mais aucune copie signée. Chaque résultat comprend la référence du dossier, le responsable enregistré et la date du dernier suivi pour le système connecté.",
      sources: [
        [
          "Registre des accords · dossiers ouverts",
          "Trois dossiers ouverts n’ont pas de copie signée en pièce jointe.",
        ],
        [
          "Liens des dossiers · responsables",
          "Chaque résultat comprend la référence du dossier et le responsable enregistré.",
        ],
        ["Journal de suivi", "La date du dernier suivi est disponible pour chaque dossier ouvert."],
      ],
    },
  ),
  dashboard: script(
    "dashboard",
    "See the register",
    "Voir le registre",
    {
      q: "Which agreements expire in the next six months, by sector, and who owns them?",
      a: "The collection is counted as the institution defines it: active, expiring, expired. Within six months, the expiring set groups into three sectors, each line carrying its recorded owner. The same view can be saved for a department and presented in a meeting without exporting the file.",
      sources: [
        ["Register · expiry dates", "Expiry dates read from the agreement records themselves."],
        ["Metric · by sector", "The sector grouping is a metric defined by the institution."],
        ["Register · owners", "Each line carries the owner recorded on the register."],
      ],
    },
    {
      q: "Quels accords expirent dans les six prochains mois, par secteur, et qui en est responsable ?",
      a: "La collection est mesurée comme l’institution la définit : actifs, à échéance, expirés. Sur six mois, les accords à échéance se répartissent en trois secteurs, chaque ligne portant son responsable enregistré. La vue peut être enregistrée pour un service et présentée en réunion sans exporter le fichier.",
      sources: [
        ["Registre · dates d’échéance", "Dates d’échéance lues dans les accords eux-mêmes."],
        [
          "Indicateur · par secteur",
          "Le regroupement par secteur est un indicateur défini par l’institution.",
        ],
        ["Registre · responsables", "Chaque ligne porte le responsable enregistré."],
      ],
    },
  ),
  reports: script(
    "reports",
    "One report for the head",
    "Un rapport pour la direction",
    {
      q: "Compile the field notes on this matter into one report for the head, and list what is still missing.",
      a: "Submitted sections from three desks converge into one narrative, each paragraph still attached to the note it came from. Two sections are missing: one desk has not filed, and one submission has no dated figure. The compiled report stays proposed until a person approves it.",
      sources: [
        ["Repository · submitted sections", "Sections filed by three desks, each dated."],
        ["Submission · incomplete", "One submission carries no dated figure."],
        ["Repository · not filed", "One desk has not filed its section."],
      ],
    },
    {
      q: "Compilez les notes de terrain sur ce dossier en un seul rapport pour la direction, et indiquez ce qui manque.",
      a: "Les sections soumises par trois bureaux convergent en un seul texte, chaque paragraphe restant rattaché à la note d’origine. Deux éléments manquent : un bureau n’a rien déposé, et une soumission ne comporte aucun chiffre daté. Le rapport compilé reste proposé jusqu’à approbation par une personne.",
      sources: [
        ["Répertoire · sections déposées", "Sections déposées par trois bureaux, chacune datée."],
        ["Soumission · incomplète", "Une soumission ne comporte aucun chiffre daté."],
        ["Répertoire · non déposé", "Un bureau n’a pas déposé sa section."],
      ],
    },
  ),
  extract: script(
    "extract",
    "Extract",
    "Extraire",
    {
      q: "Extract the key facts from this file.",
      a: "The file yields five dated facts, two named actions and one unresolved signature. Each extracted fact remains linked to its source passage.",
      sources: [
        ["File · facts", "Five dated facts extracted from the file."],
        ["Action register", "Two named actions identified."],
        ["Signature page", "One signature remains unresolved."],
      ],
    },
    {
      q: "Extrayez les faits essentiels de ce dossier.",
      a: "Le dossier fournit cinq faits datés, deux actions attribuées et une signature non résolue. Chaque fait extrait reste lié à son passage source.",
      sources: [
        ["Dossier · faits", "Cinq faits datés extraits du dossier."],
        ["Registre des actions", "Deux actions attribuées identifiées."],
        ["Page de signature", "Une signature reste non résolue."],
      ],
    },
  ),
  answer: script(
    "answer",
    "Answer",
    "Répondre",
    {
      q: "Answer this question from the record.",
      a: "The answer is supported by three passages across the current file and its earlier correspondence. No unsupported conclusion has been added.",
      sources: [
        ["Current file · p.4", "The current position appears on page 4."],
        ["Earlier correspondence", "Earlier correspondence supplies the relevant history."],
        ["Record index", "The file and correspondence are linked in the record index."],
      ],
    },
    {
      q: "Répondez à cette question à partir du dossier.",
      a: "La réponse est étayée par trois passages du dossier actuel et de sa correspondance antérieure. Aucune conclusion non étayée n’a été ajoutée.",
      sources: [
        ["Dossier actuel · p.4", "La position actuelle figure à la page 4."],
        [
          "Correspondance antérieure",
          "La correspondance antérieure fournit l’historique pertinent.",
        ],
        ["Index des documents", "Le dossier et la correspondance sont reliés dans l’index."],
      ],
    },
  ),
  synthesize: script(
    "synthesize",
    "Synthesize",
    "Synthétiser",
    {
      q: "Synthesize the record and its open actions.",
      a: "The record shows one settled position, two open actions and a sequence of three relevant decisions. Conflicting wording is flagged rather than resolved automatically.",
      sources: [
        ["Decision record", "Three relevant decisions appear in sequence."],
        ["Action log", "Two actions remain open."],
        ["Current position", "One settled position is on file; conflicting wording is flagged."],
      ],
    },
    {
      q: "Synthétisez le dossier et ses actions ouvertes.",
      a: "Le dossier présente une position établie, deux actions ouvertes et une suite de trois décisions pertinentes. Les formulations contradictoires sont signalées plutôt que résolues automatiquement.",
      sources: [
        ["Registre des décisions", "Trois décisions pertinentes apparaissent dans l’ordre."],
        ["Journal des actions", "Deux actions restent ouvertes."],
        [
          "Position actuelle",
          "Une position établie figure au dossier ; la contradiction est signalée.",
        ],
      ],
    },
  ),
  prepare: script(
    "prepare",
    "Prepare",
    "Préparer",
    {
      q: "Prepare a brief with sources for this file.",
      a: "A concise brief is prepared with the current position, open actions, decision history and cited passages. It remains proposed until a person approves it.",
      sources: [
        ["Current position", "The brief opens with the current recorded position."],
        ["Open actions", "Outstanding work is listed with ownership."],
        ["Decision history", "Relevant decisions are ordered and cited."],
      ],
    },
    {
      q: "Préparez une note avec les sources pour ce dossier.",
      a: "Une note concise est préparée avec la position actuelle, les actions ouvertes, l’historique des décisions et les passages cités. Elle reste proposée jusqu’à l’approbation d’une personne.",
      sources: [
        ["Position actuelle", "La note commence par la position actuellement enregistrée."],
        ["Actions ouvertes", "Les travaux en attente sont listés avec leur responsable."],
        ["Historique des décisions", "Les décisions pertinentes sont ordonnées et citées."],
      ],
    },
  ),
};

const homeIds = ["meeting", "letter", "filing", "desk"];

type Extra = {
  kind: "steps" | "rows" | "checklist" | "flags" | "term";
  items: Record<Language, string[]>;
  missing?: number[];
};
const extras: Record<string, Extra> = {
  letter: {
    kind: "steps",
    items: {
      EN: ["Registered", "Assigned", "Draft unsent"],
      FR: ["Enregistrée", "Attribuée", "Projet non envoyé"],
    },
  },
  agreements: {
    kind: "rows",
    items: {
      EN: [
        "Framework agreement · renewal opens May · owner on register",
        "Service contract · expires August · owner on register",
        "Addendum 2024 · unsigned · no owner",
      ],
      FR: [
        "Accord-cadre · renouvellement en mai · responsable au registre",
        "Contrat de service · expire en août · responsable au registre",
        "Avenant 2024 · non signé · sans responsable",
      ],
    },
  },
  filing: {
    kind: "checklist",
    missing: [1, 2, 3],
    items: {
      EN: [
        "Registration steps confirmed · art. x",
        "Proof of premises",
        "Sector form",
        "Fee receipt",
      ],
      FR: [
        "Étapes d’enregistrement confirmées · art. x",
        "Preuve des locaux",
        "Formulaire sectoriel",
        "Reçu des frais",
      ],
    },
  },
  desk: {
    kind: "flags",
    items: {
      EN: [
        "Proof of premises missing · sector circular s.3",
        "Fee receipt missing · fee schedule",
        "Sector form unsigned · form checklist",
      ],
      FR: [
        "Preuve des locaux absente · circulaire s.3",
        "Reçu des frais absent · barème",
        "Formulaire sectoriel non signé · liste du formulaire",
      ],
    },
  },
  lexicon: {
    kind: "term",
    items: {
      EN: ["Approved term · bilingual entry on the terminology register"],
      FR: ["Terme approuvé · entrée bilingue au registre terminologique"],
    },
  },
};

const normalize = (value: string) =>
  value
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const findMatch = (value: string, list: PanelScript[], language: Language) => {
  const query = normalize(value);
  if (!query) return undefined;
  const stopWords = new Set(
    "the this that what which who how and are was for from file files with does les des une est dans pour quel quelle quels sur dossier".split(
      " ",
    ),
  );
  const words = (text: string) =>
    normalize(text)
      .split(" ")
      .filter((word) => word.length > 2 && !stopWords.has(word));
  const queryWords = words(query);
  const ranked = list
    .map((item, index) => {
      const label = normalize(item.label[language]);
      const question = normalize(item.copy[language].q);
      const knownWords = new Set(words(`${label} ${question}`));
      const hits = queryWords.filter((word) => knownWords.has(word)).length;
      const exact = query === question || query === label;
      const score = exact ? 2 : queryWords.length ? hits / queryWords.length : 0;
      return { index, score, hits, exact };
    })
    .sort((a, b) => b.score - a.score || b.hits - a.hits);
  const best = ranked[0];
  return best && (best.exact || (best.hits >= 2 && best.score >= 0.6)) ? best.index : undefined;
};

const splitAnswer = (text: string): [string, string] => {
  const match = /^(.*?[.!?])\s+(.*)$/s.exec(text);
  return match && match[2] ? [match[1] ?? text, match[2]] : [text, ""];
};

export function ProductPanel({
  compact = false,
  initial = 0,
  ids = homeIds,
  footer = "Sample on typical files.",
  footerCta = true,
}: {
  compact?: boolean;
  initial?: number;
  ids?: string[];
  footer?: string | undefined;
  footerCta?: boolean;
}) {
  const { map: content } = useContentMap();
  const list = ids
    .map((id) => {
      const base = panelScripts[id];
      if (!base) return undefined;
      const q = content[`scripts.${id}.question`];
      const a = content[`scripts.${id}.answer`];
      if (!q && !a) return base;
      return {
        ...base,
        copy: {
          EN: { ...base.copy.EN, q: q?.en || base.copy.EN.q, a: a?.en || base.copy.EN.a },
          FR: {
            ...base.copy.FR,
            q: q?.fr || q?.en || base.copy.FR.q,
            a: a?.fr || a?.en || base.copy.FR.a,
          },
        },
      } as PanelScript;
    })
    .filter((item): item is PanelScript => Boolean(item));
  const [active, setActive] = useState(initial);
  const [language, setLanguage] = useState<Language>("EN");
  const [approved, setApproved] = useState(false);
  const [source, setSource] = useState<number | null>(null);
  const [query, setQuery] = useState<string | null>(null);
  const [phase, setPhase] = useState(4);
  const [sendPulse, setSendPulse] = useState(false);
  const [demoMessage, setDemoMessage] = useState(false);
  const [mode, setMode] = useState<"sample" | "ask">("sample");
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => {
    const onAsk = (event: Event) => {
      setMode("ask");
      setPending((event as CustomEvent<string>).detail);
    };
    window.addEventListener(ASK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, []);
  const answerRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => () => clearTimers(), []);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSource(null);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  const record = list[active] ?? list[0];
  const play = (speed = 1) => {
    clearTimers();
    setSource(null);
    setDemoMessage(false);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase(4);
      return;
    }
    setPhase(0);
    const at = (ms: number, next: number) =>
      timers.current.push(setTimeout(() => setPhase(next), ms * speed));
    at(250, 1);
    at(550, 2);
    at(610, 3);
    at(1150, 4);
  };
  const changeLanguage = (next: Language) => {
    clearTimers();
    setLanguage(next);
    setQuery(null);
    setDemoMessage(false);
    setPhase(4);
  };
  const replay = () => {
    setActive(initial);
    setQuery(null);
    setApproved((list[initial] ?? list[0])?.id === "lexicon");
    play(1);
  };
  if (!record) return null;
  const copy = record.copy[language];
  const extra = extras[record.id];
  const [blockOne, blockTwo] = splitAnswer(copy.a);
  const choose = (index: number) => {
    setActive(index);
    setQuery(null);
    setApproved(list[index]?.id === "lexicon");
    play(1.3);
    answerRef.current?.scrollIntoView({ behavior: "instant", block: "nearest" });
  };
  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const match = findMatch(query ?? copy.q, list, language);
    setSendPulse(true);
    timers.current.push(setTimeout(() => setSendPulse(false), 300));
    if (match === undefined) {
      clearTimers();
      setSource(null);
      setPhase(4);
      setDemoMessage(true);
      return;
    }
    setActive(match);
    setQuery(list[match]?.copy[language].q ?? "");
    setApproved(list[match]?.id === "lexicon");
    play(1);
  };

  const extraRows = extra ? extra.items[language] : [];
  const renderExtra = () => {
    if (!extra || phase < 2) return null;
    if (extra.kind === "steps")
      return (
        <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase text-primary">
          {extraRows.map((step, index) => (
            <span
              key={step}
              className="animate-in fade-in-0 slide-in-from-bottom-1 duration-200 inline-flex items-center gap-2"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              {index > 0 && <span className="text-border">→</span>}
              <span className="rounded-full border border-primary/20 px-2 py-1">{step}</span>
            </span>
          ))}
        </div>
      );
    return (
      <ul className="mt-4 space-y-1.5 font-mono text-[11px] leading-relaxed text-foreground/80">
        {extraRows.map((row, index) => (
          <li
            key={row}
            className="animate-in fade-in-0 slide-in-from-bottom-1 duration-200 flex gap-2"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <span
              className={
                extra.kind === "flags" ||
                (extra.kind === "checklist" && extra.missing?.includes(index))
                  ? "text-secondary"
                  : "text-primary"
              }
            >
              {extra.kind === "checklist" && !extra.missing?.includes(index)
                ? "✓"
                : extra.kind === "term"
                  ? "·"
                  : "—"}
            </span>
            <span>{row}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div
      id="live-answer"
      className="overflow-hidden rounded-lg border border-primary/20 bg-card shadow-panel"
    >
      <div className="flex items-center justify-between border-b border-primary/10 px-5 py-4">
        <div className="flex items-center gap-2">
          <NMark />
          <span className="text-sm font-bold">Record answer</span>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1 font-mono text-[11px]">
          <div
            role="tablist"
            aria-label="Card mode"
            className="mr-1 flex items-center rounded-full border border-primary/15 p-0.5"
          >
            {(["sample", "ask"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={`min-h-9 rounded-full px-3 text-[11px] font-bold transition-colors focus-visible:ring-2 focus-visible:ring-ring ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground lg:hover:text-primary"}`}
              >
                {m === "sample" ? "Sample" : "Ask Nenodoc"}
              </button>
            ))}
          </div>
          {mode === "sample" && (
            <>
              <Button
                variant="ghost"
                type="button"
                size="icon"
                onClick={replay}
                aria-label="Replay demonstration"
                title="Replay demonstration"
                className="min-h-11 min-w-11 text-muted-foreground lg:hover:text-primary"
              >
                <RotateCcw />
              </Button>
              <div className="flex items-center" aria-label="Answer language">
                <Button
                  variant="ghost"
                  type="button"
                  onClick={() => changeLanguage("EN")}
                  className={`min-h-11 min-w-11 ${language === "EN" ? "text-primary" : "text-muted-foreground"}`}
                >
                  EN
                </Button>
                <span className="text-border">|</span>
                <Button
                  variant="ghost"
                  type="button"
                  onClick={() => changeLanguage("FR")}
                  className={`min-h-11 min-w-11 ${language === "FR" ? "text-primary" : "text-muted-foreground"}`}
                >
                  FR
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
      <div className={`${compact ? "p-5" : "p-5 md:p-7"} pb-9 md:pb-10`}>
        {mode === "ask" ? (
          <>
            <AskNenodocBody
              compact={compact}
              pending={pending}
              onPendingDone={() => setPending(null)}
            />
            <div className="mt-5 border-t border-primary/10 pt-4">
              <p className="font-mono text-[10px] uppercase text-muted-foreground">
                Public explanation. Not an official file.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {list.map((item, index) => (
                <Button
                  variant="ghost"
                  type="button"
                  key={item.id}
                  onClick={() => choose(index)}
                  className={`min-h-11 shrink-0 rounded-full border px-3 text-xs font-bold transition-colors ${active === index ? "border-primary bg-primary text-primary-foreground" : "border-primary/15 bg-background text-muted-foreground lg:hover:border-primary/40"}`}
                >
                  {item.label[language]}
                </Button>
              ))}
            </div>
            <form
              onSubmit={submit}
              className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-primary/15 bg-background p-3"
            >
              <input
                value={query ?? copy.q}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={copy.q}
                aria-label="Ask about the sample file"
                className={`min-h-11 min-w-0 bg-transparent text-sm text-foreground outline-none transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-ring placeholder:text-foreground/80 ${phase < 2 ? "opacity-60" : "opacity-100"}`}
              />
              <Button
                type="submit"
                size="icon"
                className="shrink-0 bg-primary text-primary-foreground lg:hover:bg-primary/90"
                aria-label="Ask"
              >
                {sendPulse ? <NMark className="size-4" /> : <Send />}
              </Button>
            </form>
            <div ref={answerRef} className="mt-6 min-h-32" aria-live="polite">
              {demoMessage ? (
                <p className="font-serif text-xl leading-relaxed text-foreground">
                  This public demo only runs sample files. Use a pill, or{" "}
                  <Link
                    to="/demo"
                    className="text-primary underline decoration-secondary underline-offset-4"
                  >
                    see it on your records.
                  </Link>
                </p>
              ) : (
                <>
                  {phase < 1 ? (
                    <p className="font-serif text-xl text-primary">Opening the file.</p>
                  ) : (
                    <>
                      <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-wrap">
                        {copy.sources.map(([name], index) => (
                          <Button
                            variant="ghost"
                            type="button"
                            key={name}
                            onClick={() => setSource(source === index ? null : index)}
                            aria-expanded={source === index}
                            className="animate-in fade-in-0 slide-in-from-bottom-1 duration-200 inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-primary/15 bg-background px-3 font-mono text-[10px] text-primary lg:hover:border-primary/40"
                            style={{ animationDelay: `${index * 50}ms` }}
                          >
                            <NMark className="size-4" />
                            {phase < 2 ? (
                              <span className="inline-block h-2 w-16 rounded bg-primary/15" />
                            ) : (
                              name
                            )}
                            <ChevronDown
                              className={`size-3 transition-transform ${source === index ? "rotate-180" : ""}`}
                            />
                          </Button>
                        ))}
                      </div>
                      {source !== null && (
                        <div className="mt-3 border-l-2 border-secondary bg-secondary/5 p-4 font-mono text-xs leading-relaxed text-foreground/75">
                          <p className="line-clamp-2">{copy.sources[source]?.[1]}</p>
                          <p className="mt-2 text-[10px] uppercase text-muted-foreground">
                            {copy.sources[source]?.[0]} · Sample pattern
                          </p>
                        </div>
                      )}
                      {renderExtra()}
                      {phase >= 2 && (
                        <p
                          className={`mt-4 animate-in fade-in-0 duration-200 font-serif leading-relaxed text-foreground ${compact ? "text-base md:text-lg" : "text-lg md:text-2xl"}`}
                        >
                          {blockOne}
                        </p>
                      )}
                      {phase >= 3 && blockTwo && (
                        <p
                          className={`mt-2 animate-in fade-in-0 duration-200 font-serif leading-relaxed text-foreground ${compact ? "text-base md:text-lg" : "text-lg md:text-2xl"}`}
                        >
                          {blockTwo}
                        </p>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
            {!demoMessage && phase >= 4 && (
              <div className="mt-7 grid animate-in fade-in-0 duration-200 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-primary/10 pt-5">
                <div className="min-w-0">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition-colors duration-200 ${approved ? "bg-primary text-primary-foreground" : "bg-secondary/10 text-secondary"}`}
                  >
                    {approved && <NMark className="size-4" />}
                    {approved
                      ? language === "EN"
                        ? "Approved"
                        : "Approuvé"
                      : language === "EN"
                        ? "Proposed"
                        : "Proposé"}
                  </span>
                  <p className="mt-2 font-mono text-[10px] text-muted-foreground">
                    {record.statusNote && !approved
                      ? record.statusNote[language]
                      : language === "EN"
                        ? "A person still decides."
                        : "Une personne décide."}
                  </p>
                </div>
                <Button
                  variant={approved ? "outline" : "default"}
                  className={
                    approved
                      ? "shrink-0"
                      : "shrink-0 bg-primary text-primary-foreground lg:hover:bg-primary/90"
                  }
                  onClick={() => setApproved(!approved)}
                >
                  {approved
                    ? language === "EN"
                      ? "Approved"
                      : "Approuvé"
                    : language === "EN"
                      ? "Approve answer"
                      : "Approuver"}
                </Button>
              </div>
            )}
            <div className="mt-5 border-t border-primary/10 pt-4">
              <p className="font-mono text-[10px] uppercase text-muted-foreground">
                {footer}
                {footerCta && (
                  <>
                    {" "}
                    ·{" "}
                    <Link to="/demo" className="inline-flex min-h-11 items-center text-primary">
                      See it on your records
                    </Link>
                  </>
                )}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
