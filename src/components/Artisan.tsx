import { Quote } from 'lucide-react';

const ARTISAN_IMAGE_URL = '/img/artesana.jpm.jpeg';

export default function Artisan() {
  return (
    <section id="artesana" className="scroll-mt-20 bg-linen-50 px-6 py-24 md:px-10 lg:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
        <div className="relative">
          <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-linen-200">
            <img
              src={ARTISAN_IMAGE_URL}
              alt="Manos de una artesana tejiendo en telar"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -right-4 hidden rounded-2xl bg-white p-6 shadow-xl shadow-ink-900/10 sm:block md:-right-8">
            <p className="font-display text-4xl font-semibold text-clay-600">Cajamarca</p>
            <p className="mt-1 text-xs uppercase tracking-widest text-ink-500">Tierra de tejedoras</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-clay-600">La artesana</p>
          <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">
            La mano detrás de <span className="italic text-clay-600">cada pieza</span>
          </h2>
          <p className="mt-6 text-base leading-relaxed text-ink-700">
            Rosa Tasilla Medina aprendió el telar desde niña, observando a las mujeres de su familia
            en las alturas de Cajamarca. Hoy transforma la lana y la fibra de llama en tejidos que
            conservan los motivos y las técnicas de su comunidad.
          </p>
          <p className="mt-4 text-base leading-relaxed text-ink-700">
            Cada centro de mesa, poncho o vincha se teje con paciencia, sin prisas y sin producción
            en serie. Es su forma de mantener viva una tradición y de compartirla con el mundo.
          </p>

          <figure className="mt-10 rounded-2xl border-l-2 border-clay-500 bg-linen-100 p-6">
            <Quote className="h-6 w-6 text-clay-500" />
            <blockquote className="mt-3 font-display text-2xl italic leading-snug text-ink-900">
              "Cada puntada lleva un pedazo de nuestra historia. Quiero que quien la lleve sienta
              Cajamarca."
            </blockquote>
            <figcaption className="mt-4 text-sm font-medium text-ink-700">Rosa Tasilla Medina, artesana</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
