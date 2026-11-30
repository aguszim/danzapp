// Pestañas del organizador (no se muestran en la tablet del juez).
import { useApp } from "../contexto.js";
export default function Navegacion() {
  const { pantalla, setPantalla } = useApp();
  return (
    <nav className="sticky top-[var(--safe-area-inset-top)] z-50 bg-[#080705]/95 backdrop-blur border-b border-[var(--line)]">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-7 flex gap-6 sm:gap-8 overflow-x-auto no-scrollbar">
        {[
          ["admin", "Configuración / Admin"],
          ["rutinas", "Rutinas"],
          ["juez", "Vista Juez"],
          ["vivo", "Configuración del Vivo"],
          ["proyeccion", "Proyección en vivo"],
          ["org", "Organizador"],
        ].map(([id, titulo]) => {
          const activa = pantalla === id;
          return (
            <button
              onClick={() => setPantalla(id)}
              className={`relative whitespace-nowrap py-4 text-[11px] sm:text-[12px] font-extrabold uppercase tracking-[0.14em] transition-colors ${activa ? "text-[#e9b84f]" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}
              key={id}
            >
              {titulo}
              {activa && (
                <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#e9b84f] rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
