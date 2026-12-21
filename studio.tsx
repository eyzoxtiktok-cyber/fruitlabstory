import { useState } from "react";
import {
  Project,
  Scene,
  Actor,
  pad,
  list,
  criteria,
  weights,
  score,
} from "./catalog";
import { production, download, clean } from "./production";
import { Field, Context } from "./tools";
import { Upload } from "./dashboard";
import {
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Check,
  Lock,
  Unlock,
  Copy,
  Download,
} from "lucide-react";
const steps = list(
  "Concept|Scénario|Hooks|Personnages|Planches|Continuité|Scènes|Images|Vidéos|Montage|Publication|Export",
);
export default function Studio({
  p,
  data,
  update,
  generate,
  busy,
  patch,
  toast,
  copy,
}: Context & { p: Project }) {
  const [loading, L] = useState(false),
    i = p.step,
    c = p.config,
    g = production(p),
    history = data.history[p.id] || [];
  const edit = (d: Partial<Project>, backup = false) =>
    update({ ...p, ...d }, backup);
  const actor = (k: number, d: Partial<Actor>) =>
    edit({
      continuity:
        d.name && p.actors[k].name
          ? p.continuity.replaceAll(p.actors[k].name + " :", d.name + " :")
          : p.continuity,
      actors: p.actors.map((a, j) => (j === k ? { ...a, ...d } : a)),
    });
  const scene = (k: number, d: Partial<Scene>) =>
    edit({ scenes: p.scenes.map((s, j) => (j === k ? { ...s, ...d } : s)) });
  function move(k: number, v: number) {
    const scenes = p.scenes.slice();
    [scenes[k], scenes[v]] = [scenes[v], scenes[k]];
    edit({ scenes }, true);
  }
  const promptBox = (text: string, file: string) => (
    <>
      <details>
        <summary>Voir le prompt · {text.length} caractères</summary>
        <pre>{text}</pre>
      </details>
      <div className="row">
        <button className="primary" onClick={() => copy(text)}>
          <Copy />
          Copier le prompt
        </button>
        <button onClick={() => download(file + ".txt", text)}>
          <Download />
          TXT
        </button>
      </div>
    </>
  );
  const canValidate =
    (![4, 7, 8].includes(i) ||
      (i === 4
        ? p.actors.every((a) => a.sheet)
        : p.scenes.every((s) => (i === 7 ? s.image : s.video)))) &&
    (i !== 11 || !g.errors.length);
  return (
    <>
      <article>
        <div className="row">
          <h2>{p.title}</h2>
          <small>
            V{p.version} · {c.name} · {c.format} · {c.seconds} s
          </small>
        </div>
        <p>{p.done.length} / 12 étapes validées</p>
        <progress value={p.done.length} max={12} />
        <div className="row steps">
          {steps.map((s, j) => (
            <button
              key={s}
              disabled={!p.plot && j !== 0}
              className={i === j ? "active" : ""}
              onClick={() => edit({ step: j })}
            >
              {p.done.includes(j) ? <Check /> : pad(j + 1)} {s}
            </button>
          ))}
        </div>
        <details>
          <summary>Versions · {history.length}</summary>
          <button
            onClick={() => {
              update(p, true);
              toast("Version conservée");
            }}
          >
            Créer un point de restauration
          </button>
          {history.map((h, j) => (
            <button
              className="result"
              key={j}
              onClick={() => {
                if (
                  confirm(
                    "Restaurer cette version ? La version actuelle sera conservée.",
                  )
                )
                  update(h, true);
              }}
            >
              {h.title} · {new Date(h.updated).toLocaleString("fr")} · Restaurer
            </button>
          ))}
        </details>
      </article>
      {i === 0 && (
        <>
          <div className="section">
            <h2>{p.plots.length} propositions</h2>
            <button disabled={busy} onClick={() => generate(c, 10, p)}>
              10 nouvelles pistes
            </button>
          </div>
          <div className="grid3">
            {p.plots.map((x, k) => (
              <article key={k}>
                <small>
                  {pad(k + 1)} · {x.world} · {x.end}
                </small>
                <h3>{x.title}</h3>
                <b>« {x.hook} »</b>
                <p>{x.pitch}</p>
                <details>
                  <summary>Retournement</summary>
                  <p>{x.twist}</p>
                </details>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => {
                    if (
                      !p.plot ||
                      confirm(
                        "Remplacer la production, y compris les éléments verrouillés ? Une version sera conservée.",
                      )
                    )
                      generate(c, 1, { ...p, done: [0], published: false }, x);
                  }}
                >
                  Produire cette histoire
                </button>
              </article>
            ))}
          </div>
        </>
      )}
      {i === 1 && p.plot && (
        <article>
          <Field
            label="Titre"
            value={p.title}
            change={(title) => edit({ title })}
          />
          <Field
            label="Scénario · note éditoriale"
            value={p.plot.pitch}
            change={(pitch) => edit({ plot: { ...p.plot!, pitch } })}
            big
          />
          <Field
            label="Retournement"
            value={p.plot.twist}
            change={(twist) => edit({ plot: { ...p.plot!, twist } })}
            big
          />
          <p>
            Le découpage est indépendant de ces notes. Modifiez les actions et
            répliques dans Scènes.
          </p>
          {g.rows.map((s) => (
            <p key={s.id}>
              <b>{s.id}</b> · {s.action} {s.line && `« ${s.line} »`}
            </p>
          ))}
        </article>
      )}
      {i === 2 &&
        p.hooks.map((h, k) => (
          <article key={k}>
            <Field
              label={["A · Émotion", "B · Curiosité", "C · Situation"][k]}
              value={h}
              change={(v) =>
                edit({ hooks: p.hooks.map((x, j) => (j === k ? v : x)) })
              }
            />
            <button
              disabled={p.scenes[0].locked}
              onClick={() => {
                if (
                  confirm(
                    "Remplacer le début de la première scène et ses prompts ?",
                  )
                ) {
                  scene(0, {
                    action: "Gros plan sur une réaction : " + h,
                    line: c.format === "Histoire silencieuse" ? "" : h,
                  });
                  toast("Première scène actualisée");
                }
              }}
            >
              Utiliser cette accroche
            </button>
          </article>
        ))}
      {(i === 3 || i === 4) &&
        p.actors.map((a, k) => (
          <article key={k}>
            <h3>
              {a.name} · {g.refs[k]}
            </h3>
            {i === 3 ? (
              <>
                <fieldset disabled={a.locked}>
                  <Field
                    label="Nom"
                    value={a.name}
                    change={(name) => actor(k, { name })}
                  />
                  <Field
                    label="Identité, tenue et accessoires"
                    value={a.look}
                    change={(look) => actor(k, { look })}
                    big
                  />
                  <Field
                    label="Voix canonique"
                    value={a.voice}
                    change={(voice) => actor(k, { voice })}
                  />
                  {!!data.actors.length && (
                    <select
                      aria-label="Réutiliser"
                      value=""
                      onChange={(e) =>
                        actor(k, {
                          ...data.actors[+e.target.value],
                          sheet: data.actors[+e.target.value].sheet,
                        })
                      }
                    >
                      <option value="" disabled>
                        Réutiliser un personnage
                      </option>
                      {data.actors.map((x, j) => (
                        <option value={j} key={j}>
                          {x.name}
                        </option>
                      ))}
                    </select>
                  )}
                </fieldset>
                <div className="row">
                  <button onClick={() => actor(k, { locked: !a.locked })}>
                    {a.locked ? <Unlock /> : <Lock />}
                    {a.locked ? "Déverrouiller" : "Verrouiller"}
                  </button>
                  <button
                    onClick={() => {
                      patch({ actors: [...data.actors, a] });
                      toast("Personnage enregistré");
                    }}
                  >
                    Ajouter à la bibliothèque
                  </button>
                </div>
              </>
            ) : (
              <>
                {a.sheet && (
                  <img className="portrait" alt={a.name} src={a.sheet} />
                )}
                {promptBox(g.sheets[k], g.refs[k])}
                <Upload
                  label={
                    a.sheet ? "Remplacer la planche" : "Importer la planche"
                  }
                  onFile={(sheet) => actor(k, { sheet })}
                />
              </>
            )}
          </article>
        ))}
      {i === 5 && (
        <article>
          <Field
            label="Registre de continuité · partagé par les prompts"
            value={p.continuity}
            change={(continuity) => edit({ continuity })}
            big
          />
          {p.actors.map((a) => (
            <p key={a.name}>
              {a.name} · {a.look} · {a.voice}{" "}
              {!p.continuity.includes(a.name) &&
                "⚠ Position à préciser dans le registre"}
            </p>
          ))}
        </article>
      )}
      {[6, 7, 8, 9].includes(i) && (
        <>
          <article>
            <h3>
              {steps[i]} · {g.rows.length} clips
            </h3>
            <p>
              Cible {c.seconds} s · Brut {g.raw} s · Montage{" "}
              {+g.final.toFixed(2)} s
            </p>
            <div className="timeline">
              {g.rows.map((s) => (
                <a href={"#" + s.id} key={s.id} style={{ flex: s.seconds }}>
                  {s.id}
                </a>
              ))}
            </div>
            <p>
              {
                [
                  "Modifiez chaque action pour actualiser ses deux prompts.",
                  "Joignez les planches indiquées et le prompt à GPT Image. Importez l’image obtenue.",
                  "Dans Grok Imagine, utilisez uniquement l’image de départ du clip et le prompt vidéo. Import manuel · 20 Mo maximum.",
                  "Plan CapCut manuel · synchronisation estimée à vérifier. Export 1080 × 1920, H.264, AAC 48 kHz.",
                ][i - 6]
              }
            </p>
            {i === 9 && (
              <label>
                Chevauchement réel par raccord (s)
                <input
                  type="number"
                  min="0"
                  max="0.9"
                  step="0.1"
                  value={p.overlap}
                  onChange={(e) =>
                    edit({
                      overlap: Math.max(0, Math.min(0.9, +e.target.value)),
                    })
                  }
                />
              </label>
            )}
          </article>
          {g.rows.map((s, k) => (
            <article key={s.id} id={s.id}>
              <div className="row">
                <h3>
                  {s.id} · {+s.start.toFixed(2)} – {+s.end.toFixed(2)} s
                </h3>
                <button onClick={() => scene(k, { locked: !s.locked })}>
                  {s.locked ? <Unlock /> : <Lock />}
                  {s.locked ? "Déverrouiller" : "Verrouiller"}
                </button>
              </div>
              {i === 6 ? (
                <fieldset disabled={s.locked}>
                  <Field
                    label="Action"
                    value={s.action}
                    change={(action) => scene(k, { action })}
                    big
                  />
                  <div className="fields">
                    <Field
                      label="Caméra"
                      value={s.camera}
                      change={(camera) => scene(k, { camera })}
                    />
                    <Field
                      label="Mode Grok"
                      value={s.mode}
                      change={(mode) => scene(k, { mode })}
                      choices={list(
                        "V1 · Naturel|V2 · Dynamique|V3 · Émotion|V4 · Immersion",
                      )}
                    />
                    <label>
                      Durée (s)
                      <input
                        type="number"
                        min="1"
                        max="15"
                        value={s.seconds}
                        onChange={(e) =>
                          scene(k, {
                            seconds: Math.max(
                              1,
                              Math.min(15, Math.floor(+e.target.value)),
                            ),
                          })
                        }
                      />
                    </label>
                    <Field
                      label="Locuteur"
                      value={s.actor.name}
                      choices={p.actors.map((a) => a.name)}
                      change={(x) =>
                        scene(k, {
                          who: p.actors.findIndex((a) => a.name === x),
                        })
                      }
                    />
                    <Field
                      label="Intensité vocale"
                      choices={list("1|2|3|4|5|6|7|8")}
                      value={s.intensity}
                      change={(x) => scene(k, { intensity: +x })}
                    />
                  </div>
                  <Field
                    label="Dialogue (vide pour un silence)"
                    value={s.line}
                    change={(line) => scene(k, { line })}
                  />
                  <div className="row">
                    <button
                      aria-label="Monter"
                      disabled={!k || p.scenes[k - 1]?.locked}
                      onClick={() => move(k, k - 1)}
                    >
                      <ArrowUp />
                    </button>
                    <button
                      aria-label="Descendre"
                      disabled={
                        k === g.rows.length - 1 || p.scenes[k + 1]?.locked
                      }
                      onClick={() => move(k, k + 1)}
                    >
                      <ArrowDown />
                    </button>
                    <button
                      onClick={() =>
                        edit(
                          {
                            scenes: [
                              ...p.scenes,
                              {
                                ...p.scenes[k],
                                image: undefined,
                                video: undefined,
                                id:
                                  "S" +
                                  pad(
                                    Math.max(
                                      ...p.scenes.map((x) => +x.id.slice(1)),
                                    ) + 1,
                                  ),
                              },
                            ],
                          },
                          true,
                        )
                      }
                    >
                      Dupliquer
                    </button>
                    <button
                      disabled={g.rows.length === 1}
                      onClick={() => {
                        if (confirm("Retirer la scène ?"))
                          edit(
                            { scenes: p.scenes.filter((_, j) => j !== k) },
                            true,
                          );
                      }}
                    >
                      Supprimer
                    </button>
                  </div>
                </fieldset>
              ) : i === 9 ? (
                <>
                  <p>
                    {s.id}.mp4 · {s.action}
                  </p>
                  <p>{s.line ? s.actor.name + " : " + s.line : "Silence"}</p>
                  <Field
                    label="Transition"
                    value={s.transition}
                    change={(transition) => scene(k, { transition })}
                    choices={list(
                      "Coupe franche|Raccord mouvement|Raccord regard|Raccord sonore|Raccord objet|Fondu court|Match cut|Plan de réaction|Léger zoom numérique|Rupture sonore",
                    )}
                  />
                </>
              ) : (
                <>
                  <p>
                    {i === 7
                      ? "Planches : " + g.refs.join(" · ")
                      : "@image1 : " + s.id + ".png"}{" "}
                    · {s.mode}
                  </p>
                  {s.image && (
                    <img className="portrait" src={s.image} alt={s.id} />
                  )}
                  {i === 8 && s.video && (
                    <video className="portrait" controls src={s.video} />
                  )}
                  {promptBox(i === 7 ? s.imagePrompt : s.videoPrompt, s.id)}
                  <Upload
                    video={i === 8}
                    label={i === 7 ? "Importer l’image" : "Importer la vidéo"}
                    onFile={(file) =>
                      scene(k, i === 7 ? { image: file } : { video: file })
                    }
                  />
                </>
              )}
              <small className={s.warning ? "warn" : ""}>
                {s.amount} mots · {s.seconds} s ·{" "}
                {s.warning || "Budget de dialogue respecté"}
              </small>
            </article>
          ))}
        </>
      )}
      {i === 10 && (
        <article>
          <Field
            label={"Publication · " + c.platform}
            value={p.post}
            change={(post) => edit({ post })}
            big
          />
          <div className="row">
            <button onClick={() => copy(p.post)}>Copier la publication</button>
            <button onClick={() => edit({ published: !p.published })}>
              {p.published
                ? "Annuler le statut publié"
                : "Marquer comme publiée"}
            </button>
          </div>
          <p>Aucune publication automatique.</p>
        </article>
      )}
      {i === 11 && (
        <article>
          <h2>Contrôle qualité</h2>
          <details>
            <summary>
              Autoévaluation éditoriale ·{" "}
              {p.ratings && weights.every((_, j) => p.ratings?.[j] != null)
                ? score(p.ratings)
                : "À compléter"}
            </summary>
            <p>
              Attribuez vos notes après lecture. Ce score ne prédit ni les vues
              ni la viralité.
            </p>
            <div className="fields">
              {criteria.map((x, j) => (
                <label key={x}>
                  {x} / {weights[j]}
                  <input
                    type="number"
                    min={0}
                    max={weights[j]}
                    value={p.ratings?.[j] ?? ""}
                    onChange={(e) => {
                      const ratings = [...(p.ratings || [])];
                      ratings[j] = Math.max(
                        0,
                        Math.min(weights[j], Math.round(+e.target.value)),
                      );
                      edit({ ratings });
                    }}
                  />
                </label>
              ))}
            </div>
          </details>
          <h3>
            {g.errors.length
              ? "Brouillon · éléments à vérifier"
              : "Export · contrôles de base réussis"}
          </h3>
          <p>{g.errors.join(" · ")}</p>
          <div className="row">
            <button
              disabled={loading}
              className="primary"
              onClick={async () => {
                L(true);
                try {
                  download(
                    clean(p.title) +
                      (g.errors.length ? "-Brouillon" : "") +
                      ".zip",
                    await g.archive(),
                  );
                } catch {
                  toast("Export impossible. Vérifiez les médias.");
                } finally {
                  L(false);
                }
              }}
            >
              <Download />
              {loading ? "Préparation…" : "Package ZIP"}
            </button>
            <button onClick={() => copy(g.full)}>
              Copier l’export V8 complet
            </button>
            {Object.entries({
              "Export.txt": g.full,
              "Export.md": g.full,
              "Projet.json": g.json,
              "Script.csv": g.csv,
              "SousTitres.srt": g.srt,
            }).map(
              ([name, v]) =>
                v && (
                  <button key={name} onClick={() => download(name, v)}>
                    {name}
                  </button>
                ),
            )}
          </div>
          {g.blocks.map((b, k) => (
            <details key={k}>
              <summary>{b.split("\n")[0]}</summary>
              <button onClick={() => copy(b)}>Copier le bloc</button>
              <pre>{b}</pre>
            </details>
          ))}
        </article>
      )}
      {p.plot && (
        <div className="row">
          <button
            className="primary"
            disabled={!canValidate}
            onClick={() => {
              edit(
                {
                  step: Math.min(11, i + 1),
                  done: Array.from(new Set([...p.done, i])),
                },
                true,
              );
              scrollTo(0, 0);
            }}
          >
            Valider {i < 11 ? "et continuer" : ""}
            <ArrowRight />
          </button>
          {i < 11 && (
            <button
              onClick={() => {
                edit({ step: i + 1 });
                scrollTo(0, 0);
              }}
            >
              Passer à la suite
            </button>
          )}
        </div>
      )}
    </>
  );
}
