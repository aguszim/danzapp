// Logo, título del evento y botón de modo día/noche.
import { useApp } from "../contexto.js";
export default function Encabezado() {
  const {
    evento,
    inputLogoRef,
    logoUrl,
    modoDia,
    setLogoUrl,
    setModoDia,
    pantallaCompleta,
    errorPantallaCompleta,
    setErrorPantallaCompleta,
  } = useApp();
  const alternarPantallaCompleta = async () => {
    try {
      setErrorPantallaCompleta("");
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else throw Error("sin soporte");
    } catch {
      setErrorPantallaCompleta("Pantalla completa no disponible en este navegador.");
    }
  };
  /** Fuente CSS para cada opción del menú de desarrollador. */
  const familiaFuente = (opcion) =>
    opcion === "Manrope"
      ? "'Manrope', ui-sans-serif, system-ui, sans-serif"
      : opcion === "Georgia serif"
        ? "Georgia, serif"
        : opcion === "Arial sans"
          ? "Arial, Helvetica, sans-serif"
          : "'Fraunces', Georgia, serif";
  const alternarModoDia = () => {
    const siguiente = !modoDia;
    document.documentElement.classList.toggle("dia", siguiente);
    try {
      localStorage.setItem("danzapp_tema", siguiente ? "dia" : "noche");
    } catch {}
    setModoDia(siguiente);
  };
  return (
    <div className="bg-[#080705] border-b border-[var(--line)]">
      <div>
        <div className="px-5 lg:px-7 py-4 flex flex-wrap items-center gap-4 min-w-0">
          <div
            className="flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[18px] bg-[#171410] text-[#e9b84f] text-[22px] font-black shadow-[0_8px_24px_rgba(0,0,0,0.35)] font-display border border-[var(--line)]"
            aria-label="Logo de la competencia"
          >
            {logoUrl ? <img src={logoUrl} alt="Logo" className="h-full w-full object-cover" /> : "MD"}
          </div>
          <input
            ref={inputLogoRef}
            className="hidden"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const archivo = e.target.files?.[0];
              if (archivo) {
                setLogoUrl(URL.createObjectURL(archivo));
              }
            }}
          />
          <div className="min-w-0 flex-1">
            {evento.subtitle.trim() && (
              <div className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.28em] text-[#e9b84f] leading-tight truncate">
                {evento.subtitle}
              </div>
            )}
            <h1
              className="text-[26px] sm:text-[32px] leading-[1.05] font-black tracking-[-0.01em] mt-1 min-w-0 break-words"
              aria-label={evento.name}
            >
              {evento.titleFirst && (
                <span
                  style={{
                    fontFamily: familiaFuente(evento.fontFirst),
                  }}
                >
                  {evento.titleFirst}
                </span>
              )}
              {evento.titleFirst && evento.titleSecond && <span> </span>}
              {evento.titleSecond && (
                <span
                  className="gold-text"
                  style={{
                    fontFamily: familiaFuente(evento.fontSecond),
                  }}
                >
                  {evento.titleSecond}
                </span>
              )}
              {!evento.titleFirst && !evento.titleSecond && (
                <span
                  style={{
                    fontFamily: familiaFuente(evento.fontFirst),
                  }}
                >
                  Competencia
                </span>
              )}
            </h1>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={alternarPantallaCompleta}
              aria-pressed={pantallaCompleta}
              className="btn-secondary rounded-full px-4 py-2.5 text-[12px] font-bold min-h-[44px]"
            >
              {pantallaCompleta ? "Salir de pantalla completa" : "⛶ Pantalla completa"}
            </button>
            <button
              type="button"
              onClick={alternarModoDia}
              aria-pressed={modoDia}
              title={modoDia ? "Cambiar a modo noche" : "Cambiar a modo día"}
              className="shrink-0 btn-secondary rounded-full px-4 py-2.5 text-[12px] font-extrabold uppercase tracking-[0.12em]"
            >
              {modoDia ? "🌙 Modo noche" : "☀️ Modo día"}
            </button>
            {errorPantallaCompleta && (
              <p role="status" className="w-full text-sm text-[#e9b84f]">
                {errorPantallaCompleta}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
