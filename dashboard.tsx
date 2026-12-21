"use client";
import { useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  Clapperboard,
  FolderOpen,
  Users,
  Palette,
  Globe2,
  Layers3,
  TrendingUp,
  ChartNoAxesColumn,
  Settings2,
  GraduationCap,
  ArrowRight,
  ArrowUpRight,
  Search,
  PanelLeft,
  Plus,
  Zap,
  Heart,
  ChevronRight,
  CircleHelp,
  X,
  CloudCheck,
  Play,
  Menu,
  Video,
  FlaskConical,
  BookOpen,
  Download,
  UserRound,
  Copy,
  Archive,
  Check,
  Film,
  Lightbulb,
  PenTool,
  ChevronDown,
} from "lucide-react";
import {
  Project,
  Settings,
  Actor,
  Plot,
  art,
  defaults,
  featured,
  styles,
  worlds,
  pad,
} from "./catalog";
import { download } from "./production";
import { Configure, Tools } from "./tools";
import Studio from "./studio";
const groups = [
  [
    "",
    [
      ["Tableau de bord", LayoutDashboard],
      ["Mes projets", FolderOpen],
      ["Studio de production", Clapperboard],
    ],
  ],
  [
    "Bibliothèque",
    [
      ["Personnages", Users],
      ["Styles graphiques", Palette],
      ["Univers narratifs", Globe2],
      ["Mes séries", Layers3],
    ],
  ],
  [
    "Optimisation",
    [
      ["Tendances", TrendingUp],
      ["Analytics", ChartNoAxesColumn],
      ["Tests A/B", FlaskConical],
    ],
  ],
] as const;
const options = [
  "Générer 10 scénarios",
  "Développer mon idée",
  "Analyser une référence",
  "Explorer les tendances",
  "Créer une série",
  "Créer un style graphique",
  "Analyser mes statistiques",
  "Optimiser un contenu",
  "Mode automatique",
];
const desc = [
  "10 concepts à explorer",
  "À partir de quelques mots",
  "Décortiquer une transcription",
  "Trouver de l’inspiration",
  "Construire une bible",
  "Définir une direction artistique",
  "Calculer mes indicateurs",
  "Revoir un texte et son rythme",
  "Préparer un projet en un clic",
];
const home = "Tableau de bord",
  lib = "Styles graphiques",
  studio = "Studio de production",
  projects = "Mes projets",
  create = "Créer une histoire";
