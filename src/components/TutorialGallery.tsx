import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Modal } from './UI';

const covers = [
  { file: '02-nailflix-studio', title: 'NailFlix Studio — prévia da área de membros' },
  { file: '01-xadrez-rosa', title: 'Xadrez rosa pastel com micro margaridas e degradê' },
  { file: '02-tecnicas-criativas', title: '6 técnicas criativas com alfinete e palito' },
  { file: '03-flores-rosas', title: 'Flores rosas com folhagem oliva e miolo dourado' },
  { file: '04-francesinha-amarela', title: 'Francesinha amarela manteiga com micro margaridas' },
  { file: '03-xadrez-rosa', title: 'Prévia da aula de xadrez rosa pastel' },
  { file: '04-abobora-outono', title: 'Abóbora minimalista de outono com traço preto' },
];

export function TutorialGallery() {
  const [selected, setSelected] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const drag = useRef({ active: false, startX: 0, startY: 0, lastX: 0, moved: false });
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const el = track.current;
    const group = el?.querySelector<HTMLElement>('.tutorial-cover-group');
    if (!el || !group || reduced) return;
    let frame = 0, last = 0, loopWidth = group.offsetWidth;
    const observer = new ResizeObserver(() => { loopWidth = group.offsetWidth; });
    observer.observe(group);
    const animate = (now: number) => {
      if (last && visible && selected === null && !drag.current.active) offset.current += Math.min(now - last, 50) * .032;
      if (loopWidth) {
        offset.current = ((offset.current % loopWidth) + loopWidth) % loopWidth;
        el.style.transform = `translate3d(${-offset.current}px,0,0)`;
      }
      last = now;
      if (visible) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [visible, reduced, selected]);
  const close = useCallback(() => setSelected(null), []);
  const endDrag = () => {
    drag.current.active = false;
    if (ref.current) ref.current.dataset.dragging = 'false';
  };
  return <>
    <div ref={ref} className={`tutorial-cover-carousel draggable-covers ${reduced ? 'tutorial-cover-manual' : ''}`} role="region" aria-label="Carrossel de imagens NailFlix" aria-describedby="gallery-drag-hint"
      onPointerDown={event => {
        if (reduced || event.button !== 0) return;
        drag.current = { active: true, startX: event.clientX, startY: event.clientY, lastX: event.clientX, moved: false };
      }}
      onPointerMove={event => {
        const state = drag.current;
        if (!state.active) return;
        const dx = event.clientX - state.startX, dy = event.clientY - state.startY;
        if (!state.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 7) { endDrag(); return; }
        if (!state.moved && Math.abs(dx) > 6) {
          state.moved = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.dataset.dragging = 'true';
        }
        if (state.moved) offset.current -= event.clientX - state.lastX;
        state.lastX = event.clientX;
      }}
      onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
      onKeyDown={event => {
        if (reduced) return;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          offset.current += event.key === 'ArrowRight' ? 260 : -260;
        }
      }}>
      <div className="tutorial-cover-track" ref={track} style={{ animation: 'none' }}>
        {(reduced ? [0] : [0,1,2]).map(copy => <div className="tutorial-cover-group" key={copy} aria-hidden={copy > 0 ? true : undefined}>
          {covers.map((cover, index) => <button key={cover.file} className="tutorial-cover" tabIndex={copy > 0 ? -1 : 0} onClick={event => { if (event.detail === 0 || !drag.current.moved) setSelected(index); }} aria-label={`Ampliar imagem: ${cover.title}`}>
            <img src={`/images/tutoriais/${cover.file}.webp`} alt={copy === 0 ? cover.title : ''} width="900" height="1200" loading="lazy" draggable={false}/>
          </button>)}
        </div>)}
      </div>
    </div>
    <p className="tutorial-drag-hint" id="gallery-drag-hint">Arraste para os lados · Toque para ampliar</p>
    {selected !== null && <Modal onClose={close} title={covers[selected].title}>
      <img className="tutorial-cover-expanded" src={`/images/tutoriais/${covers[selected].file}.webp`} alt={covers[selected].title}/>
    </Modal>}
  </>;
}
