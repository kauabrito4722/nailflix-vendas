import { useRef, useState } from 'react';
import { Check, Play } from 'lucide-react';

export function AppDemo() {
  const [started, setStarted] = useState(false);
  const [error, setError] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  return <div className="app-demo">
    <div className="app-demo-copy">
      <span className="demo-eyebrow">VEJA A PLATAFORMA DE VERDADE</span>
      <h3>Veja por dentro.<br/><em>Antes de escolher.</em></h3>
      <p>Um passeio pela NailFlix: tutoriais, fichas de treinamento, combinações de esmaltes e materiais de consulta.</p>
      <ul>{['Tutoriais nos planos Básico e Premium', 'Fichas, guia de esmaltes e extras no Premium', 'Assista e explore no seu ritmo'].map(text => <li key={text}><Check size={17}/>{text}</li>)}</ul>
      <a href="#planos" className="text-link">Encontrar meu plano <span aria-hidden="true">↗</span></a>
    </div>
    <div className="app-demo-device">
      <video ref={video} src={started ? '/videos/nailflix-tour.mp4' : undefined} poster="/images/nailflix-tour-poster.webp" controls={started} muted playsInline preload={started ? "auto" : "none"} aria-label="Demonstração sem áudio: navegação da NailFlix e reprodução de um tutorial" onError={() => setError(true)} onLoadedData={() => { video.current?.play().catch(() => {}); }}/>
      {!started && <button className="demo-play" onClick={() => setStarted(true)} aria-label="Assistir à demonstração real da NailFlix"><span><Play size={25} fill="currentColor"/></span><b>Veja por dentro</b><small>24 segundos · sem áudio</small></button>}
      {error && <p className="demo-error" role="status">Não foi possível carregar a demonstração. <a href="/videos/nailflix-tour.mp4">Abrir vídeo</a></p>}
    </div>
  </div>;
}

