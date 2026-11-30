// Aviso flotante abajo de la pantalla.
import { Check } from "lucide-react";
import { useApp } from "../contexto.js";
export default function Aviso() {
  const { aviso } = useApp();
  return (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full bg-[#171410] text-[#ddd2b8] px-5 py-3 shadow-2xl font-bold text-[13px] whitespace-nowrap border border-[var(--line)]"
    >
      <Check className="text-[#e9b84f]" size={16} /> {aviso}
    </div>
  );
}
