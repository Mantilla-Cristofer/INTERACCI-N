import { Star } from 'lucide-react';

interface Testimonial {
  quote: string;
  name: string;
  location: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'El poncho llegó impecable y el tejido es mucho más fino de lo que imaginaba. Se nota el trabajo detrás de cada puntada.',
    name: 'Jhon M.',
    location: 'Cajamarca, Perù',
  },
  {
    quote:
      'Compré varias billeteras como regalo para mis amigos. Todos quedaron encantados y el proceso por WhatsApp fue muy claro.',
    name: 'Cristofer M.',
    location: 'Cajamarca, Perù',
  },
  {
    quote:
      'Los colores son vivos y naturales. Mi centro de mesa se ha convertido en la pieza favorita de mi casa.',
    name: 'Jhoselin C.',
    location: 'Cajamarca, Perù',
  },
];

export default function Testimonials() {
  return (
    <section id="testimonios" className="scroll-mt-20 bg-ink-900 px-6 py-24 text-linen-50 md:px-10 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-clay-100">Testimonios</p>
          <h2 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">
            Historias de quienes <span className="italic text-clay-100">nos visitan desde lejos</span>
          </h2>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-8 transition-all duration-500 hover:-translate-y-1 hover:bg-white/10"
            >
              <div className="flex gap-1 text-clay-100" aria-label="Calificación de 5 estrellas">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-6 flex-1 font-display text-xl italic leading-relaxed text-linen-100">
                "{testimonial.quote}"
              </blockquote>
              <figcaption className="mt-8 border-t border-white/10 pt-5">
                <p className="font-semibold text-white">{testimonial.name}</p>
                <p className="text-sm text-linen-300">{testimonial.location}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
