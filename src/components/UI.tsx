import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { checkoutUrl, Plan, trackCheckout } from '../config';
export function Brand(){return <span className="brand" aria-label="NailFlix — Nail Art Academy">NAIL<span>FLIX</span><small>NAIL ART ACADEMY</small></span>}
export function Reveal({children,className='',delay=0,spotlight=false}:React.PropsWithChildren<{className?:string;delay?:number;spotlight?:boolean}>){const reduced=useReducedMotion();return <motion.div className={`${className} ${spotlight?'pointer-glow':''}`} onPointerMove={spotlight?event=>{if(reduced||event.pointerType!=='mouse')return;const el=event.currentTarget;const box=el.getBoundingClientRect();el.style.setProperty('--glow-x',`${event.clientX-box.left}px`);el.style.setProperty('--glow-y',`${event.clientY-box.top}px`);el.dataset.glow='active'}:undefined} onPointerLeave={spotlight?event=>{delete event.currentTarget.dataset.glow}:undefined} initial={reduced?false:{opacity:0,y:36,scale:.985}} whileInView={{opacity:1,y:0,scale:1}} viewport={{once:true,amount:.12,margin:'0px 0px -48px 0px'}} transition={{duration:.68,delay:reduced?0:delay,ease:[.16,1,.3,1]}}>{children}</motion.div>}
export function SectionLabel({children,light=false}:React.PropsWithChildren<{light?:boolean}>){return <p className={`section-label ${light?'on-light':''}`}><span/>{children}</p>}
export function CheckoutButton({plan,children,className=''}:React.PropsWithChildren<{plan:Plan;className?:string}>){return <a className={`button ${className}`} href={checkoutUrl(plan)} onClick={()=>trackCheckout(plan)}>{children}</a>}
export function Modal({children,onClose,title}:React.PropsWithChildren<{onClose:()=>void;title:string}>){const ref=useRef<HTMLDivElement>(null);useEffect(()=>{const previous=document.activeElement as HTMLElement;const overflow=document.body.style.overflow;document.body.style.overflow='hidden';ref.current?.querySelector<HTMLButtonElement>('button')?.focus();const key=(event:KeyboardEvent)=>{if(event.key==='Escape')onClose();if(event.key==='Tab'){const els=Array.from(ref.current?.querySelectorAll<HTMLElement>('button,a[href],input,[tabindex="0"]')||[]);const first=els[0],last=els[els.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}};document.addEventListener('keydown',key);return()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',key);previous?.focus()}},[onClose]);return <div className="modal-backdrop" onClick={onClose}><div ref={ref} role="dialog" aria-modal="true" aria-label={title} className="modal" onClick={e=>e.stopPropagation()}><button onClick={onClose} aria-label="Fechar prévia" className="modal-close"><X size={22}/></button>{children}</div></div>}


// Inspirado no efeito 16 da vitrine Não Codei; adaptado ao movimento reduzido.
export function RevealTitle({ text, accent = '' }: { text: string; accent?: string }) {
 const reduced = useReducedMotion();
 const words = text.trim().split(/\s+/);
 const emphasis = accent.trim().split(/\s+/).filter(Boolean);
 return <motion.h2 initial={reduced?false:"hidden"} whileInView="visible" viewport={{once:true,amount:.2}} className="word-reveal-title" aria-label={`${text} ${accent}`.trim()}>
   <span aria-hidden="true">{words.map((word,i)=><span className="title-word-mask" key={`main-${i}`}><motion.span variants={{hidden:{y:'110%',opacity:0},visible:{y:0,opacity:1}}} transition={{duration:reduced?0:.65,delay:reduced?0:i*.065,ease:[.16,1,.3,1]}}>{word}</motion.span>{' '}</span>)}</span>
   {emphasis.length>0&&<em aria-hidden="true">{' '}{emphasis.map((word,i)=><span className="title-word-mask" key={`accent-${i}`}><motion.span variants={{hidden:{y:'110%',opacity:0},visible:{y:0,opacity:1}}} transition={{duration:reduced?0:.65,delay:reduced?0:(words.length+i)*.065,ease:[.16,1,.3,1]}}>{word}</motion.span>{' '}</span>)}</em>}
 </motion.h2>;
}
