import React from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { Check } from 'lucide-react';
import { Header, Hero } from './components/Experience';
import { Offers, FAQ, MobileCTA } from './components/Conversion';
import { Brand, Reveal, RevealTitle, SectionLabel } from './components/UI';

import { AppDemo } from './components/AppDemo';
import { CustomerFeedback } from './components/CustomerFeedback';
import { TutorialGallery } from './components/TutorialGallery';
import { ScrollFillText } from './components/ScrollFillText';
import { siteConfig } from './config';
import './style.css';

function Inspiration(){return <section className="clean-inspiration section-pad" id="experiencia"><Reveal><SectionLabel>Por dentro dos tutoriais</SectionLabel><RevealTitle text="Aprenda novas decorações." accent="No seu ritmo."/></Reveal><AppDemo/><TutorialGallery/></section>}
function Content(){return <section className="clean-content section-pad" id="conteudos"><Reveal><SectionLabel>Dentro da NailFlix</SectionLabel><RevealTitle text="Da inspiração" accent="à prática."/><ScrollFillText text="Referências, aprendizado e ferramentas reunidos para acompanhar o seu trabalho."/></Reveal><div className="clean-benefits">{[['Inspire-se e aprenda','Biblioteca de unhas por categorias e tutoriais em vídeo.','BÁSICO E PREMIUM'],['Pratique e combine','Fichas de treinamento para imprimir e guia de combinações de esmaltes.','PREMIUM'],['Valorize e divulgue','Calculadora de preços e templates editáveis no Canva.','PREMIUM']].map(([title,text,plan],i)=><Reveal key={title} delay={i*.08}><div><span>{plan}</span><h3>{title}</h3><ScrollFillText text={text}/></div></Reveal>)}</div></section>}
function Footer(){return <footer className="footer clean-footer"><a href="#inicio" aria-label="Voltar ao início"><Brand/></a><span><Check size={14}/> Pagamento único. Sem mensalidade.</span><a href={siteConfig.memberUrl} target="_blank" rel="noreferrer">Já sou aluna</a><div><span>© {new Date().getFullYear()} NailFlix — Nail Art Academy</span></div></footer>}
function App(){return <MotionConfig reducedMotion="user"><div className="clean-page"><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><Header/><main id="conteudo"><Hero/><Inspiration/><Content/><CustomerFeedback/><Offers/><FAQ/></main><Footer/><MobileCTA/></div></MotionConfig>}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);




