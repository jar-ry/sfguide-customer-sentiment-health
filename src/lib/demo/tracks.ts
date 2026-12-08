// ─── Demo talk tracks: one story per persona ─────────────────────────────────
//
// What /demo shows and what the presenter guide (components/demo/DemoGuide.tsx)
// walks through in demo mode. Each track opens with "Imagine you wake up
// tomorrow and ...", then follows the route a presenter takes that persona
// through the app: what is on screen, what to say, what to click next.
//
// The figures in `proof` are what the seeded data shows (checked on the pages);
// agent answers are live, so a run may word a finding differently. Keep a step's
// route a real page: the guide matches the current path against it.

export type DemoPersona =
  | "nps"
  ;

export type DemoStep = {
  title: string;
  /** Where the step happens. May carry a query (?q= auto-asks an agent). */
  route: string;
  /** What is on screen to point at. */
  show: string;
  /** The line to say. */
  say: string;
  /** What to click to move the story on. */
  click?: string;
  /** Figures worth quoting on this step. */
  proof?: string[];
};

export type DemoTrack = {
  id: DemoPersona;
  role: string;
  minutes: number;
  /** "Imagine you wake up tomorrow and ..." */
  hook: string;
  /** Why it matters before lunch. */
  stakes: string;
  today: string[];
  withIt: string[];
  steps: DemoStep[];
  close: string;
  /** The Snowflake capabilities the track shows. */
  snowflake: string[];
  /** Set-up and clean-up so the story lands the same way every time. */
  prep: string[];
};

const q = (s: string) => encodeURIComponent(s);

export const DEMO_TRACKS: DemoTrack[] = [
  {
    id: "nps",
    role: "NPS Analyst",
    minutes: 8,
    hook:
      "Imagine you wake up tomorrow and NSW's NPS has fallen 25 points in three weeks, from +15.6 to -9.6, and the CEO wants to know why by lunch.",
    stakes:
      "Guess wrong and you'll retrain store staff for a problem that is actually an empty shelf and a campaign shouting about it.",
    today: [
      "Survey exports, a word cloud and a guess",
      "No link from a complaint to stock, campaigns or deliveries",
      "Find out about the next break when it has already happened",
    ],
    withIt: [
      "Every verbatim read by AI for sentiment and theme",
      "An investigator that splits the fall exactly and tests stock, campaigns, delivery, price and app",
      "A risk radar that predicts the next store to break",
    ],
    steps: [
      {
        title: "The pulse",
        route: "/sentiment",
        show: "Pulse: national NPS for the focus week, out-of-stock complaints against their baseline, the AI sentiment index, and the sentiment-break banner for NSW.",
        say: "Every survey comment, review, care email, social post and campaign reply is read by AI for sentiment and theme. NPS is always rebuilt from promoter and detractor counts, never averaged. And it has already spotted the break: NSW, with out-of-stock complaints up more than twenty-fold.",
        click: "Click Open the state map.",
        proof: ["NSW NPS -12.2 in the week of 27 Apr, -18.6 pts on the four weeks before", "Out-of-stock complaints 24.2x their weekly baseline"],
      },
      {
        title: "Find it",
        route: "/sentiment/map",
        show: "The state map for the week of 27 April: NSW is lowest and falling, and its top theme is out of stock. States with fewer than 20 surveys are greyed out.",
        say: "It's not national, it's NSW, and NSW customers are telling us the shelves are empty.",
        click: "Click NSW, then Investigate NSW.",
        proof: ["NSW NPS -12.2 in the week of 27 Apr, -18.6 vs the four weeks before", "342 out-of-stock mentions"],
      },
      {
        title: "Explain it",
        route: `/sentiment/investigate?q=${q("Why did NSW NPS fall in late April?")}`,
        show: "The NPS Investigator: the exact split of the fall by category, the stock test, the campaign test, supplier DIFOT, and the root cause at High confidence.",
        say: "Nappies & Wipes is almost 80% of the fall. Rascal + Friends is short in 12 of 15 stores, and it's DC-wide, not one store. And camp-001 has been pointing loyalty members straight at those stores.",
        click: "Scroll to the actions: the stock fix and pausing camp-001 for the short stores.",
        proof: ["NSW NPS 15.6 to -9.6 (-25.2 pts)", "Nappies & Wipes 77.8% of the fall", "Rascal + Friends short in 12 of 15 stores", "263 of 267 out-of-stock replies from short stores"],
      },
      {
        title: "One store, 360",
        route: "/sentiment/store",
        show: "Store 360: pick an NSW store to see its NPS, themes, supply status and verbatims side by side.",
        say: "Every store gets the same view: is it this store, or something its whole state shares?",
      },
      {
        title: "Predict the next one",
        route: "/sentiment/risk",
        show: "Risk radar: a Snowflake ML classification model scores every store for the six weeks after the voice clock. It shows the stores at HIGH or CRITICAL risk, the share of each state's stores at risk by week, the drivers, and the holdout AUC.",
        say: "Most of the flagged stores are short of a brand, so a recovery plan can stop the break before it happens. SA lights up next: Uppababy is short there, and customers haven't complained yet.",
        click: "Re-score with live supply: the scores follow today's stock position.",
        proof: ["16 stores at HIGH or CRITICAL, 14 of them short of a brand", "SA 50% of stores at risk in the week of 25 May", "Holdout AUC 0.79"],
      },
    ],
    close:
      "By lunch the CEO hears it's a supply problem made louder by a campaign, not a service problem, with the fix to ask for and the next stores at risk named.",
    snowflake: [
      "AI_SENTIMENT and AI_CLASSIFY",
      "Cortex Search over customer voice",
      "Cortex Agent with exact decomposition tools",
      "Snowflake ML classification",
      "Semantic view",
    ],
    prep: [
      "The NSW story needs Rascal + Friends to be short. If it has cleared, press Reset demo on /replenishment/recovery.",
      "Second story if there's time: \"What has driven the national NPS decline since February?\" (Gold & Platinum members, on price).",
    ],
  },
];

