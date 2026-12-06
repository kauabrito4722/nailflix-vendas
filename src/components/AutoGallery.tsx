import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Calculator, Instagram, Play, Maximize2 } from 'lucide-react';
import { photos } from '../config';
import { Modal } from './UI';
import './AutoGallery.css';

type PreviewKind = 'photo' | 'video' | 'sheet' | 'palette' | 'calculator' | 'instagram';
const gallery: {name:string;type:PreviewKind;image:string;plan:string;description:string}[] = [
 {name:'Inspirações de unhas',type:'photo',image:photos.french,plan:'Básico e Premium',description:'Referências organizadas por categorias para encontrar novas ideias de decoração.'},
 {name:'Tutoriais em vídeo',type:'video',image:'/images/video-08.webp',plan:'Básico e Premium',description:'Capas reais dos tutoriais da NailFlix. Explore técnicas e volte aos detalhes no seu ritmo.'},
 {name:'Fichas de treinamento',type:'sheet',image:'/images/ficha-1.svg',plan:'Premium',description:'Uma página real da ficha de flores, com referências e exercícios progressivos em A4.'},
 {name:'Guia de esmaltes',type:'palette',image:photos.floral,plan:'Premium',description:'Rosa Antigo & Ouro Delicado: combinação do catálogo NailFlix para inspirar suas decorações.'},
 {name:'Calculadora de preços',type:'calculator',image:'',plan:'Premium',description:'Prévia demonstrativa. O exemplo considera R$ 50 em custos, taxas de 5% e margem de 20%.'},
 {name:'Kit Instagram',type:'instagram',image:photos.minimal,plan:'Premium',description:'Estudo visual demonstrativo de um post editável. Os materiais finais devem corresponder às coleções confirmadas no Canva.'},
 {name:'Nail Art delicada',type:'photo',image:photos.bridal,plan:'Básico e Premium',description:'Inspirações delicadas para diferentes estilos e ocasiões.'},
];
function Preview({item,expanded=false}:{item:typeof gallery[number];expanded?:boolean}){
 if(item.type==='sheet')return <div className="curated-paper"><img src={item.image} alt="Exercícios reais da ficha NailFlix: pétalas e flores" loading="lazy" draggable={false}/></div>;
 if(item.type==='video')return <div className="curated-video"><img src={item.image} alt="Capa real do tutorial de flores rosas" loading="lazy" draggable={false}/><div className="curated-video-shade"/><span className="curated-video-label">TUTORIAIS DE NAIL ART</span><span className="curated-play"><Play size={23} fill="currentColor"/></span><span className="curated-video-title">Observe o traço.<br/>Aprenda o detalhe.</span></div>;
 if(item.type==='palette')return <div className="curated-palette"><img src={item.image} alt="Decoração floral com rosa antigo e detalhes dourados" loading="lazy" draggable={false}/><div className="curated-palette-panel"><span>COMBINAÇÃO DO CATÁLOGO</span><strong>Rosa Antigo<br/>& Ouro Delicado</strong><div>{['#D8A2B2','#E8CFCB','#7A3E53','#D9A78B'].map(color=><i key={color} style={{background:color}}/>)}</div><small>Rosa Névoa · Nude Seda · Vinho Malva · Ouro Rosé</small></div></div>;
 if(item.type==='calculator')return <div className="curated-calculator"><div className="curated-tool-head"><Calculator size={21}/><span>NAILFLIX <small>CALCULADORA</small></span></div><span className="curated-tool-kicker">CADA DETALHE ENTRA NA CONTA</span><strong>Precifique com<br/>mais clareza.</strong><div className="curated-costs">{[['Materiais','R$ 12,00'],['Despesas','R$ 8,00'],['Mão de obra','R$ 30,00']].map(([name,value])=><div key={name}><span>{name}</span><b>{value}</b></div>)}</div><div className="curated-result"><span>PREÇO SUGERIDO NO EXEMPLO</span><strong>R$ 66,67</strong><div><span>Lucro estimado</span><b>R$ 13,33</b></div></div><small className="curated-disclaimer">Simulação · taxas 5% · margem 20%</small></div>;
 if(item.type==='instagram')return <div className="curated-instagram"><div className="curated-ig-top"><Instagram size={17}/><span>SEU STUDIO</span><span>•••</span></div><div className="curated-ig-post"><img src={item.image} alt="Fotografia de unhas em uma composição demonstrativa para Instagram" loading="lazy" draggable={false}/><div><span>BELEZA NOS DETALHES</span><strong>Um cuidado.<br/><em>A sua assinatura.</em></strong></div></div><div className="curated-ig-bottom"><span>Personalize no Canva</span><small>PRÉVIA ILUSTRATIVA</small></div></div>;
 return <div className={`curated-photo ${expanded?'expanded-photo':''}`}><img src={item.image} alt={item.name} loading="lazy" draggable={false}/></div>;
}
export function AutoGallery(){
 const stage=useRef<HTMLDivElement>(null);
 const phase=useRef(0);
 const drag=useRef({active:false,lastX:0,moved:0});
 const reduced=useReducedMotion();
 const [visible,setVisible]=useState(false);
 const [selected,setSelected]=useState<number|null>(null);
 const close=useCallback(()=>setSelected(null),[]);
 useEffect(()=>{const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));if(stage.current)observer.observe(stage.current);return()=>observer.disconnect()},[]);
 useEffect(()=>{
  const el=stage.current;if(!el||reduced)return;
  const cards=Array.from(el.querySelectorAll<HTMLElement>('.curated-card'));
  let width=el.clientWidth,height=el.clientHeight,frame=0,last=0;
  const resize=new ResizeObserver(()=>{width=el.clientWidth;height=el.clientHeight});resize.observe(el);
  const draw=(now:number)=>{
   const w=width<600?264:300,h=width<600?407:446,pitch=w+22,loop=pitch*cards.length;
   if(last&&visible&&!drag.current.active&&selected===null)phase.current+=Math.min(now-last,50)*.024;
   cards.forEach((card,i)=>{
    const x=((i*pitch-phase.current+loop/2)%loop+loop)%loop-loop/2;
    const n=Math.max(-1.3,Math.min(1.3,x/(width*.65)));
    const edge=Math.abs(n),scale=.96+.025*edge;
    card.style.width=w+'px';card.style.height=h+'px';
    card.style.transform=`translate3d(${width/2+x-w/2}px,${(height-h)/2-edge*8}px,0) perspective(2200px) rotateY(${-n*7}deg) scale(${scale})`;
    card.style.visibility=Math.abs(x)<width/2+w?'visible':'hidden';
   });last=now;
   if(visible)frame=requestAnimationFrame(draw);
  };
  frame=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(frame);resize.disconnect()};
 },[visible,reduced,selected]);
 return <div className="curated-gallery"><div ref={stage} className={`curated-stage ${reduced?'curated-manual':''}`} role="region" aria-label="Prévia dos conteúdos NailFlix" onPointerDown={e=>{if(reduced||e.button!==0)return;drag.current={active:true,lastX:e.clientX,moved:0}}} onPointerMove={e=>{if(!drag.current.active)return;const dx=e.clientX-drag.current.lastX;drag.current.moved+=Math.abs(dx);phase.current-=dx;drag.current.lastX=e.clientX;if(drag.current.moved>6)e.currentTarget.setPointerCapture(e.pointerId)}} onPointerUp={()=>{drag.current.active=false}} onPointerCancel={()=>{drag.current.active=false}} onKeyDown={e=>{if(e.key==='ArrowRight')phase.current+=180;if(e.key==='ArrowLeft')phase.current-=180}}>
 {(reduced?[0]:[0,1]).map(copy=>gallery.map((item,i)=><button type="button" className="curated-card" key={`${copy}-${item.name}`} aria-hidden={copy===1?true:undefined} tabIndex={copy===1?-1:0} aria-label={`Ampliar prévia: ${item.name}`} onClick={()=>{if(drag.current.moved<7)setSelected(i)}}><div className="curated-preview"><Preview item={item}/><span className="curated-zoom"><Maximize2 size={15}/></span></div><div className="curated-caption"><span>{item.plan}</span><strong>{item.name}</strong></div></button>))}
 </div><p className="curated-hint">Arraste para explorar · Toque em uma prévia para ampliar</p>
 {selected!==null&&<Modal onClose={close} title={gallery[selected].name}><div className="curated-expanded"><span className="curated-expanded-plan">{gallery[selected].plan}</span><h3>{gallery[selected].name}</h3><div className={`curated-expanded-preview kind-${gallery[selected].type}`}><Preview item={gallery[selected]} expanded/></div><p>{gallery[selected].description}</p></div></Modal>}
 </div>
}
