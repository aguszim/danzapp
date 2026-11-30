// Historial de cambios de la competencia (lo arma el servidor en cada guardado).
import { useEffect, useState } from "react";
import { History } from "lucide-react";

const hora = (fecha) =>
  new Date(fecha).toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function HistorialCambios() {
  const [abierto, setAbierto] = useState(false);
  const [entradas, setEntradas] = useState([]);
  const [filtro, setFiltro] = useState("");

  useEffect(() => {
    if (!abierto) return undefined;
    const leer = () =>
      fetch("/api/historial?limit=500", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : []))
        .then(setEntradas)
        .catch(() => {});
    leer();
    const temporizador = setInterval(leer, 5000);
    return () => clearInterval(temporizador);
  }, [abierto]);

  const texto = filtro.trim().toLowerCase();
  const visibles = texto
    ? entradas.filter((e) => `${e.origen} ${e.descripcion}`.toLowerCase().includes(texto))
    : entradas;

  return (
    <section className="rounded-[24px] bg-[var(--card)] border border-[var(--line)] p-5 sm:p-7 shadow-[var(--shadow-soft)]">
      <button
        onClick={() => setAbierto(!abierto)}
        aria-expanded={abierto}
        className="w-full flex items-center justify-between gap-3 text-left"
      >
        <span className="font-display text-[18px] font-bold flex items-center gap-2">
          <History size={18} className="text-[#e9b84f]" />
          {" Historial de cambios"}
        </span>
        <span className="text-[12px] font-bold text-[#e9b84f]">{abierto ? "Ocultar" : "Ver"}</span>
      </button>
      {abierto && (
        <>
          <input
            type="search"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Filtrar por juez, rutina o cambio…"
            aria-label="Filtrar historial"
            className="input-warm w-full mt-4 px-4 py-2.5 text-[13px]"
          />
          <ol className="mt-3 max-h-[420px] overflow-y-auto divide-y divide-[var(--line)]">
            {visibles.map((e) => (
              <li className="py-2.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[13px]" key={e.id}>
                <span className="text-[#a99c7e] tabular-nums w-[92px] shrink-0">{hora(e.fecha)}</span>
                <span className="font-bold text-[#e9b84f] w-[170px] shrink-0 truncate" title={e.origen}>
                  {e.origen}
                </span>
                <span className="min-w-0 flex-1">{e.descripcion}</span>
              </li>
            ))}
            {visibles.length === 0 && (
              <li className="py-3 text-[13px] text-[#a99c7e]">Todavía no hay cambios registrados.</li>
            )}
          </ol>
        </>
      )}
    </section>
  );
}
