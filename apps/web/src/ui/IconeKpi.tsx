/** Tracés de trait du kit Kora pour les indicateurs, décoratifs : le libellé est écrit à côté. */
const TRACES = {
  portefeuille:
    '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18"/><circle cx="16.5" cy="15" r="1.2"/>',
  ticket: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  panier:
    '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h9.4a1.5 1.5 0 0 0 1.5-1.2L21 7H6"/>',
  boite: '<path d="m21 8-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
  alerte: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  cloche: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  billets:
    '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  ecran: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  courbe: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
} as const;

export type IdIconeKpi = keyof typeof TRACES;

/** Pastille teintée portant une icône, comme les indicateurs du kit. */
export function IconeKpi({
  id,
  ton = "or",
}: Readonly<{ id: IdIconeKpi; ton?: "or" | "ok" | "danger" | "info" }>) {
  return (
    <span className={`kpi-ico kpi-ico--${ton}`} aria-hidden="true">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: tracés constants du fichier, aucune donnée saisie
        dangerouslySetInnerHTML={{ __html: TRACES[id] }}
      />
    </span>
  );
}
