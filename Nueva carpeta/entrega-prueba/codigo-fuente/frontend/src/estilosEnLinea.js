// Estilos en línea compartidos. Usan variables CSS (--bg-*, --fg-*, --bd-*) que cambian con el modo día.

/** Chips de categoría: edad (dorado), estilo y modalidad. */
export function estiloChip(grupo) {
  const color =
    grupo === "edad" ? "var(--fg-e9b84f)" : grupo === "estilo" ? "var(--fg-d8cdae)" : "var(--fg-cbbf9f)";
  return { background: "var(--bg-2a2315)", borderColor: "var(--bd-2b2519)", color };
}

/** Botones de filtro: dorado si está activo. */
export function estiloFiltro(activo) {
  return {
    background: activo ? "var(--bg-e9b84f)" : "var(--bg-241d10)",
    color: activo ? "var(--fg-12100c)" : "var(--fg-ddd2b8)",
    borderColor: activo ? "var(--bd-e9b84f)" : "var(--bd-2a2315)",
  };
}
