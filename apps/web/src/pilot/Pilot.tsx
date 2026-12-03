import { useState } from "react";
import { api, type Tableau, type Validation } from "../api/index.js";
import { useCached } from "../api/useCached.js";
import { useSession } from "../auth/SessionProvider.js";
import { useI18n } from "../i18n/index.js";
import { ecrire } from "../offline/ecrire.js";
import { Button } from "../ui/Button.js";
import { Chip } from "../ui/Chip.js";
import { Etat } from "../ui/Etat.js";
import { Field } from "../ui/Field.js";
import { IconeKpi, type IdIconeKpi } from "../ui/IconeKpi.js";
import { usePagination, VoirPlus } from "../ui/listes.js";
import { Table } from "../ui/Table.js";
import { useGarde } from "../ui/useEnvoi.js";
import { formatFcfa } from "../vente/regles.js";
import { BordCaisses, BordValidations } from "./Bord.js";
import { MiseEnRoute } from "./MiseEnRoute.js";

const TABLEAU_VIDE: Tableau = {
  caJour: 0,
  nbVentes: 0,
  marge: 0,
  margePct: null,
  totalCaisses: 0,
  especes: 0,
  pleines: 0,
  vides: 0,
  alertesStock: 0,
  notifications: 0,
};

/** Tableau de bord du PDG : ventes et marge du jour, caisses, stock et ce qui demande une action. */
export function TableauDeBord() {
  const { t, lang } = useI18n();
  const lecture = useCached("pilot-tableau", api.tableau, TABLEAU_VIDE);
  const tab = lecture.data;
  const { profilsActifs } = useSession();
  const pdg = profilsActifs.includes("pdg");
  // Rien vendu, rien en caisse, rien en stock : des chiffres à zéro n'apprennent rien au PDG.
  const neuf = lecture.charge && tab.nbVentes === 0 && tab.totalCaisses === 0 && tab.pleines === 0;
  const pourcent = tab.margePct === null ? "" : ` (${tab.margePct.toLocaleString(lang)} %)`;
  const aPerte = tab.marge < 0;
  const autres: [string, string, IdIconeKpi][] = [
    [t("pilot.ventes"), String(tab.nbVentes), "ticket"],
    [t("pilot.especes"), formatFcfa(tab.especes), "billets"],
    [t("pilot.stock"), `${tab.pleines} / ${tab.vides}`, "boite"],
    [t("pilot.stock.alertes"), String(tab.alertesStock), "alerte"],
    [t("pilot.notifications"), String(tab.notifications), "cloche"],
    ...(tab.echeancesCanal === undefined
      ? []
      : ([[t("pilot.canal"), String(tab.echeancesCanal), "ecran"]] as [string, string, IdIconeKpi][])),
  ];
  return (
    <div className="page page--large">
      <h1>{t("rub.pilot.tableau")}</h1>
      {pdg && <MiseEnRoute />}
      <Etat {...lecture}>
        <div className={neuf ? "bord__chiffres chiffres--neuf" : "bord__chiffres"}>
          <dl className="chiffres chiffres--cles">
            <div className="chiffres__carte chiffres__carte--phare">
              <dt>
                <span>{t("pilot.ca")}</span>
                <IconeKpi id="portefeuille" />
              </dt>
              <dd>{formatFcfa(tab.caJour)}</dd>
            </div>
            <div className={`chiffres__carte${aPerte ? " chiffres__carte--perte" : ""}`}>
              <dt>
                <span>{t("pilot.marge")}</span>
                <IconeKpi id="courbe" ton={aPerte ? "danger" : "ok"} />
              </dt>
              <dd>{`${formatFcfa(tab.marge)}${pourcent}`}</dd>
              {aPerte && (
                <dd className="chiffres__note">
                  <Chip tone="danger">{t("bord.perte")}</Chip>
                </dd>
              )}
            </div>
            <div className="chiffres__carte">
              <dt>
                <span>{t("pilot.caisses")}</span>
                <IconeKpi id="billets" ton="info" />
              </dt>
              <dd>{formatFcfa(tab.totalCaisses)}</dd>
            </div>
          </dl>
          <dl className="chiffres chiffres--autres">
            {autres.map(([libelle, valeur, icone]) => (
              <div key={libelle} className="chiffres__carte">
                <dt>
                  <span>{libelle}</span>
                  <IconeKpi id={icone} ton={icone === "alerte" ? "danger" : "or"} />
                </dt>
                <dd>{valeur}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Etat>
      <div className="bord">
        <BordCaisses />
        <div className="bord__cote">
          <Alertes />
          <BordValidations />
        </div>
      </div>
    </div>
  );
}

export function Alertes({ page = false }: { page?: boolean }) {
  const { t } = useI18n();
  const lecture = useCached("pilot-alertes", api.alertes, []);
  const { data } = lecture;
  return (
    <section className="carte">
      {page ? <h1>{t("rub.pilot.alertes")}</h1> : <h2>{t("rub.pilot.alertes")}</h2>}
      <Etat {...lecture} vide={data.length === 0} messageVide={t("pilot.aucune.alerte")}>
        <ul className="liste">
          {data.map((a) => (
            <li key={a.id}>
              <Chip tone={a.niveau}>{a.niveau === "danger" ? t("pilot.urgent") : t("pilot.attention")}</Chip>{" "}
              {a.texte}
            </li>
          ))}
        </ul>
      </Etat>
    </section>
  );
}

/** Validations en attente : le PDG valide ou refuse (avec motif) les comptages, le gérant consulte. */
export function Validations() {
  const garde = useGarde();
  const { t, lang } = useI18n();
  const { profilsActifs } = useSession();
  const lecture = useCached("pilot-validations", api.validations, []);
  const { data, modifier } = lecture;
  const { visibles, restants, plus } = usePagination(data);
  const [refus, setRefus] = useState<string | null>(null);
  const [motif, setMotif] = useState("");
  const peutDecider = profilsActifs.includes("pdg");
  const date = new Intl.DateTimeFormat(lang, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  async function decider(v: Validation, decision: "valider" | "refuser") {
    // La décision est rangée dans la file d'envoi et la ligne quitte la liste ; un refus du serveur reste signalé.
    await ecrire({
      method: "POST",
      path: `/inventory/${v.id}/${decision === "valider" ? "validate" : "reject"}`,
      label: `${t(decision === "valider" ? "pilot.valider" : "pilot.refuser")} : ${v.resume}`,
      body: decision === "valider" ? undefined : { reason: motif.trim() },
    });
    modifier((l) => l.filter((x) => x.id !== v.id));
    setRefus(null);
    setMotif("");
  }

  return (
    <section className="carte">
      <h1>{t("rub.pilot.validations")}</h1>
      {!peutDecider && <p>{t("pilot.lecture")}</p>}
      <Etat {...lecture} vide={data.length === 0} messageVide={t("pilot.aucune.validation")}>
        <ul className="liste">
          {visibles.map((v) => (
            <li key={v.id} className="validation">
              <div>
                <strong>{v.resume}</strong>
                <p className="champ__aide">{`${v.auteur} · ${date.format(new Date(v.date))}`}</p>
              </div>
              {peutDecider && refus !== v.id && (
                <div className="vente__actions">
                  <Button variant="noir" onClick={() => void garde(decider)(v, "valider")}>
                    {t("pilot.valider")}
                  </Button>
                  <Button
                    variant="contour"
                    onClick={() => {
                      setRefus(v.id);
                      setMotif("");
                    }}
                  >
                    {t("pilot.refuser")}
                  </Button>
                </div>
              )}
              {peutDecider && refus === v.id && (
                <div className="validation__refus">
                  <Field label={t("pilot.motif")} value={motif} onChange={(e) => setMotif(e.target.value)} />
                  <Button
                    disabled={motif.trim().length < 5}
                    onClick={() => void garde(decider)(v, "refuser")}
                  >
                    {t("pilot.confirmer.refus")}
                  </Button>
                  <Button variant="contour" onClick={() => setRefus(null)}>
                    {t("vente.retour")}
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
        <VoirPlus restants={restants} plus={plus} />
      </Etat>
    </section>
  );
}

export function Audit() {
  const { t, lang } = useI18n();
  const lecture = useCached("pilot-audit", api.audit, []);
  const { data } = lecture;
  const { visibles, restants, plus } = usePagination(data);
  const date = new Intl.DateTimeFormat(lang, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <section className="carte">
      <h1>{t("rub.pilot.audit")}</h1>
      <Etat {...lecture} vide={data.length === 0} messageVide={t("pilot.audit.vide")}>
        <Table
          caption={t("rub.pilot.audit")}
          colonnes={[t("pilot.quand"), t("pilot.auteur"), t("pilot.action"), t("pilot.detail")]}
        >
          {visibles.map((l) => (
            <tr key={l.id}>
              <td>{date.format(new Date(l.date))}</td>
              <td>{l.auteur || t("pilot.systeme")}</td>
              <td>{l.action}</td>
              <td>{l.detail}</td>
            </tr>
          ))}
        </Table>
        <VoirPlus restants={restants} plus={plus} />
      </Etat>
    </section>
  );
}
