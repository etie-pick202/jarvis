import { Suspense, useEffect, useId, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import { useSession } from "../auth/SessionProvider.js";
import { useI18n } from "../i18n/index.js";
import { LanguageSwitch } from "../i18n/LanguageSwitch.js";
import {
  cheminVolet,
  type Profil,
  type Rubrique,
  rubriquesPour,
  VOLETS,
  type Volet,
  voletsPour,
} from "../nav/volets.js";
import { StatusLight } from "../offline/StatusLight.js";
import { Button } from "../ui/Button.js";
import { Squelette } from "../ui/Squelette.js";
import { IconeRubrique } from "../visuels/IconeRubrique.js";
import { MarqueJarvis } from "../visuels/LogoJarvis.js";
import { Icone } from "./icones.js";
import { LivreurMode } from "./LivreurMode.js";
import { Menu } from "./Menu.js";
import { badgeDuVolet, useBadges } from "./useBadges.js";

/** Volets de la barre du bas sur téléphone ; les autres se rangent sous « Plus ». */
const BAS = ["vente", "gaz", "caisse"];

export function voletCourant(pathname: string): Volet | undefined {
  const id = pathname.split("/")[1];
  return VOLETS.find((v) => v.id === id);
}

const classeVolet =
  (actif: boolean) =>
  ({ isActive }: { isActive: boolean }) =>
    `nav__lien${isActive || actif ? " active" : ""}`;

function Pastille({ n }: { n: number }) {
  return n > 0 ? <span className="pastille pastille--alerte nav__pastille">{n}</span> : null;
}

export function Shell() {
  const { t } = useI18n();
  const { session, mode, profilsActifs, setMode, logout } = useSession();
  const { pathname } = useLocation();
  const badges = useBadges();
  const visibles = voletsPour(profilsActifs);
  const courant = voletCourant(pathname);
  const peutLivrer = session?.profils.includes("livreur") && session.profils.length > 1;
  const bas = visibles.filter((v) => BAS.includes(v.id));

  return (
    <div className="coque">
      <a className="skip-link" href="#contenu">
        {t("app.principal")}
      </a>
      <header className="coque__haut">
        <div className="coque__marque">
          <MarqueJarvis size={30} />
        </div>
        {mode !== "livreur" && (
          <nav className="coque__volets" aria-label={t("nav.volets")}>
            {visibles.map((v) => (
              <VoletMenu
                key={v.id}
                volet={v}
                profils={profilsActifs}
                actif={courant?.id === v.id}
                badge={badgeDuVolet(v.id, badges)}
              />
            ))}
          </nav>
        )}
        <span className="coque__espace" />
        <StatusLight />
        {peutLivrer && (
          <Button variant="contour" onClick={() => setMode(mode === "livreur" ? "gestion" : "livreur")}>
            {mode === "livreur" ? t("mode.gestion") : t("mode.livreur")}
          </Button>
        )}
        <Menu>
          <LanguageSwitch />
          <Button variant="contour" onClick={() => void logout()}>
            {t("login.sortir")}
          </Button>
        </Menu>
      </header>

      {mode === "livreur" ? (
        <main id="contenu" className="coque__contenu">
          <LivreurMode />
        </main>
      ) : (
        <>
          <div className="coque__zone">
            {courant && <Rubriques volet={courant} profils={profilsActifs} />}
            <main id="contenu" className="coque__contenu">
              <Suspense fallback={<Squelette />}>
                <Outlet />
              </Suspense>
            </main>
          </div>
          <nav className="coque__bas" aria-label={t("nav.volets")}>
            {bas.map((v) => (
              <NavLink key={v.id} to={cheminVolet(v)} className={classeVolet(courant?.id === v.id)}>
                <Icone id={v.id} />
                <span>{t(v.label)}</span>
                <Pastille n={badgeDuVolet(v.id, badges)} />
              </NavLink>
            ))}
            <NavLink to="/plus" className="nav__lien">
              <Icone id="plus" />
              <span>{t("nav.plus")}</span>
            </NavLink>
          </nav>
        </>
      )}
    </div>
  );
}

/** Un volet de la barre du haut : le lien conduit à sa première rubrique, la flèche déroule toutes les rubriques. */
function VoletMenu({
  volet,
  profils,
  actif,
  badge,
}: Readonly<{ volet: Volet; profils: readonly Profil[]; actif: boolean; badge: number }>) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const [ouvertSur, setOuvertSur] = useState<string | null>(null);
  const ouvert = ouvertSur === pathname;
  const zone = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!ouvert) return;
    const clavier = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOuvertSur(null);
      bouton.current?.focus();
    };
    const dehors = (e: PointerEvent) => {
      if (!zone.current?.contains(e.target as Node)) setOuvertSur(null);
    };
    document.addEventListener("keydown", clavier);
    document.addEventListener("pointerdown", dehors);
    return () => {
      document.removeEventListener("keydown", clavier);
      document.removeEventListener("pointerdown", dehors);
    };
  }, [ouvert]);

  return (
    <div className={`volet${actif ? " volet--actif" : ""}`} ref={zone}>
      <NavLink to={cheminVolet(volet)} title={t(volet.label)} className={classeVolet(actif)}>
        <Icone id={volet.id} />
        <span className="volet__nom">{volet.nom}</span>
        <Pastille n={badge} />
      </NavLink>
      <button
        ref={bouton}
        type="button"
        className="volet__plus"
        aria-label={`${volet.nom} : ${t("nav.rubriques")}`}
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={() => setOuvertSur(ouvert ? null : pathname)}
      >
        <Icone id="chev" />
      </button>
      {ouvert && (
        <ul className="volet__menu" id={id}>
          {rubriquesPour(volet, profils).map((r: Rubrique) => (
            <li key={r.id}>
              <NavLink to={cheminVolet(volet, r)} className="volet__rub">
                <IconeRubrique volet={volet.id} rubrique={r.id} />
                {t(r.label)}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Rubriques({ volet, profils }: { volet: Volet; profils: readonly Profil[] }) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const barre = useRef<HTMLElement>(null);
  // La rubrique ouverte reste visible quand la barre défile (téléphone).
  // biome-ignore lint/correctness/useExhaustiveDependencies: le chemin déclenche le recentrage
  useEffect(() => {
    barre.current?.querySelector(".active")?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [pathname]);
  return (
    <nav ref={barre} className="coque__rubriques" aria-label={`${volet.nom} : ${t("nav.rubriques")}`}>
      {rubriquesPour(volet, profils).map((r: Rubrique) => (
        <NavLink key={r.id} to={cheminVolet(volet, r)} className="rubrique">
          <IconeRubrique volet={volet.id} rubrique={r.id} />
          {t(r.label)}
        </NavLink>
      ))}
    </nav>
  );
}