export const trackById = (id: string | null | undefined): DemoTrack | undefined =>
  DEMO_TRACKS.find((t) => t.id === id);

/** The path a step's route points at, decoded, without its query. */
export function stepPath(route: string): string {
  const p = route.split("?")[0].split("#")[0];
  try { return decodeURIComponent(p); } catch { return p; }
}

/** The step of `track` a page is on. Two steps can share a page (/agent asks
 *  the decline, then the spike), so a page's ?q= picks the step that asks that
 *  question; otherwise the current step if it is on this page; otherwise the
 *  first step on it. -1 when the page is not in the track. The brand page's
 *  Investigate links carry ?q=, so a presenter who clicks them lands on the
 *  right step without touching Next. */
export function stepForPath(track: DemoTrack, pathname: string, current = -1, search = ""): number {
  let path = pathname;
  try { path = decodeURIComponent(pathname); } catch { /* keep raw */ }
  path = path.replace(/\/+$/, "") || "/";
  const onPage = track.steps.map((_, i) => i).filter((i) => stepPath(track.steps[i].route) === path);
  if (!onPage.length) return -1;
  const q = new URLSearchParams(search).get("q");
  if (q !== null) {
    const asked = onPage.find((i) => new URLSearchParams(track.steps[i].route.split("?")[1] ?? "").get("q") === q);
    if (asked !== undefined) return asked;
  }
  return current >= 0 && onPage.includes(current) ? current : onPage[0];
}

/** A step's route with the persona tag, so a shared page (/agent) keeps the
 *  track's sidebar across the full-page reload. */
export function stepHref(track: DemoTrack, step: DemoStep): string {
  if (!/^\/(agent|assessment|settings|demo)(\/|\?|$)/.test(step.route)) return step.route;
  return step.route + (step.route.includes("?") ? "&" : "?") + `persona=${track.id}`;
}
