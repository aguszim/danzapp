// Configuración del vivo: previsualización antes de mandar a la pantalla pública.
import { Megaphone } from "lucide-react";
import BannerEvento from "../componentes/BannerEvento.jsx";
import { useApp } from "../contexto.js";
import { pesoPorcentual } from "../puntajes.js";
export default function ConfiguracionVivo() {
  const {
    actualizarProyeccion,
    aireEnviado,
    categoriaValida,
    categoriasRanking,
    criterios,
    descartarExtremos,
    inputBannerRef,
    mostrarAviso,
    publicoDe,
    puestoDe,
    puntajeDe,
    ranking,
    setAireCategoria,
    setVivoCategoria,
    vivoCategoria,
    setAireBannerUrl,
    setAireDevolucionPublicada,
    setAireEnviado,
    setAireModo,
    setAireMostrar,
    setAireQueMostrar,
    setAireRutinaId,
    setAireVistaPrevia,
    setPantalla,
    setVivoBannerUrl,
    setVivoModo,
    setVivoMostrar,
    setVivoQueMostrar,
    setVivoVistaPrevia,
    vivoBannerUrl,
    vivoDevolucionPublicada,
    vivoModo,
    vivoMostrar,
    vivoQueMostrar,
    vivoRutinaId,
    vivoVistaPrevia,
  } = useApp();
  const vivoRutina = ranking.find((fila) => fila.routine.id === vivoRutinaId)?.routine;
  const vivoResultado = vivoRutinaId ? puntajeDe(vivoRutinaId) : null;
  const categoriaElegida = categoriaValida(vivoCategoria);
  const datosCategoria = categoriasRanking.find((c) => c.key === categoriaElegida);
  const rankingCategoria = publicoDe(categoriaElegida);
  const podio = rankingCategoria.slice(0, 3);
  const incompletasCategoria = datosCategoria ? datosCategoria.total - datosCategoria.complete : 0;
  const modoAutomatico = vivoModo === "Automático post-devolución";
  const muestraCategoria =
    !modoAutomatico &&
    (vivoModo === "Ganadores" || vivoQueMostrar === "Podio" || vivoQueMostrar === "Ranking categoría");
  const muestraRutina = !muestraCategoria && !modoAutomatico;
  /** Por qué no se puede mandar al aire lo que se está previsualizando ("" si se puede). */
  const motivoNoEnviar =
    vivoVistaPrevia === "Banner"
      ? ""
      : muestraCategoria && !rankingCategoria.length
        ? "Esta categoría todavía no tiene rutinas con todas las notas."
        : muestraRutina && vivoRutina && vivoResultado && !vivoResultado.complete
          ? `Faltan notas de ${vivoResultado.requiredCount - vivoResultado.judgeCount} ${vivoResultado.requiredCount - vivoResultado.judgeCount === 1 ? "juez" : "jueces"}: el resultado todavía es provisional y no puede salir al aire.`
          : "";
  const enviarAlAire = () => {
    if (motivoNoEnviar) {
      mostrarAviso(motivoNoEnviar);
      return;
    }
    setAireCategoria(categoriaElegida);
    setAireModo(vivoModo);
    if (vivoModo === "Automático post-devolución") {
      // Al activar el modo automático se espera a la próxima rutina que complete sus notas.
      setAireRutinaId(null);
      setAireDevolucionPublicada(false);
      setAireMostrar({ ...vivoMostrar });
      setAireQueMostrar("Última rutina");
      setAireVistaPrevia(vivoVistaPrevia);
      setAireBannerUrl(vivoBannerUrl);
      setAireEnviado(true);
      mostrarAviso("Modo automático al aire: cada rutina completa se publicará sola");
      return;
    }
    setAireQueMostrar(vivoQueMostrar);
    setAireMostrar({
      ...vivoMostrar,
    });
    setAireRutinaId(vivoRutinaId);
    setAireDevolucionPublicada(vivoDevolucionPublicada);
    setAireVistaPrevia(vivoVistaPrevia);
    setAireBannerUrl(vivoBannerUrl);
    setAireEnviado(true);
    mostrarAviso(
      vivoVistaPrevia === "Banner"
        ? "Banner enviado a Proyección en vivo"
        : "Previsualización enviada a Proyección en vivo",
    );
  };
  return (
    <div className="overflow-hidden rounded-[24px] bg-[#0a0907] text-[#ddd2b8] shadow-[0_24px_64px_rgba(0,0,0,0.35)] border border-[var(--line)]">
      <div className="p-6 lg:p-7 border-b border-[var(--line)]">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-2.5 w-2.5 rounded-full bg-[#e9b84f] animate-pulse" />
            <span className="pill bg-[#2a2315] border-[#2b2519] text-[#e9b84f]">
              PREVISUALIZACIÓN - No está al aire todavía
            </span>
            <span className="hidden text-[12px] text-[#a99c7e] sm:inline">
              Todo lo que cambiás acá solo se previsualiza. Esto no es lo que ve el público.
            </span>
          </div>
          <button
            onClick={() => actualizarProyeccion()}
            className="rounded-full btn-secondary px-5 py-2.5 text-[12px] font-extrabold flex items-center gap-2"
          >
            <Megaphone size={14} />
            {" Ver Proyección en vivo"}
          </button>
        </div>
        <div className="grid gap-6 lg:grid-cols-2 mt-5">
          <div className="min-w-0">
            <label className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#e9b84f]">
              Modo
            </label>
            <div className="flex flex-wrap gap-2.5 mt-2">
              {["Manual", "Automático post-devolución", "Ganadores"].map((item) => (
                <button
                  onClick={() => setVivoModo(item)}
                  className={`rounded-full px-3.5 py-2 text-[11px] font-bold border transition ${vivoModo === item ? "btn-gold" : "btn-secondary"}`}
                  key={item}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="min-w-0">
            <label className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#e9b84f]">
              Qué mostrar
            </label>
            <div className="flex flex-wrap gap-2.5 mt-2">
              {["Última rutina", "Ranking categoría", "Podio"].map((item) => (
                <button
                  onClick={() => setVivoQueMostrar(item)}
                  className={`rounded-full px-3.5 py-2 text-[11px] font-bold border transition ${vivoQueMostrar === item ? "btn-gold" : "btn-secondary"}`}
                  key={item}
                >
                  {item}
                </button>
              ))}
            </div>
            {muestraCategoria && (
              <div className="mt-4">
                <label
                  htmlFor="vivo-categoria"
                  className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#e9b84f]"
                >
                  Categoría
                </label>
                {categoriasRanking.length ? (
                  <select
                    id="vivo-categoria"
                    value={categoriaElegida}
                    onChange={(e) => setVivoCategoria(e.target.value)}
                    className="input-warm mt-2 w-full px-3 py-2.5 text-[13px] font-bold"
                  >
                    {categoriasRanking.map((categoria) => (
                      <option value={categoria.key} key={categoria.key}>
                        {categoria.label} · {categoria.complete} de {categoria.total} completas
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="mt-2 text-[12px] text-[#a99c7e]">Todavía no hay rutinas cargadas.</p>
                )}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#e9b84f]">
              Mostrar / ocultar
            </p>
            <div className="flex flex-wrap gap-2.5 mt-3 text-[11px] font-bold">
              {[
                ["total", "Total"],
                ["breakdown", "Desglose"],
                ["position", "Puesto"],
                ["judges", "Jueces"],
              ].map(([u, d]) => (
                <label className="flex items-center gap-1.5 text-[#a99c7e]" key={u}>
                  <input
                    type="checkbox"
                    checked={vivoMostrar[u]}
                    onChange={(e) =>
                      setVivoMostrar({
                        ...vivoMostrar,
                        [u]: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#e9b84f] rounded"
                  />{" "}
                  {d}
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[var(--line)] bg-[#171410] p-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#e9b84f]">
              Vista previa
            </p>
            <p className="mt-1 text-[12px] text-[#a99c7e]">
              Elegí qué previsualizar abajo, sin tapar nada. El banner y los resultados nunca se superponen.
            </p>
          </div>
          <div role="group" aria-label="Vista previa" className="flex flex-wrap gap-1.5">
            {["Resultados", "Banner"].map((item) => (
              <button
                onClick={() => {
                  setVivoVistaPrevia(item);
                  mostrarAviso(
                    item === "Banner"
                      ? "Previsualización del banner activada"
                      : "Previsualización de resultados activada",
                  );
                }}
                aria-pressed={vivoVistaPrevia === item}
                className={`rounded-full px-4 py-2.5 text-[12px] font-extrabold border ${vivoVistaPrevia === item ? "btn-gold" : "btn-secondary"}`}
                key={item}
              >
                {"Vista previa: "}
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-5 rounded-[18px] border border-[var(--line)] bg-[#171410] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#e9b84f]">
                Banner del evento (tiempos muertos)
              </p>
              <p className="mt-1 text-[12px] text-[#a99c7e]">
                Solo se previsualiza acá. Se manda a Proyección en vivo únicamente con “Enviar a Proyección en
                vivo”.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={inputBannerRef}
                className="hidden"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  let archivo = e.target.files?.[0];
                  if (archivo) {
                    const lector = new FileReader();
                    lector.onload = () => {
                      setVivoBannerUrl(String(lector.result));
                      mostrarAviso("Banner del evento cargado para previsualizar");
                    };
                    lector.onerror = () => mostrarAviso("No se pudo leer la imagen del banner");
                    lector.readAsDataURL(archivo);
                  }
                }}
              />
              <button
                onClick={() => inputBannerRef.current?.click()}
                className="rounded-full btn-secondary px-4 py-2.5 text-[12px] font-bold"
              >
                {vivoBannerUrl ? "Cambiar banner" : "Subir banner"}
              </button>
              <button
                onClick={() => {
                  setVivoVistaPrevia("Banner");
                  mostrarAviso("Previsualización del banner activada");
                }}
                aria-pressed={vivoVistaPrevia === "Banner"}
                className={`rounded-full px-4 py-2.5 text-[12px] font-bold border ${vivoVistaPrevia === "Banner" ? "btn-gold" : "btn-secondary"}`}
              >
                Previsualizar banner
              </button>
              <button
                onClick={() => {
                  setVivoVistaPrevia("Resultados");
                  mostrarAviso("Previsualización del banner quitada");
                }}
                className="rounded-full px-4 py-2.5 text-[12px] font-bold text-[#e9b84f] hover:bg-[#2a2315]"
              >
                Quitar banner
              </button>
            </div>
          </div>
          {vivoBannerUrl && (
            <div className="mt-3 flex items-center gap-3">
              <img
                src={vivoBannerUrl}
                alt="Vista previa del banner del evento"
                className="h-[54px] w-[96px] rounded-[10px] border border-[var(--line)] object-cover"
              />
              <span className="text-[12px] font-bold text-[#ddd2b8]">
                Banner listo para previsualizar · todavía no está al aire
              </span>
            </div>
          )}
          {!vivoBannerUrl && (
            <p className="mt-3 text-[12px] text-[#a99c7e]">
              Sin banner cargado: en la previsualización del banner se muestra el nombre del evento.
            </p>
          )}
        </div>
        <div className="mt-5 rounded-[18px] border border-[#e9b84f] bg-[#2a2315] p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#e9b84f]">
            Cuando la previsualización esté lista, mandala al aire
          </p>
          {motivoNoEnviar && (
            <p role="alert" className="mt-3 text-[13px] font-bold text-[#e9b84f]">
              {motivoNoEnviar}
            </p>
          )}
          <button
            onClick={enviarAlAire}
            disabled={Boolean(motivoNoEnviar)}
            className="mt-3 w-full rounded-full btn-gold px-6 py-4 text-[15px] font-extrabold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Megaphone size={18} />
            {" Enviar a Proyección en vivo"}
          </button>
          <p className="mt-2 text-center text-[12px] text-[#a99c7e]">
            {"Solo este botón copia "}
            {vivoVistaPrevia === "Banner" ? "el banner" : "los resultados"}
            {
              " de la previsualización a Proyección en vivo. Proyección seguirá mostrando lo último enviado hasta entonces."
            }
          </p>
          {aireEnviado && (
            <p className="mt-1 text-center text-[12px] text-[#a99c7e]">
              Si recargaste esta página y la ventana de proyección quedó abierta, tocá «Ver Proyección en
              vivo» para volver a conectarla.
            </p>
          )}
        </div>
      </div>
      <div className="relative min-h-[520px] p-6 sm:p-8 overflow-hidden">
        <div className="absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-[#e9b84f]/15 blur-[80px]" />
        <div className="absolute right-0 bottom-0 h-[420px] w-[420px] rounded-full bg-[#f7d67f]/10 blur-[80px]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, #ddd2b8 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <span className="pill bg-[#080705]/80 border-[#2b2519] text-[#ddd2b8]">
              {vivoVistaPrevia === "Banner" ? "VISTA PREVIA - BANNER" : "VISTA PREVIA - RESULTADOS"}
            </span>
            <span className="text-[11px] font-bold text-[#a99c7e]">
              Solo previsualización · no está al aire
            </span>
          </div>
          {vivoVistaPrevia === "Banner" ? (
            <div className="min-h-[520px] overflow-hidden rounded-[24px] border border-[var(--line)] bg-[#080705]">
              <BannerEvento url={vivoBannerUrl} />
            </div>
          ) : modoAutomatico ? (
            <div className="py-20 text-center max-w-xl mx-auto">
              <div className="mx-auto h-16 w-16 rounded-full border-[3px] border-[var(--line)] border-t-[#e9b84f] animate-spin" />
              <h2 className="font-display text-[34px] mt-8 font-black tracking-tight">Modo automático</h2>
              <p className="text-[#a99c7e] mt-3 text-[14px] leading-relaxed">
                Cada vez que una rutina recibe las notas de todos sus jueces, su resultado sale al aire solo.
                Mientras tanto el público ve el banner. Esta pantalla de la mesa tiene que quedar abierta para
                que funcione.
              </p>
            </div>
          ) : muestraCategoria && !rankingCategoria.length ? (
            <div className="py-24 text-center">
              <p className="text-[#e9b84f] font-body font-extrabold tracking-[0.28em] uppercase text-[11px]">
                {datosCategoria?.label || "Sin categoría"}
              </p>
              <h2 className="font-display text-[36px] mt-3 font-black tracking-tight">
                Sin resultados completos
              </h2>
              <p className="text-[#a99c7e] mt-2 text-[14px]">
                Solo se muestran rutinas que ya tienen las notas de todos sus jueces.
              </p>
            </div>
          ) : vivoModo === "Ganadores" || vivoQueMostrar === "Podio" ? (
            <div>
              <p className="text-center text-[#e9b84f] font-body font-extrabold tracking-[0.28em] uppercase text-[11px]">
                Podio · {datosCategoria?.label}
              </p>
              <h2 className="text-center font-display text-[44px] sm:text-[64px] mt-3 font-black tracking-tight">
                ¡Felicitaciones!
              </h2>
              <div className="mt-10 grid sm:grid-cols-3 gap-4 items-end max-w-4xl mx-auto">
                <div className="order-2 sm:order-1 bg-[#12100c] border border-[var(--line)] rounded-[24px] p-6 text-center backdrop-blur">
                  <div className="text-[52px]">🥈</div>
                  <p className="font-display font-bold text-[18px] mt-2 leading-tight">
                    {podio[1]?.routine.name || "—"}
                  </p>
                  <p className="text-[#a99c7e] text-[12px] mt-1">{podio[1]?.routine.academy || ""}</p>
                  {vivoMostrar.total && (
                    <p className="font-display gold-text text-[32px] font-black mt-3">
                      {podio[1] ? podio[1].total.toFixed(2) + "%" : "—"}
                    </p>
                  )}
                  <div className="bg-[#2a2315] text-[#d8cdae] rounded-full mt-4 py-2.5 font-extrabold text-[11px] tracking-widest uppercase">
                    {podio[1]?.rank || 2}º Puesto
                  </div>
                </div>
                <div className="order-1 sm:order-2 btn-gold rounded-[24px] p-7 text-center">
                  <div className="text-[64px]">🥇</div>
                  <p className="font-display font-black text-[22px] mt-2 leading-tight">
                    {podio[0]?.routine.name || "—"}
                  </p>
                  <p className="text-[#12100c]/80 text-[12px] mt-1">{podio[0]?.routine.academy || ""}</p>
                  {vivoMostrar.total && (
                    <p className="font-display text-[42px] font-black mt-3">
                      {podio[0] ? podio[0].total.toFixed(2) + "%" : "—"}
                    </p>
                  )}
                  <div className="bg-[#12100c] text-[#ddd2b8] rounded-full mt-4 py-3 font-extrabold text-[11px] tracking-widest uppercase">
                    {podio[0]?.rank || 1}º Puesto
                  </div>
                </div>
                <div className="order-3 bg-[#12100c] border border-[var(--line)] rounded-[24px] p-6 text-center backdrop-blur">
                  <div className="text-[52px]">🥉</div>
                  <p className="font-display font-bold text-[18px] mt-2 leading-tight">
                    {podio[2]?.routine.name || "—"}
                  </p>
                  <p className="text-[#a99c7e] text-[12px] mt-1">{podio[2]?.routine.academy || ""}</p>
                  {vivoMostrar.total && (
                    <p className="font-display gold-text text-[32px] font-black mt-3">
                      {podio[2] ? podio[2].total.toFixed(2) + "%" : "—"}
                    </p>
                  )}
                  <div className="bg-[#171410] text-[#d8cdae] rounded-full mt-4 py-2.5 font-extrabold text-[11px] tracking-widest uppercase">
                    {podio[2]?.rank || 3}º Puesto
                  </div>
                </div>
              </div>
            </div>
          ) : vivoQueMostrar === "Ranking categoría" ? (
            <div className="w-full">
              <p className="text-[#e9b84f] font-body font-extrabold tracking-[0.28em] uppercase text-[11px]">
                {datosCategoria?.label}
              </p>
              <h2 className="font-display text-[36px] font-black tracking-tight">Ranking</h2>
              <p className="text-[#a99c7e] text-[13px] mt-1">
                {"Ordenado por puntaje total · "}
                {descartarExtremos ? "Descarta mayor y menor" : "Sin descarte"}
                {incompletasCategoria > 0 &&
                  ` · ${incompletasCategoria} ${incompletasCategoria === 1 ? "rutina incompleta no se muestra" : "rutinas incompletas no se muestran"}`}
              </p>
              <div className="mt-7 space-y-2.5 w-full">
                {rankingCategoria.map((fila) => (
                  <div
                    className="flex items-center gap-4 bg-[#12100c] border border-[var(--line)] rounded-full px-5 py-3.5"
                    key={fila.routine.id}
                  >
                    <span className="w-8 text-center font-display font-black text-[18px] text-[#e9b84f]">
                      {fila.rank}º
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold truncate text-[15px]">{fila.routine.name}</p>
                      <p className="text-[11px] text-[#a99c7e]">
                        {fila.routine.academy}
                        {" · "}
                        {fila.routine.estilo}
                      </p>
                    </div>
                    {vivoMostrar.total && (
                      <b className="font-display gold-text text-[20px]">{fila.total.toFixed(2) + "%"}</b>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : vivoRutina ? (
            <div className="grid md:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] gap-6 items-center">
              <div>
                <p className="text-[#e9b84f] font-body font-extrabold tracking-[0.28em] uppercase text-[11px]">
                  {vivoResultado?.complete ? "Resultado" : "Resultado provisional · no puede salir al aire"}
                </p>
                <h2 className="font-display text-[48px] sm:text-[72px] leading-[0.9] mt-3 font-black tracking-[-0.03em]">
                  {vivoRutina.name}
                </h2>
                <p className="text-[18px] text-[#a99c7e] mt-3">
                  {[vivoRutina.choreo ? vivoRutina.competitor : "", vivoRutina.academy]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <div className="flex flex-wrap gap-2 mt-5">
                  <span className="chip bg-[#2a2315] text-[#d8cdae] border-[#2b2519]">{vivoRutina.edad}</span>
                  <span className="chip btn-gold border-transparent">{vivoRutina.estilo}</span>
                  <span className="chip bg-[#2a2315] text-[#d8cdae] border-[#2b2519]">
                    {vivoRutina.modalidad}
                  </span>
                </div>
                {vivoMostrar.position && (
                  <p className="mt-7 inline-block rounded-full bg-[#2a2315] text-[#d8cdae] px-5 py-2.5 font-extrabold text-[11px] tracking-[0.12em] uppercase border border-[var(--line)]">
                    {puestoDe(vivoRutina.id)
                      ? `Puesto ${puestoDe(vivoRutina.id)}º en su categoría · Previsualización`
                      : "Sin puesto oficial: faltan notas"}
                  </p>
                )}
              </div>
              <div className="rounded-[28px] bg-[#171410] text-[#ddd2b8] p-7 text-center shadow-[0_16px_48px_rgba(0,0,0,0.25)] border border-[var(--line)]">
                {vivoMostrar.total && (
                  <>
                    <p className="text-[10px] font-extrabold tracking-[0.28em] uppercase text-[#e9b84f]">
                      Puntaje total
                    </p>
                    <p className="font-display gold-text text-[88px] leading-[0.85] mt-2 font-black tracking-[-0.04em]">
                      {vivoResultado ? vivoResultado.total.toFixed(2) + "%" : "—"}
                    </p>
                    <p className="text-[12px] font-bold text-[#a99c7e] mt-1">
                      {"Sobre 100 · "}
                      {vivoResultado?.judgeCount}
                      {" de "}
                      {vivoResultado?.requiredCount}
                      {" jueces"}
                    </p>
                  </>
                )}
                {vivoMostrar.breakdown && (
                  <div className="text-left mt-6 space-y-3">
                    {criterios.map((criterio) => (
                      <div key={criterio.id}>
                        <div className="flex justify-between text-[12px] font-bold">
                          <span className="text-[#ddd2b8]">{criterio.name}</span>
                          <span className="text-[#a99c7e]">
                            {vivoResultado?.breakdown[criterio.id]?.avg.toFixed(2)}
                            {" · "}
                            {Math.round(pesoPorcentual(criterio, criterios))} %
                          </span>
                        </div>
                        <div className="h-1.5 bg-[#2a2315] rounded-full overflow-hidden mt-1.5">
                          <div
                            className="h-full bg-[#e9b84f]"
                            style={{
                              width: `${(vivoResultado?.breakdown[criterio.id]?.normalized || 0) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {vivoMostrar.judges && (
                  <p className="text-[11px] text-[#a99c7e] mt-5 font-medium">
                    {"Jueces: "}
                    {(vivoResultado?.scoredJudges || []).map((juez) => juez.name).join(" · ")}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="py-24 text-center">
              <h2 className="font-display text-[36px] font-black tracking-tight">
                Aún no hay rutina publicada
              </h2>
              <p className="text-[#a99c7e] mt-2 text-[14px]">
                Publicala desde Organizador para verla en esta pantalla.
              </p>
              <button
                onClick={() => setPantalla("org")}
                className="mt-6 rounded-full btn-secondary px-7 py-3 font-bold text-[13px]"
              >
                Ir a Organizador
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
