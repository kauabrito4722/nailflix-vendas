import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { Reveal } from './UI';

const videoIds = [1, 2] as const;

const writtenFeedback = [
  {
    topic: 'Inspirações no atendimento',
    quote: 'Usei as inspirações do app hoje na mesa e a cliente escolheu na hora ✨',
  },
  {
    topic: 'Guia de esmaltes',
    quote: 'Comecei do zero e o guia de esmalte me salvou, agora sei qual cor usar em cada estação 💅',
  },
  {
    topic: 'Tutoriais na prática',
    quote: 'Oi! Consegui fazer a francesinha sozinha pela primeira vez 😻',
  },
] as const;

export function CustomerFeedback() {
  const [active, setActive] = useState<number | null>(null);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.location.hash === '#videos') {
      section.current?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  return (
    <section ref={section} className="illustrative-videos section-pad" id="videos" aria-labelledby="feedback-title">
      <Reveal>
        <h2 id="feedback-title">O que as alunas dizem</h2>
        <p>Relatos de quem usa a NailFlix.</p>
      </Reveal>
      <div className="illustrative-grid">
        {videoIds.map((id) => {
          const poster = `/images/nailflix-depoimento-${id}.webp`;
          const title = `Depoimento em vídeo ${id}`;
          return (
            <figure className="illustrative-card" key={id}>
              <div className="illustrative-frame">
                {active === id ? (
                  <video
                    aria-label={title}
                    src={`/videos/nailflix-depoimento-${id}.mp4`}
                    poster={poster}
                    controls
                    playsInline
                    autoPlay
                  >
                    <track kind="captions" src={`/videos/nailflix-depoimento-${id}.vtt`} srcLang="pt-BR" label="Português" default/>
                  </video>
                ) : (
                  <button type="button" onClick={() => setActive(id)} aria-label={`Reproduzir ${title.toLowerCase()}`}>
                    <img src={poster} alt="" width={360} height={640} loading="lazy"/>
                    <span className="illustrative-play" aria-hidden="true"><Play size={22} fill="currentColor"/></span>
                  </button>
                )}
              </div>
              <figcaption>{title} <span>10 s</span></figcaption>
            </figure>
          );
        })}
      </div>
      <div className="written-feedback">
        {writtenFeedback.map(({ topic, quote }) => (
          <figure className="written-feedback-card" key={topic}>
            <figcaption>{topic}</figcaption>
            <blockquote>“{quote}”</blockquote>
          </figure>
        ))}
      </div>
    </section>
  );
}
