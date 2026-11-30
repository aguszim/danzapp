// Confirmación antes de eliminar (o retirar) algo.
// confirmacionEliminar = { name, onConfirm, titulo?, detalle?, accion? }
import { useApp } from "../contexto.js";
export default function DialogoEliminar() {
  const { confirmacionEliminar, setConfirmacionEliminar } = useApp();
  const confirmarEliminacion = () => {
    const pendiente = confirmacionEliminar;
    setConfirmacionEliminar(null);
    pendiente?.onConfirm();
  };
  const titulo = confirmacionEliminar.titulo || `¿Querés eliminar ${confirmacionEliminar.name}?`;
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
    >
      <div className="w-full max-w-md rounded-[24px] bg-[#171410] p-6 sm:p-7 shadow-2xl border border-[#2a2315]">
        <h2 className="font-display text-[22px] font-black tracking-tight text-[#ddd2b8]">{titulo}</h2>
        <p className="text-[13px] text-[#a99c7e] mt-3 leading-[1.5]">
          {confirmacionEliminar.detalle || "Esta acción no se puede deshacer."}
        </p>
        <div className="flex gap-2 mt-6">
          <button
            onClick={() => setConfirmacionEliminar(null)}
            className="flex-1 rounded-full bg-[#2a2315] text-[#d8cdae] border border-[#2a2315] py-3 font-bold text-[13px]"
          >
            Cancelar
          </button>
          <button
            onClick={confirmarEliminacion}
            className="flex-1 rounded-full py-3 font-bold text-[13px] text-[#12100c] border border-transparent"
            style={{
              background: "linear-gradient(90deg,var(--bg-e9b84f),#e07a5f)",
            }}
          >
            {confirmacionEliminar.accion || "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}
