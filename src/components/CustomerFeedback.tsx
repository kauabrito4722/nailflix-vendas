import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Play } from 'lucide-react';
import { Modal, Reveal } from './UI';

const videoIds = [1, 2, 3, 4] as const;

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
  const drag = useRef<{ id: number; x: number; scrollLeft: number } | null>(null);
  const dragged = useRef(false);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    dragged.current = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, scrollLeft: event.currentTarget.scrollLeft };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const distance = event.clientX - start.x;
    if (!dragged.current && Math.abs(distance) < 6) return;
    const track = event.currentTarget;
    if (!dragged.current) {
      dragged.current = true;
      track.dataset.dragging = 'true';
      track.setPointerCapture(event.pointerId);
    }
    track.scrollLeft = start.scrollLeft - distance;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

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
      <p className="feedback-drag-hint" id="feedback-drag-hint">Arraste para os lados · Toque para ampliar</p>
      <div className="feedback-screenshots" role="region" aria-label="Carrossel de prints"
        aria-describedby="feedback-drag-hint" tabIndex={0}
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
        onPointerCancel={endDrag} onLostPointerCapture={endDrag}
        onPointerLeave={event => { if (!dragged.current) endDrag(event); }}
        onClickCapture={event => {
          if (dragged.current && event.detail > 0) event.stopPropagation();
        }}>
        {feedbackImages.map(image => (
          <button type="button" key={image.src} onClick={() => setExpanded(image)}
            aria-label={`Ampliar print: ${image.title}`}>
            <img src={image.src} alt={`Conversa sobre ${image.title.toLowerCase()}`} loading="lazy" draggable={false}/>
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
