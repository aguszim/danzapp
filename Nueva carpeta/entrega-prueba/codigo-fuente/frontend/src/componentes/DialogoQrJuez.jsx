// Muestra el enlace de un juez como código QR para escanearlo con la cámara de la tablet.
import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { generarPathQr } from "../qr.js";

export default function DialogoQrJuez({ nombre, enlace, onCerrar, nota }) {
  const imagen = useMemo(() => {
    try {
      return generarPathQr(enlace);
    } catch {
      return null;
    }
  }, [enlace]);
  useEffect(() => {
    const alPresionar = (e) => e.key === "Escape" && onCerrar();
    document.addEventListener("keydown", alPresionar);
    return () => document.removeEventListener("keydown", alPresionar);
  }, [onCerrar]);
  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`QR de ${nombre}`}
      onClick={(e) => e.target === e.currentTarget && onCerrar()}
    >
      <div className="w-full max-w-md rounded-[24px] bg-[#171410] p-6 sm:p-7 shadow-2xl border border-[#2a2315]">
        <div className="flex justify-between items-start gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-[22px] font-black tracking-tight text-[#ddd2b8] break-words">
              {nombre}
            </h2>
            <p className="text-[13px] text-[#a99c7e] mt-1 leading-[1.5]">
              Escaneá este código con la cámara de la tablet del juez.
            </p>
          </div>
          <button
            aria-label="Cerrar"
            onClick={onCerrar}
            className="p-2 rounded-full bg-[#2a2315] text-[#d8cdae] border border-[#2a2315] shrink-0"
          >
            <X size={16} />
          </button>
        </div>
        {imagen ? (
          <div className="mt-5 mx-auto w-full max-w-[320px] rounded-[16px] bg-white p-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox={`0 0 ${imagen.size} ${imagen.size}`}
              shapeRendering="crispEdges"
              className="block w-full h-auto"
            >
              <rect width={imagen.size} height={imagen.size} fill="#ffffff" />
              <path d={imagen.d} fill="#000000" />
            </svg>
          </div>
        ) : (
          <p className="text-[13px] text-[#a99c7e] mt-5">
            No se pudo generar el QR. Usá el botón Copiar link.
          </p>
        )}
        <code className="block w-full min-w-0 break-all bg-[#1a1711] text-[#d8cdae] border border-[#2a2315] rounded-[14px] px-3 py-2 text-[11px] mt-5">
          {enlace}
        </code>
        <p className="mt-2 text-[11px] leading-snug text-[#a99c7e]">
          {nota || "El código es personal: mostralo solo a este juez. La tablet debe estar en la misma red."}
        </p>
      </div>
    </div>,
    document.body,
  );
}
