import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ChevronDown, Plus, Minus, Menu, X, Layers3, ScanLine, MessageCircle, FileText, Box, MoveUpRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { QUICK_CATEGORIES } from '@/lib/catalog';
import FadeContent from './landing/FadeContent';
import ScrollExpand from './landing/ScrollExpand';
import Architecture from './landing/Architecture';
import './landing/landing.css';

// Each quadrant is an original material study. SVG crops the shared image without
// stretching it, retaining the current responsive card and dealer frame sizes.
const materialFrames: Record<string, [number, number]> = {
  cement: [0, 0], steel: [-1, 0], bricks: [0, -1], sand: [-1, -1],
};
function MaterialImage({ material, label }: { material: string; label: string }) {
  const [x, y] = materialFrames[material];
  return <svg className="ml-material-photo" viewBox="0 0 1 1" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
    <image href="/landing/materials.png" x={x} y={y} width="2" height="2" />
  </svg>;
}

const materials = [
  { name: 'Cement', note: 'The foundation of every great build.', visual: 'cement', tag: 'BIND / STRENGTH' },
  { name: 'Steel', note: 'Strength, from the inside out.', visual: 'steel', tag: 'REINFORCE / SUPPORT' },
  { name: 'Bricks', note: 'Bring your next space into shape.', visual: 'bricks', tag: 'STACK / STRUCTURE' },
  { name: 'Sand', note: 'The finer details start here.', visual: 'sand', tag: 'MIX / BUILD' },
];
const questions = [
  ['What is MATLYNX?', 'MATLYNX connects contractors with construction-material dealers. Browse material listings, compare listed rates, create an inquiry receipt, and speak directly with a dealer.'],
  ['Can I buy materials directly on MATLYNX?', 'MATLYNX does not collect payments or arrange delivery. Confirm the final price, stock, payment terms, and delivery directly with your chosen dealer.'],
  ['Are the listed prices final?', 'Listed rates help you compare options. Prices and availability can change, so confirm your requirements and the final quote with the dealer before purchasing.'],
  ['How do I list my materials?', 'Create an account, choose the dealer role, and complete your shop profile. You can then add materials, prices, and available quantities from your dealer dashboard.'],
];
export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openQuestion, setOpenQuestion] = useState<number | null>(0);
  if (isAuthenticated && user) return <Navigate to={user.role === 'dealer' ? '/dealer' : '/marketplace'} replace />;
  return <div className="matlynx-landing">
    <a href="#main" className="ml-skip">Skip to content</a>
    <header className="ml-header" onKeyDown={event => { if (event.key === 'Escape') setMenuOpen(false); }}>
      <Link to="/" className="ml-brand" aria-label="MATLYNX home"><img src="/logo-mark.png" alt="" />MATLYNX<span>®</span></Link>
      <nav id="landing-navigation" className={menuOpen ? 'ml-nav is-open' : 'ml-nav'} aria-label="Main navigation"><a href="#materials" onClick={() => setMenuOpen(false)}>Materials</a><a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a><a href="#dealers" onClick={() => setMenuOpen(false)}>For dealers</a></nav>
      <div className="ml-header-actions"><Link to="/login" className="ml-login">Log in</Link><Link to="/register" className="ml-button ml-button-small">Get started</Link><button className="ml-menu" aria-controls="landing-navigation" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button></div>
    </header>
    <main id="main">
      <section className="ml-hero" aria-labelledby="hero-title">
        <div className="ml-hero-copy">
          <FadeContent><p className="ml-eyebrow"><span className="ml-cross">+</span> CONSTRUCTION MATERIALS, CONNECTED</p></FadeContent>
          <FadeContent delay={100} blur><h1 id="hero-title">Your next build.<br /><span className="ml-serif">Starts here.</span></h1></FadeContent>
          <FadeContent delay={220}><p className="ml-hero-description">Cement. Steel. Everything in between. Compare local material rates and talk directly to the dealers who supply your site.</p><div className="ml-hero-buttons"><Link to="/login" className="ml-button">Explore materials <Box size={17} /></Link><a href="#how-it-works" className="ml-text-link">See how it works <ChevronDown size={16} /></a></div><div className="ml-hero-footnote"><span>BUILT FOR CONTRACTORS.</span><span>CONNECTED TO DEALERS.</span></div></FadeContent>
        </div>
        <Architecture />
        <div className="ml-hero-bottom"><span>THE RIGHT MATERIALS CHANGE EVERYTHING.</span><a href="#materials">Scroll to discover <ChevronDown size={15} /></a><span className="ml-coordinate">MATERIALS. PEOPLE. POSSIBILITIES.</span></div>
      </section>
      <div className="ml-principles" aria-label="Platform benefits"><span><ScanLine size={19} /> Compare listed prices</span><span><Layers3 size={19} /> Explore local materials</span><span><MessageCircle size={19} /> Speak to dealers directly</span></div>
      <section id="materials" className="ml-materials ml-section">
        <FadeContent blur><div className="ml-section-heading"><div><p className="ml-eyebrow">THE BUILDING BLOCKS</p><h2>The essentials.<br /><span className="ml-serif">Ready for your site.</span></h2></div><p>Everything starts with what you build with.<br />Find the essentials for your next project.</p></div></FadeContent>
        <div className="ml-material-grid">{materials.map((material, i) => <FadeContent key={material.name} delay={i * 140} className="ml-material-wrap"><Link to={`/marketplace?category=${encodeURIComponent(material.name)}`} className="ml-material-card"><div className="ml-material-art"><MaterialImage material={material.visual} label={material.name} /><span className="ml-material-tag">{material.tag}</span><span className="ml-round-plus"><Plus size={18} /></span></div><div className="ml-material-caption"><h3>{material.name}</h3><p>{material.note}</p></div></Link></FadeContent>)}</div>
        <div className="ml-more-materials"><span>AND EVERYTHING IN BETWEEN</span><div>{QUICK_CATEGORIES.filter(c => !materials.some(m => m.name === c.label)).map(item => <Link key={item.category} to={`/marketplace?category=${encodeURIComponent(item.category)}`}>{item.label}<Plus size={13} /></Link>)}</div></div>
      </section>
      <section className="ml-story" aria-label="Built on better connections">
        <ScrollExpand src="/landing/architecture.png" alt="Concrete pavilion with receding columns, exposed reinforcement and sculptural stairs" title="A stronger connection." scrollHint="SCROLL TO SEE THE BIGGER PICTURE" useWindowScroll startWidth={86} startHeight={74} startRadius={20} scrollDistance={0.8} holdDistance={0.2} mediaZoom={1.12} overlayScrim={0.65}>
          <p className="ml-eyebrow">FROM POSSIBILITY TO REALITY</p><h2>Behind every build,<br />there’s a <em>connection.</em></h2><p>The right material. The right dealer.<br />A better place to start.</p><Link to="/register" className="ml-button ml-button-white">Make your first connection</Link>
        </ScrollExpand>
      </section>
      <section id="how-it-works" className="ml-process ml-section">
        <FadeContent blur><div className="ml-section-heading"><div><p className="ml-eyebrow">LESS CHASING. MORE BUILDING.</p><h2>From looking<br />to <span className="ml-serif">let’s build.</span></h2></div><p>A clear path from finding a material<br />to starting a conversation.</p></div></FadeContent>
        <div className="ml-process-grid">{[{ Icon: ScanLine, title: 'Find your materials.', copy: 'Explore categories and compare listed rates from local dealers. See what fits your project.' }, { Icon: FileText, title: 'Get it on paper.', copy: 'Bring your material requirements together in an inquiry receipt. Keep the details in one place.' }, { Icon: MessageCircle, title: 'Talk to the source.', copy: 'Connect with your dealer on WhatsApp. Confirm the price, availability, and next steps directly.' }].map(({ Icon, title, copy }, i) => <FadeContent key={title} delay={i * 100}><article className="ml-process-step"><div className="ml-step-top"><Icon size={28} strokeWidth={1.3} /><span>0{i + 1}</span></div><h3>{title}</h3><p>{copy}</p></article></FadeContent>)}</div><p className="ml-process-note">Your connection starts here. Payments and delivery are arranged directly with your dealer.</p>
      </section>
      <section id="dealers" className="ml-dealers ml-section"><FadeContent className="ml-dealer-copy" blur><p className="ml-eyebrow">FOR THE PEOPLE WHO SUPPLY THE BUILD</p><h2>Stock the materials?<br /><span className="ml-serif">Meet your buyers.</span></h2><p>Put your shop where contractors are looking. List your materials, keep your rates up to date, and turn discovery into direct conversations.</p><Link to="/register" className="ml-button">Join as a dealer</Link><span className="ml-dealer-note">Choose “Dealer” when you create your account.</span></FadeContent><FadeContent className="ml-dealer-visual" delay={180}><figure className="ml-dealer-photo"><MaterialImage material="steel" label="Steel reinforcement bars ready for construction" /><figcaption>From your stockyard. To their next site.</figcaption></figure></FadeContent></section>
      <section className="ml-faq ml-section"><FadeContent><p className="ml-eyebrow">A FEW THINGS, MADE CLEAR.</p><h2>Good <span className="ml-serif">questions.</span></h2></FadeContent><div>{questions.map(([question, answer], i) => <div className="ml-faq-item" key={question}><h3><button id={`question-${i}`} aria-controls={`answer-${i}`} aria-expanded={openQuestion === i} onClick={() => setOpenQuestion(openQuestion === i ? null : i)}>{question}{openQuestion === i ? <Minus size={18} /> : <Plus size={18} />}</button></h3><div id={`answer-${i}`} role="region" aria-labelledby={`question-${i}`} hidden={openQuestion !== i}><p>{answer}</p></div></div>)}</div></section>
      <section className="ml-closing"><FadeContent blur><p className="ml-eyebrow">EVERY GREAT BUILD STARTS SOMEWHERE.</p><h2>Start with the<br /><span className="ml-serif">right connection.</span></h2><Link to="/login" className="ml-button ml-button-white">Explore MATLYNX</Link></FadeContent><div className="ml-closing-grid" aria-hidden="true" /></section>
    </main>
    <footer className="ml-footer"><div className="ml-footer-top"><Link to="/" className="ml-brand"><img src="/logo-mark.png" alt="" />MATLYNX<span>®</span></Link><p>Materials that build.<br />Connections that matter.</p><a href="#main">Back to top <MoveUpRight size={16} /></a></div><div className="ml-footer-bottom"><span>© {new Date().getFullYear()} MATLYNX</span><span>A connection platform. Payments & delivery handled by dealers.</span><span>BUILT FOR WHAT’S NEXT.</span></div></footer>
  </div>;
}
