import { type RefObject, useEffect, useId, useRef, useState } from "react";
import { useLocation } from "react-router";

export interface Deroulant {
  ouvert: boolean;
  id: string;
  zone: RefObject<HTMLDivElement | null>;
  bouton: RefObject<HTMLButtonElement | null>;
  basculer: () => void;
}

/**
 * Liste déroulante de la barre : se ferme au changement de page, avec Échap (le focus revient au bouton)
 * et au clic en dehors.
 */
export function useDeroulant(): Deroulant {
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

  return { ouvert, id, zone, bouton, basculer: () => setOuvertSur(ouvert ? null : pathname) };
}
