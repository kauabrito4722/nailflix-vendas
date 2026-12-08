import { useRef, useState } from 'react';
import { Play } from 'lucide-react';

export function AppDemo() {
  const [started, setStarted] = useState(false);
  const [error, setError] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  return <div className="app-demo app-demo-wide">
    <div className="app-demo-copy">
      <span className="demo-eyebrow">VEJA A PLATAFORMA DE VERDADE</span>
      <h3>Veja por dentro.<br/><em>Antes de escolher.</em></h3>
      <p>Explore a plataforma: inspirações, tutoriais e ferramentas para os seus atendimentos.</p>
      <p className="demo-plan-note">Tutoriais no Básico e no Premium. Fichas, guia de esmaltes, calculadora e Kit Instagram no Premium.</p>
      <a href="#planos" className="text-link">Encontrar meu plano <span aria-hidden="true">↗</span></a>
    </div>
    <div className="app-demo-device">
      <video ref={video} src={started ? '/videos/nailflix-desktop-tour.mp4' : undefined} poster="/images/nailflix-desktop-poster.webp" controls={started} muted playsInline preload={started ? "auto" : "none"} aria-label="Demonstração sem áudio da NailFlix: inspirações, tutoriais, materiais, calculadora e Kit Instagram" onError={() => setError(true)} onLoadedData={() => { video.current?.play().catch(() => {}); }}/>
      {!started && <button className="demo-play" onClick={() => setStarted(true)} aria-label="Assistir à demonstração real da NailFlix"><span><Play size={25} fill="currentColor"/></span><b>Veja por dentro</b><small>29 segundos · sem áudio</small></button>}
      {error && <p className="demo-error" role="status">Não foi possível carregar a demonstração. <a href="/videos/nailflix-desktop-tour.mp4">Abrir vídeo</a></p>}
    </div>
  </div>;
}