const empty = {
  projects: [] as Project[],
  favorites: [] as number[],
  custom: [] as { name: string; design: string }[],
  actors: [] as Actor[],
  records: {} as Record<string, Record<string, string>[]>,
  preferences: defaults,
  history: {} as Record<string, Project[]>,
  previews: {} as Record<string, string>,
  user: "Créateur",
  active: "",
};
export type Space = typeof empty;
const guide = [
  [
    "Votre première histoire",
    "Cliquez sur « Créer une histoire » et choisissez un point de départ. Pour un premier essai, le mode automatique prépare une trame locale sans service payant.",
  ],
  [
    "Choisissez votre univers",
    "Saisissez votre idée, choisissez un style et une durée. Le mode expert donne accès au format narratif et à la caméra. Pour une création IA personnalisée, utilisez la passerelle manuelle ChatGPT.",
  ],
  [
    "Dirigez vos personnages",
    "Dans le studio, validez votre scénario et ajustez le casting. Copiez chaque prompt de planche dans ChatGPT puis importez les images obtenues.",
  ],
  [
    "Passez de l’image au clip",
    "Créez une image par scène avec les planches indiquées. Dans Grok Imagine, joignez cette seule image au prompt vidéo. Revenez importer chaque clip.",
  ],
  [
    "Préparez la publication",
    "Vérifiez les durées dans Montage, puis exportez le ZIP, le script et les sous-titres pour CapCut. Vos projets restent associés au cookie privé de ce navigateur.",
  ],
];
export default function Page() {
  const [data, set] = useState(empty),
    [page, P] = useState(home),
    [dialog, D] = useState(""),
    [query, Q] = useState(""),
    [collapsed, C] = useState(false),
    [mobile, M] = useState(false),
    [saved, S] = useState(""),
    [ready, R] = useState(false),
    [notice, N] = useState(""),
    [tour, T] = useState(0),
    [selected, L] = useState(0),
    [filter, F] = useState("Tous"),
    [config, K] = useState<Settings>(defaults),
    [busy, B] = useState(false),
    [attempt, A] = useState(0);
  const revision = useRef(0),
    pending = useRef<Space | null>(null),
    writing = useRef(false),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    modal = useRef<HTMLDialogElement>(null);
  function toast(s: string) {
    N(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => N(""), 3000);
  }
  async function copy(t: string) {
    try {
      await navigator.clipboard.writeText(t);
      toast("Copié dans le presse-papiers");
    } catch {
      prompt("Copiez le texte :", t);
    }
  }
  useEffect(() => {
    let live = true;
    fetch("/api/studio")
      .then((r) => r.json())
      .then((r) => {
        if (live) {
          revision.current = r.revision;
          set({ ...empty, ...r.data });
          K({ ...defaults, ...r.data.preferences });
          R(true);
        }
      })
      .catch(() => S("Connexion impossible · Réessayer"));
    return () => {
      live = false;
    };
  }, [attempt]);
  async function save() {
    if (writing.current) return;
    writing.current = true;
    while (pending.current) {
      const snapshot = pending.current;
      try {
        const r = await fetch("/api/studio", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-fruit": "studio" },
          body: JSON.stringify({ data: snapshot, revision: revision.current }),
        });
        if (!r.ok) {
          S(
            r.status === 409
              ? "Conflit : exportez puis rechargez"
              : "Erreur · Réessayer",
          );
          break;
        }
        revision.current++;
        if (pending.current === snapshot) pending.current = null;
        S(pending.current ? "Enregistrement…" : "Enregistré");
      } catch {
        S("Erreur · Réessayer");
        break;
      }
    }
    writing.current = false;
  }
  useEffect(() => {
    if (!ready) return;
    if (!pending.current) return;
    pending.current = data;
    const t = setTimeout(save, 350);
    return () => clearTimeout(t);
  }, [data, ready]);
  function patch(d: Partial<Space>) {
    if (!ready) return toast("Connexion à la base en cours");
    S("Enregistrement…");
    const next = { ...data, ...d };
    pending.current = next;
    set(next);
  }
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        Q("");
        D("Rechercher");
      }
    }
    function unload(e: BeforeUnloadEvent) {
      if (pending.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    function hide() {
      if (document.hidden) save();
    }
    window.addEventListener("keydown", keys);
    window.addEventListener("beforeunload", unload);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  useEffect(() => {
    if (dialog) modal.current?.showModal();
    else modal.current?.close();
  }, [dialog]);
  const active =
      data.projects.find((p) => p.id === data.active) ||
      data.projects.find((p) => !p.archived),
    names = [...styles, ...data.custom.map((x) => x.name)],
    designs = [...art, ...data.custom.map((x) => x.design)],
    thumb = (i: number) =>
      data.previews[i] ||
      (featured.includes(i) ? `/s${featured.indexOf(i)}.webp` : "");
  function go(name: string, settings?: Partial<Settings>) {
    D("");
    M(false);
    F("Tous");
    Q("");
    if (name === "Tutoriel") {
      T(0);
      D("Tutoriel");
      return;
    }
    if (name === studio && !active) name = create;
    if (options.includes(name)) {
      K({ ...data.preferences, ...settings });
      name =
        (
          { 3: "Tendances", 4: "Mes séries", 5: lib, 6: "Analytics" } as Record<
            number,
            string
          >
        )[options.indexOf(name)] || name;
      if (name === lib) D("Nouveau style");
    }
    P(name);
    window.scrollTo(0, 0);
  }
  function update(p: Project, backup = false) {
    const prior = data.projects.find((x) => x.id === p.id);
    patch({
      active: p.id,
      projects: [
        { ...p, updated: Date.now() },
        ...data.projects.filter((x) => x.id !== p.id),
      ],
      ...(backup && prior
        ? {
            history: {
              ...data.history,
              [p.id]: [prior, ...(data.history[p.id] || [])].slice(0, 8),
            },
          }
        : {}),
    });
  }
  async function generate(
    c: Settings,
    n: number,
    p?: Project,
    plot?: Plot,
    imported?: Plot[],
  ) {
    if (!ready || busy) return;
    B(true);
    try {
      const cfg = {
        ...c,
        name: c.name || names[c.style],
        design: c.design || designs[c.style],
      };
      const call = async (choice?: Plot) => {
        const r = await fetch("/api/story", {
          method: "POST",
          headers: { "x-fruit": "studio", "Content-Type": "application/json" },
          body: JSON.stringify({
            config: cfg,
            count: n,
            plot: choice,
            offset: p?.plots.length ?? (data.projects.length % 2) * 10,
          }),
        });
        if (!r.ok) throw Error();
        return r.json();
      };
      const plots =
        p && plot
          ? p.plots
          : [...(imported || (await call())), ...(p?.plots || [])];
      const choice = plot || (n === 1 ? plots[0] : null);
      const pack = choice ? await call(choice) : {};
      const previous = data.projects.find(
        (q) =>
          cfg.series &&
          q.config.series === cfg.series &&
          q.actors.length === cfg.count,
      );
      if (previous && choice) {
        pack.actors = previous.actors;
        pack.continuity = previous.continuity;
      }
      update(
        {
          id: crypto.randomUUID(),
          actors: [],
          scenes: [],
          hooks: [],
          post: "",
          continuity: "",
          done: [],
          overlap: 0,
          version: "8.0",
          ...p,
          title:
            c.title ||
            choice?.title ||
            c.idea.slice(0, 44) ||
            "Pistes de scénarios",
          config: cfg,
          plots,
          ...pack,
          step: choice ? 1 : 0,
        },
        !!p,
      );
      P(studio);
      window.scrollTo(0, 0);
    } catch {
      toast("Génération impossible. Vérifiez la durée et réessayez.");
    } finally {
      B(false);
    }
  }
  const ctx = {
    page,
    data,
    patch,
    names,
    designs,
    toast,
    copy,
    go,
    config,
    K,
    generate,
    busy,
    update,
  };
  function poster(i: number) {
    return (
      <div className="poster" key={i}>
        <button
          onClick={() => {
            L(i);
            D("Fiche du style");
          }}
        >
          {thumb(i) ? (
            <img src={thumb(i)} alt="" loading="lazy" />
          ) : (
            <span className="placeholder">
              <Palette />
              Importer un aperçu
            </span>
          )}
          <strong>{names[i]}</strong>
        </button>
        <button
          className="heart"
          aria-label="Favori"
          onClick={() =>
            patch({
              favorites: data.favorites.includes(i)
                ? data.favorites.filter((x) => x !== i)
                : [...data.favorites, i],
            })
          }
        >
          <Heart
            size={16}
            fill={data.favorites.includes(i) ? "#fa6997" : "none"}
          />
        </button>
      </div>
    );
  }
  function cards(recent = false) {
    const ps = data.projects.filter((p) =>
      recent ? !p.archived : filter === "Archives" ? p.archived : !p.archived,
    );
    return (
      <div className="grid3">
        {(recent ? ps.slice(0, 3) : ps).map((p) => (
          <article key={p.id}>
            {(p.scenes[0]?.image || thumb(p.config.style)) && (
              <img
                className="cover"
                src={p.scenes[0]?.image || thumb(p.config.style)}
                alt=""
              />
            )}
            <small>
              {p.published
                ? "Publié"
                : p.plot
                  ? "Production en cours"
                  : "Scénarios générés"}{" "}
              · {new Date(p.updated).toLocaleDateString("fr")}
            </small>
            <h3>{p.title}</h3>
            <p>
              {p.config.name} · {p.config.seconds} s · {p.scenes.length} scènes
              · {p.actors.length} pers.
            </p>
            <div className="row">
              <button
                className="primary"
                onClick={() => {
                  patch({ active: p.id });
                  P(studio);
                  scrollTo(0, 0);
                }}
              >
                Continuer <ArrowRight />
              </button>
              <button
                title="Dupliquer"
                onClick={() =>
                  update({
                    ...p,
                    id: crypto.randomUUID(),
                    title: p.title + " · copie",
                    published: false,
                  })
                }
              >
                <Copy />
              </button>
              <button
                title={p.archived ? "Restaurer" : "Archiver"}
                onClick={() => update({ ...p, archived: !p.archived })}
              >
                <Archive />
              </button>
            </div>
          </article>
        ))}
        {!ps.length && (
          <article>
            <h3>
              {filter === "Archives"
                ? "Aucune archive"
                : "Votre première histoire commence ici."}
            </h3>
            <button onClick={() => go(create)}>
              Créer une histoire <Plus />
            </button>
          </article>
        )}
      </div>
    );
  }
  const links = [
    ...groups.flatMap((g) => g[1].map((n) => n[0])),
    ...options,
    "Paramètres",
    "Tutoriel",
    ...data.projects.map((x) => x.title),
    ...names,
  ];
  const section = (title: string, action: string, to: string) => (
    <div className="section">
      <h2>{title}</h2>
      <button className="link" onClick={() => go(to)}>
        {action}
        <ArrowRight size={16} />
      </button>
    </div>
  );
  return (
    <div
      className={
        "app " + (collapsed ? "collapsed " : "") + (mobile ? "mobile" : "")
      }
    >
      {mobile && <div className="shade" onClick={() => M(false)} />}
      <aside>
        <button className="brand" onClick={() => go(home)}>
          <svg width="36" height="40" viewBox="0 0 40 44" fill="none">
            <defs>
              <linearGradient id="fruit" x2=".8" y2="1">
                <stop stopColor="#e49aff" />
                <stop offset="1" stopColor="#7838ff" />
              </linearGradient>
            </defs>
            <path
              fill="url(#fruit)"
              d="M20 11C21 4 28 1 34 2Q32 12 20 11M18 11Q8 12 6 3Q16 2 18 11M20 14C36 7 45 20 33 33Q22 47 14 40C-6 21 2 7 20 14"
            />
            <path
              fill="#160e23"
              d="M16 21Q16 19 18 20L28 26Q29 27 27 28L18 34Q16 35 16 32Z"
            />
          </svg>
          <span>
            FruitLab<b>Stories</b>
          </span>
        </button>
        <nav>
          {groups.map(([title, items]) => (
            <div key={title}>
              {title && <h5>{title}</h5>}
              {items.map(([label, Icon]) => (
                <button
                  title={label}
                  key={label}
                  className={page === label ? "active" : ""}
                  onClick={() => go(label)}
                >
                  <Icon />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="bottom">
          <button className="tuto" onClick={() => go("Tutoriel")}>
            <GraduationCap />
            <span>Guide de démarrage</span>
            <ChevronRight size={15} />
          </button>
          <button onClick={() => go("Paramètres")}>
            <Settings2 />
            <span>Paramètres</span>
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header>
          <button
            aria-label="Menu"
            className="plain desktop"
            onClick={() => C(!collapsed)}
          >
            <PanelLeft />
          </button>
          <button
            className="plain smallscreen"
            aria-label="Navigation"
            onClick={() => M(true)}
          >
            <Menu />
          </button>
          <i />
          <strong>{page === studio ? active?.title : page}</strong>
          <div className="grow" />
          {saved && (
            <button
              className="status"
              onClick={() => (ready ? save() : A(attempt + 1))}
            >
              <CloudCheck />
              {saved}
            </button>
          )}
          <button
            className="search"
            onClick={() => {
              Q("");
              D("Rechercher");
            }}
          >
            <Search />
            <span>Rechercher...</span>
            <kbd>⌘ K</kbd>
          </button>
          <button
            className="plain"
            title="Tutoriel"
            onClick={() => go("Tutoriel")}
          >
            <CircleHelp />
          </button>
          <i />
          <button
            className="profile"
            aria-label="Profil"
            onClick={() => go("Paramètres")}
          >
            {data.user.slice(0, 2).toUpperCase()}
          </button>
        </header>
        <main key={page}>
          {page === home ? (
            <>
              <div className="hero">
                <div className="intro">
                  <div className="eyebrow">
                    <span /> MOTEUR V8.0
                  </div>
                  <h1>
                    Que voulez-vous
                    <br />
                    <em>créer aujourd’hui ?</em>
                  </h1>
                  <div className="row">
                    <button className="primary" onClick={() => go(create)}>
                      <Plus />
                      Créer une histoire
                    </button>
                    <button onClick={() => go(options[8])}>
                      <Zap />
                      Mode automatique
                    </button>
                  </div>
                </div>
              </div>
              {section("Accès rapides", "Tout voir", create)}
              <div className="quick">
                {options.slice(0, 4).map((o, i) => (
                  <button key={o} onClick={() => go(o)}>
                    <img alt="" src={`/t${i}.webp`} />
                    <ArrowUpRight />
                    <strong>{o}</strong>
                    <span>
                      {
                        [
                          "Explorez de nouveaux concepts",
                          "Transformez une idée en histoire",
                          "Décodez une vidéo à succès",
                          "Repérez les sujets porteurs",
                        ][i]
                      }
                    </span>
                  </button>
                ))}
              </div>
              {!!data.projects.length && (
                <>
                  {section("Projets récents", "Mes projets", projects)}
                  {cards(true)}
                </>
              )}
              {section("Styles graphiques", "Voir les 40 styles", lib)}
              <div className="posters">{featured.map(poster)}</div>
              <button className="guidebar" onClick={() => go("Tutoriel")}>
                <GraduationCap /> Première visite ? Découvrez le studio en 5
                étapes <ArrowRight />
              </button>
            </>
          ) : (
            <>
              <div className="section first">
                <h1>{page}</h1>
                {[projects, studio].includes(page) && (
                  <button className="primary" onClick={() => go(create)}>
                    <Plus />
                    Créer une histoire
                  </button>
                )}
              </div>
              {page === create ? (
                <div className="grid3">
                  {options.map((o, i) => {
                    const Icon = [
                      Film,
                      Lightbulb,
                      Video,
                      TrendingUp,
                      Layers3,
                      Palette,
                      ChartNoAxesColumn,
                      PenTool,
                      Zap,
                    ][i];
                    return (
                      <button key={o} className="tile" onClick={() => go(o)}>
                        <Icon />
                        <h3>{o}</h3>
                        <span>{desc[i]}</span>
                      </button>
                    );
                  })}
                </div>
              ) : page === projects ? (
                <>
                  <div className="row">
                    {["Tous", "Archives"].map((x) => (
                      <button
                        key={x}
                        className={filter === x ? "active" : ""}
                        onClick={() => F(x)}
                      >
                        {x}
                      </button>
                    ))}
                  </div>
                  {cards()}
                </>
              ) : page === lib ? (
                <>
                  <div className="row">
                    <input
                      placeholder="Rechercher un style…"
                      value={query}
                      onChange={(e) => Q(e.target.value)}
                    />
                    <select
                      aria-label="Catégorie"
                      value={filter}
                      onChange={(e) => F(e.target.value)}
                    >
                      {[
                        "Tous",
                        "Favoris",
                        "Fruits et matières",
                        "Créatures",
                        "Animaux",
                        "Artisanat",
                        "Illustration",
                        "Caméra",
                        "Fantastique",
                        "Personnalisés",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                    <button
                      className="primary"
                      onClick={() => D("Nouveau style")}
                    >
                      <Plus />
                      Créer un style
                    </button>
                  </div>
                  <div className="posters">
                    {names.map(
                      (n, i) =>
                        [n, pad(i + 1)]
                          .join(" ")
                          .toLowerCase()
                          .includes(query.toLowerCase()) &&
                        (filter === "Tous" ||
                          (filter === "Favoris"
                            ? data.favorites.includes(i)
                            : filter ===
                              [
                                "Fruits et matières",
                                "Créatures",
                                "Animaux",
                                "Artisanat",
                                "Illustration",
                                "Caméra",
                                "Fantastique",
                                "Personnalisés",
                              ][
                                [
                                  11,
                                  18,
                                  23,
                                  31,
                                  33,
                                  37,
                                  40,
                                  Infinity,
                                ].findIndex((k) => i < k)
                              ])) &&
                        poster(i),
                    )}
                  </div>
                </>
              ) : page === "Univers narratifs" ? (
                <div className="grid3">
                  {worlds.map((w, i) => (
                    <button
                      className="tile"
                      key={w}
                      onClick={() => go(options[1], { world: w })}
                    >
                      <Globe2 /> U{pad(i + 1)}
                      <h3>{w}</h3>Utiliser cet univers →
                    </button>
                  ))}
                </div>
              ) : page === studio && active ? (
                <Studio key={active.id} {...ctx} p={active} />
              ) : [0, 1, 8].includes(options.indexOf(page)) ? (
                <Configure {...ctx} mode={options.indexOf(page)} />
              ) : (
                <Tools {...ctx} />
              )}
            </>
          )}
        </main>
      </div>
      <dialog
        ref={modal}
        onCancel={() => D("")}
        onClick={(e) => {
          if (e.target === modal.current) D("");
        }}
      >
        <div className="modal">
          <div className="section first">
            <h2>{dialog}</h2>
            <button aria-label="Fermer" onClick={() => D("")}>
              <X />
            </button>
          </div>
          {dialog === "Tutoriel" ? (
            <>
              <progress value={tour + 1} max={5} />
              <h3>
                {tour + 1} / 5 · {guide[tour][0]}
              </h3>
              <p>{guide[tour][1]}</p>
              <div className="row">
                {tour > 0 && (
                  <button onClick={() => T(tour - 1)}>Retour</button>
                )}
                <button
                  className="primary"
                  onClick={() => (tour < 4 ? T(tour + 1) : go(create))}
                >
                  {tour < 4 ? "Suivant" : "Créer une histoire"}
                  <ArrowRight />
                </button>
              </div>
            </>
          ) : dialog === "Rechercher" ? (
            <>
              <input
                autoFocus
                placeholder="Projet, style ou commande…"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
              {links
                .filter((x) => x.toLowerCase().includes(query.toLowerCase()))
                .slice(0, 12)
                .map((x, i) => (
                  <button
                    className="result"
                    key={i}
                    onClick={() => {
                      const a = data.projects.find((p) => p.title === x);
                      if (a) {
                        patch({ active: a.id });
                        go(studio);
                      } else if (names.includes(x)) {
                        L(names.indexOf(x));
                        D("Fiche du style");
                      } else go(x);
                    }}
                  >
                    {x}
                    <ChevronRight />
                  </button>
                ))}
            </>
          ) : dialog === "Nouveau style" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                patch({
                  custom: [
                    ...data.custom,
                    {
                      name: String(f.get("name")),
                      design: String(f.get("design")),
                    },
                  ],
                });
                L(names.length);
                D("Fiche du style");
              }}
            >
              <input required name="name" placeholder="Nom du style" />
              <textarea
                required
                name="design"
                placeholder="Matière, proportions, lumière, palette et interdictions…"
              />
              <button className="primary">Enregistrer</button>
            </form>
          ) : dialog === "Fiche du style" ? (
            <>
              {thumb(selected) && (
                <img className="cover" alt="" src={thumb(selected)} />
              )}
              <h3>
                {pad(selected + 1)} — {names[selected]}
              </h3>
              <p>{designs[selected]}</p>
              <Upload
                label="Importer un aperçu"
                onFile={(url) =>
                  patch({ previews: { ...data.previews, [selected]: url } })
                }
              />
              <button
                className="primary"
                onClick={() =>
                  go(
                    options[1],
                    selected >= 33 && selected < 37
                      ? { camera: names[selected] }
                      : { style: selected },
                  )
                }
              >
                Utiliser ce style <ArrowRight />
              </button>
            </>
          ) : null}
        </div>
        {notice && <div role="status">{notice}</div>}
      </dialog>
      {notice && !dialog && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
export function Upload({
  label,
  onFile,
  video = false,
}: {
  label: string;
  onFile: (s: string) => void;
  video?: boolean;
}) {
  const [msg, m] = useState("");
  return (
    <label className="upload">
      {msg || label}
      <input
        type="file"
        accept={
          video ? "video/mp4,video/webm" : "image/png,image/jpeg,image/webp"
        }
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size > 2e7) return m("20 Mo maximum · Réessayer");
          m("Import…");
          try {
            const r = await fetch("/api/studio", {
              method: "POST",
              headers: { "x-fruit": "studio", "Content-Type": file.type },
              body: file,
            });
            if (!r.ok) throw Error();
            onFile((await r.json()).url);
            m("");
          } catch {
            m("Format refusé ou erreur · Réessayer");
          }
        }}
      />
    </label>
  );
}
