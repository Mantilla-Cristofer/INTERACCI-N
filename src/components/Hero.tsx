const HERO_IMAGE_URL = 'https://hotelescajamarca.pe/wp-content/uploads/2018/01/cerro-santa-apolonia.jpg';

const STATS = [
  { value: '100%', label: 'Hecho a mano' },
  { value: 'Cajamarca', label: 'Origen andino' },
  { value: 'Justo', label: 'Precio a la artesana' },
];

export default function Hero() {
  return (
    <section id="inicio" className="relative h-screen min-h-[640px] overflow-hidden bg-ink-900">
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_IMAGE_URL})` }}
        role="img"
        aria-label="Cerro Santa Apolonia en Cajamarca"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-900/90 via-ink-900/70 to-ink-900/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-transparent to-ink-900/20" />

      <div className="relative z-10 flex h-full flex-col items-start justify-center px-6 pt-20 md:px-16 lg:px-24">
        <div className="max-w-2xl text-left">
          <p className="animate-fade-up inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-clay-50">
            <span className="h-px w-10 bg-clay-100" />
            Hecho a Mano · Comercio Justo
          </p>

          <h1 className="animate-fade-up mt-6 text-5xl font-semibold text-white sm:text-6xl lg:text-7xl" style={{ animationDelay: '150ms' }}>
            Arte hecho a mano,{' '}
            <span className="italic text-clay-100">historias que perduran</span>
          </h1>

          <p className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-linen-100 sm:text-lg" style={{ animationDelay: '300ms' }}>
            Tejidos y accesorios tradicionales de Cajamarca, creados con lana y fibra de llama por
            manos que conservan siglos de oficio. Cada pieza lleva consigo una historia.
          </p>

          <div className="animate-fade-up mt-10 flex flex-col gap-4 sm:flex-row" style={{ animationDelay: '450ms' }}>
            <a
              href="#catalogo"
              className="inline-flex items-center justify-center rounded-full bg-clay-500 px-8 py-3.5 text-sm font-semibold tracking-wide text-white shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-clay-600"
            >
              Explorar colecciones
            </a>
            <a
              href="#artesana"
              className="inline-flex items-center justify-center rounded-full border border-white/50 px-8 py-3.5 text-sm font-semibold tracking-wide text-white transition hover:-translate-y-0.5 hover:border-white hover:bg-white/10"
            >
              Conoce a la artesana
            </a>
          </div>

          <dl className="animate-fade-up mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-white/20 pt-8" style={{ animationDelay: '600ms' }}>
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dd className="font-display text-2xl font-semibold text-white sm:text-3xl">{stat.value}</dd>
                <dt className="mt-1 text-xs uppercase tracking-widest text-linen-300">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
