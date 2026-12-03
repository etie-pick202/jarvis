import type { ReactNode } from "react";
import { useI18n } from "../i18n/index.js";
import { Icone } from "./icones.js";
import { useDeroulant } from "./useDeroulant.js";

/** Réglages rares (langue, déconnexion) rangés derrière un seul bouton : la barre tient sur une ligne. */
export function Menu({ children }: Readonly<{ children: ReactNode }>) {
  const { t } = useI18n();
  const { ouvert, id, zone, bouton, basculer } = useDeroulant();

  return (
    <div className="menu" ref={zone}>
      <button
        ref={bouton}
        type="button"
        className="menu__bouton"
        aria-label={t("nav.menu")}
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={basculer}
      >
        <Icone id="menu" />
      </button>
      {ouvert && (
        <div className="menu__panneau" id={id}>
          {children}
        </div>
      )}
    </div>
  );
}
