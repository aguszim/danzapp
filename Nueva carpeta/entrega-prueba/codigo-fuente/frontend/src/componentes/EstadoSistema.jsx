// Problemas detectados por el servidor (tablets que no responden, notas o audios pendientes,
// configuración inválida, errores) con qué hacer, y descarga del informe de diagnóstico.
import { useEffect, useState } from "react";
import { FileWarning, Stethoscope } from "lucide-react";

export default function EstadoSistema() {
  const [problemas, setProblemas] = useState([]);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    const leer = () =>
      fetch("/api/diagnostico/problemas", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : []))
        .then(setProblemas)
        .catch(() => {});
    leer();
    const temporizador = setInterval(leer, 15000);
    return () => clearInterval(temporizador);
  }, []);

  const graves = problemas.filter((p) => p.gravedad === "Grave").length;
  return (
    <section
      className={`rounded-[20px] border p-4 ${graves ? "border-[#e07a5f] bg-[#171410]" : "border-[var(--line)] bg-[var(--card)]"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setAbierto(!abierto)}
          aria-expanded={abierto}
          disabled={!problemas.length}
          className="flex items-center gap-2 text-left text-[14px] font-bold disabled:cursor-default"
        >
          <Stethoscope size={18} className={graves ? "text-[#e07a5f]" : "text-[#e9b84f]"} />
          {problemas.length
            ? `${problemas.length} ${problemas.length === 1 ? "problema detectado" : "problemas detectados"}${graves ? ` (${graves} ${graves === 1 ? "grave" : "graves"})` : ""} · ${abierto ? "ocultar" : "ver qué hacer"}`
            : "Sistema sin problemas detectados"}
        </button>
        <a
          href="/api/diagnostico/informe"
          download
          className="rounded-full btn-secondary px-4 py-2 text-[12px] font-bold flex items-center gap-1"
        >
          <FileWarning size={14} />
          {" Informe de diagnóstico"}
        </a>
      </div>
      {abierto && problemas.length > 0 && (
        <ol className="mt-3 space-y-2">
          {problemas.map((p, i) => (
            <li
              className="rounded-[14px] bg-[#0e0c09] border border-[var(--line)] px-4 py-3 text-[13px]"
              key={i}
            >
              <p className={`font-bold ${p.gravedad === "Grave" ? "text-[#e07a5f]" : "text-[#e9b84f]"}`}>
                {p.gravedad === "Grave" ? "● " : "○ "}
                {p.que}
              </p>
              <p className="text-[#d8cdae] mt-1">{p.hacer}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
