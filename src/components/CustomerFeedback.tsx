import { useCallback, useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { Modal, Reveal } from './UI';

const videoIds = [1, 2] as const;

const feedbackImages = [
  { src: '/images/nailflix-feedback-1.webp', title: 'Inspirações no atendimento' },
  { src: '/images/nailflix-feedback-2.webp', title: 'Guia de esmaltes e Kit Instagram' },
  { src: '/images/nailflix-feedback-3.webp', title: 'Primeira francesinha' },
] as const;

export function CustomerFeedback() {
  const [active, setActive] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<(typeof feedbackImages)[number] | null>(null);
  const closeImage = useCallback(() => setExpanded(null), []);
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
      <div className="feedback-screenshots">
        {feedbackImages.map(image => (
          <button type="button" key={image.src} onClick={() => setExpanded(image)}
            aria-label={`Ampliar print: ${image.title}`}>
            <img src={image.src} alt={`Conversa sobre ${image.title.toLowerCase()}`} loading="lazy"/>
          </button>
        ))}
      </div>
      {expanded && (
        <Modal onClose={closeImage} title={expanded.title}>
          <img className="tutorial-cover-expanded" src={expanded.src}
            alt={`Conversa sobre ${expanded.title.toLowerCase()}`}/>
        </Modal>
      )}
    </section>
  );
}
