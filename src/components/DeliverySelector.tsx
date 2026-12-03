import { Truck } from 'lucide-react';
import { DELIVERY_OPTIONS, PROVINCE_GROUPS, PROVINCES, type DeliverySelection } from '@/data/shipping';
import { Field, inputClass } from '@/components/FormField';
import { formatSoles } from '@/lib/format';

interface DeliverySelectorProps {
  value: DeliverySelection;
  onChange: (value: DeliverySelection) => void;
  error?: string;
}

export default function DeliverySelector({ value, onChange, error }: DeliverySelectorProps) {
  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Tipo de entrega" className="grid gap-3 sm:grid-cols-2">
        {DELIVERY_OPTIONS.map((option) => {
          const active = option.type === value.type;
          return (
            <button
              key={option.type}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange({ type: option.type, provinceId: option.type === 'provincia' ? value.provinceId : '' })}
              className={`flex flex-col gap-2 rounded-xl border p-5 text-left transition-all duration-300 ${
                active
                  ? 'border-clay-500 bg-clay-50/60 shadow-sm'
                  : 'border-linen-300 bg-white hover:border-clay-500/50'
              }`}
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                <Truck className={`h-4 w-4 ${active ? 'text-clay-600' : 'text-ink-500'}`} />
                {option.title}
              </span>
              <span className="text-xs leading-relaxed text-ink-700">{option.description}</span>
            </button>
          );
        })}
      </div>

      {value.type === 'provincia' && (
        <Field label="Provincia de destino" error={error}>
          <select
            value={value.provinceId}
            onChange={(event) => onChange({ type: 'provincia', provinceId: event.target.value })}
            className={inputClass(Boolean(error))}
          >
            <option value="">Selecciona una provincia</option>
            {PROVINCE_GROUPS.map((group) => (
              <optgroup key={group} label={group}>
                {PROVINCES.filter((province) => province.group === group).map((province) => (
                  <option key={province.id} value={province.id}>
                    {province.name} · envío {formatSoles(province.shippingFee)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
      )}
    </div>
  );
}
