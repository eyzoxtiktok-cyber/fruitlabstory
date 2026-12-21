import {
  Project,
  Scene,
  art,
  styles,
  timing,
  pad,
  weights,
  score,
} from "./catalog";
export const clean = (s: string) =>
  s.normalize("NFD").replace(/[^A-Za-z0-9_-]/g, "") || "Projet";
export const words = (s: string) =>
  s.trim() ? s.trim().split(/\s+/).length : 0;
export const one = (s: string) => s.replace(/\s+/g, " ").trim();
const stamp = (s: number) =>
  new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace(".", ",");
export function production(p: Project) {
  const c = p.config,
    cast = p.actors,
    style = `${c.name || styles[c.style]} : ${c.design || art[c.style]}. ${c.palette}. ${c.camera}.`,
    identity = cast.map((a) => `${a.name} : ${a.look}`).join("; "),
    refs = cast.map((a) => clean(a.name) + ".png"),
    voices = cast.map((a) => `${a.name} : ${a.voice}`).join("; ");
  const sheets = cast.map((a) =>
    one(
      `Planche de référence verticale 9:16 sur fond blanc continu. Lumière studio constante. ${style} ${a.name} : ${a.look}. Quatre vues en pied : face, trois quarts, profil et dos. Trois détails : expression, macro de matière, accessoire signature. Même identité et proportions dans chaque vue. Sans légende ni filigrane.`,
    ),
  );
  let t = 0;
  const rows = p.scenes.map((s, i) => {
    const a = cast[s.who],
      start = t,
      end = t + s.seconds;
    t = end - p.overlap;
    const base = `Vertical 9:16, 1080 × 1920. ${style} ${identity}. Continuité : ${p.continuity} ${s.camera}. Ton : ${c.tone}. ${c.notes}`;
    const image = one(
      `Première image du plan. ${base} Références : ${refs.join(", ")}. Action à son tout début, encore inachevée : ${s.action} Tous les personnages visibles, regards dirigés vers l’action, mains anatomiquement cohérentes. Composition centrale lisible en 3:4. Pas de texte ni sous-titres, pas de figurant supplémentaire.`,
    );
    const video = one(
      `@image1 Clean frame. ${s.seconds} secondes, ${s.mode}. ${base} Action jusqu’à la dernière seconde : ${s.action} ${s.line ? `Voix verrouillées : ${voices}. Seul ${a.name} parle en français naturel, intensité ${s.intensity}/8 : « ${s.line} ». Synchroniser seulement ses lèvres, les autres restent silencieux.` : "Silence, aucune parole."} Sons ambiants naturels, sans musique, sans texte ni sous-titre. Identités, matières et positions stables.`,
    );
    return {
      ...s,
      start,
      end,
      imagePrompt: image,
      videoPrompt: video,
      actor: a,
      amount: words(s.line),
      warning: [
        words(s.line) > s.seconds * 3 ? "Dialogue trop long" : "",
        video.length > c.limit ? "Diviser le prompt" : "",
        !s.action ? "Action absente" : "",
      ]
        .filter(Boolean)
        .join(" · "),
    };
  });
  const blocks = [
    sheets.map((s, i) => refs[i] + "\n" + s),
    rows.map((s) => s.id + ".png\n" + s.imagePrompt),
    rows.map((s) => s.id + ".mp4\n" + s.videoPrompt),
    rows.map((s) => s.id + " → " + refs.join(" · ")),
  ].map(
    (b, i) =>
      [
        "A — PLANCHES DE RÉFÉRENCE",
        "B — IMAGES DE DÉPART",
        "C — PROMPTS GROK",
        "D — CORRESPONDANCE DES FICHIERS",
      ][i] +
      "\n\n" +
      b.join(i === 3 ? "\n" : "\n\n"),
  );
  const srt = rows
    .filter((s) => s.line)
    .map(
      (s, i) =>
        `${i + 1}\n${stamp(s.start)} --> ${stamp(s.end - (s === rows.at(-1) ? 0 : p.overlap))}\n${s.line}`,
    )
    .join("\n\n");
  const csv =
    "\uFEFF" +
    [
      [
        "Temps",
        "Scène",
        "Durée",
        "Mode",
        "Locuteur",
        "Dialogue",
        "Voix",
        "Action",
        "Transition",
      ],
      ...rows.map((s) => [
        s.start,
        s.id,
        s.seconds,
        s.mode,
        s.line ? s.actor.name : "",
        s.line,
        s.actor.voice,
        s.action,
        s.transition,
      ]),
    ]
      .map((r) =>
        r
          .map(
            (v) =>
              '"' +
              String(v)
                .replace(/^[=+@-]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(";"),
      )
      .join("\r\n");
  const { raw, final } = timing(rows, p.overlap);
  const errors = [
    ...rows.filter((s) => s.warning).map((s) => s.id + " : " + s.warning),
    ...cast.filter((a) => !a.sheet).map((a) => "Planche manquante : " + a.name),
    ...rows
      .filter((s) => !s.image || !s.video)
      .map(
        (s) =>
          s.id +
          " : " +
          [!s.image ? "image" : "", !s.video ? "vidéo" : ""]
            .filter(Boolean)
            .join(" et ") +
          " à importer",
      ),
  ];
  if (cast.some((a) => !a.voice.trim() || !a.look.trim() || !a.name.trim()))
    errors.push("Fiche de personnage incomplète");
  if (new Set(refs).size !== cast.length)
    errors.push("Noms de fichiers en double");
  if (final !== c.seconds) errors.push("Durée différente de la cible");
  const full = blocks.join("\n\n"),
    json = JSON.stringify(p, null, 2);
  async function archive() {
    const Zip = (await import("jszip")).default,
      z = new Zip();
    z.file("00_Projet/Projet.json", json);
    z.file("01_Scenario/Scenario.txt", p.plot!.pitch + "\n" + p.plot!.twist);
    z.file("01_Scenario/Hooks.txt", p.hooks.join("\n"));
    z.file("02_Personnages/Planches.txt", blocks[0]);
    z.file("03_Images_Scenes/Prompts.txt", blocks[1]);
    z.file("04_Videos_Grok/Prompts.txt", blocks[2]);
    z.file("05_Montage/Script.csv", csv);
    if (srt) z.file("05_Montage/SousTitres.srt", srt);
    z.file("06_Publication/Post.txt", p.post);
    z.file("07_Continuite/Registre.txt", p.continuity);
    z.file(
      "08_Qualite/Rapport.txt",
      (errors.join("\n") || "Contrôles de base effectués") +
        (p.ratings && weights.every((_, j) => p.ratings?.[j] != null)
          ? "\nAutoévaluation : " + score(p.ratings)
          : ""),
    );
    z.file("09_Export_V8/ExportComplet.txt", full);
    async function add(path: string, url?: string) {
      if (!url) return;
      const res = await fetch(url);
      if (!res.ok) throw Error();
      const b = await res.blob();
      if (b.type.startsWith("image/") && b.type !== "image/png") {
        const bitmap = await createImageBitmap(b);
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
        bitmap.close();
        const png = await new Promise<Blob | null>((r) =>
          canvas.toBlob(r, "image/png"),
        );
        if (!png) throw Error();
        z.file(path + ".png", png);
        return;
      }
      z.file(path + "." + b.type.split("/")[1], b);
    }
    for (const a of cast)
      await add("02_Personnages/Images/" + clean(a.name), a.sheet);
    for (const s of rows) {
      await add("03_Images_Scenes/Images/" + s.id, s.image);
      await add("04_Videos_Grok/Videos/" + s.id, s.video);
    }
    return z.generateAsync({ type: "blob" });
  }
  return {
    sheets,
    refs,
    rows,
    blocks,
    srt,
    csv,
    raw,
    final,
    errors,
    full,
    json,
    archive,
  };
}
export function download(name: string, text: string | Blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    typeof text === "string"
      ? new Blob([text], { type: "text/plain;charset=utf-8" })
      : text,
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
