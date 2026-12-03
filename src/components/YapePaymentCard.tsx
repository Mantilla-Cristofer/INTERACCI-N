import { useState } from 'react';
import { Smartphone } from 'lucide-react';
import { YAPE_HOLDER } from '@/data/business';
import { formatSoles } from '@/lib/format';

const YAPE_QR_URL = '/img/qr-yape.png';

interface YapePaymentCardProps {
  total: number;
}

export default function YapePaymentCard({ total }: YapePaymentCardProps) {
  const [qrFailed, setQrFailed] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl bg-ink-900 text-white shadow-xl shadow-ink-900/20">
      <div className="flex items-center justify-between px-6 pt-6">
        <div className="flex items-center gap-2 text-sm font-medium text-linen-200">
          <Smartphone className="h-4 w-4 text-clay-100" />
          Pago con Yape
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] uppercase tracking-widest text-linen-200">
          Paso 1
        </span>
      </div>

      <div className="px-6 pb-6 pt-5">
        <p className="text-xs uppercase tracking-widest text-linen-300">Monto a pagar</p>
        <p className="mt-1 font-display text-5xl font-semibold text-clay-100 tabular-nums">{formatSoles(total)}</p>

        <div className="mt-6 flex flex-col items-center gap-5 rounded-xl bg-white p-6 text-ink-900">
          {qrFailed ? (
            <div className="flex h-56 w-56 items-center justify-center rounded-lg bg-linen-100 px-4 text-center text-sm text-ink-700">
              Código QR no disponible en este momento.
            </div>
          ) : (
            <img
              src={YAPE_QR_URL}
              alt={`Código QR de Yape a nombre de ${YAPE_HOLDER}`}
              onError={() => setQrFailed(true)}
              className="w-full max-w-[240px] rounded-lg"
            />
          )}

          <div className="text-center">
            <p className="text-xs uppercase tracking-widest text-ink-500">Titular</p>
            <p className="mt-1 font-display text-2xl font-semibold">{YAPE_HOLDER}</p>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-linen-300">
          Escanea el código desde Yape por el monto exacto y guarda la captura del voucher para adjuntarla abajo.
        </p>
      </div>
    </div>
  );
}
