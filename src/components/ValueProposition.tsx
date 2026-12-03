import { HandHeart, Package, Smartphone, Sprout, type LucideIcon } from 'lucide-react';

interface ValueCard {
  icon: LucideIcon;
  title: string;
  description: string;
}

const VALUE_CARDS: ValueCard[] = [
  {
    icon: HandHeart,
    title: 'Comercio justo',
    description:
      'Pagamos un precio justo a cada artesana por su tiempo y su oficio. Así, cada compra apoya directamente a las familias que tejen en Cajamarca.',
  },
  {
    icon: Sprout,
    title: 'Materia prima natural',
    description:
      'Trabajamos con lana y fibra de llama de origen andino, teñidas con colores naturales que respetan el entorno y la tradición.',
  },
  {
    icon: Package,
    title: 'Envíos cuidados',
    description:
      'Cada pieza se empaca a mano con papel y protección adecuados para que llegue intacta, tanto a tu ciudad como a otros países.',
  },
  {
    icon: Smartphone,
    title: 'Pago sencillo con Yape',
    description:
      'Pagas en segundos desde tu celular con Yape y confirmas tu pedido por WhatsApp. Sin cuentas ni trámites complicados.',
  },
];

export default function ValueProposition() {
  return (
    <section id="propuesta" className="scroll-mt-20 bg-linen-100 px-6 py-24 md:px-10 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-clay-600">Nuestra propuesta</p>
          <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">
            Calidad que se <span className="italic text-clay-600">siente</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-700">
            Elegir nuestras piezas significa elegir un oficio con historia, un proceso transparente y
            una experiencia de compra pensada para ti.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUE_CARDS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group rounded-2xl border border-linen-300 bg-linen-50 p-8 transition-all duration-500 hover:-translate-y-1 hover:border-clay-500/40 hover:shadow-lg hover:shadow-ink-900/5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-clay-50 text-clay-600 transition-colors duration-500 group-hover:bg-clay-500 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-6 text-2xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
