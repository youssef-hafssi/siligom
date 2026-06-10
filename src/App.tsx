import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowRight, Menu, X, Phone, Mail, MapPin, ChevronDown,
  ChevronUp, CheckCircle, Settings, Zap, Shield, Wrench,
  Car, Clock, Star, Award, Users, TrendingUp, ChevronLeft, ChevronRight
} from 'lucide-react';

// ─── Cursor ────────────────────────────────────────────────────────────────
function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const ringPos = useRef({ x: 0, y: 0 });
  const raf = useRef<number>(0);

  useEffect(() => {
    const onMove = (e: MouseEvent) => { pos.current = { x: e.clientX, y: e.clientY }; };
    const onEnter = () => ring.current?.classList.add('expanded');
    const onLeave = () => ring.current?.classList.remove('expanded');

    window.addEventListener('mousemove', onMove);
    document.querySelectorAll('a,button,.service-card,.btn-white,.btn-ghost,.btn-gold,[data-hover]')
      .forEach(el => { el.addEventListener('mouseenter', onEnter); el.addEventListener('mouseleave', onLeave); });

    const tick = () => {
      if (dot.current) {
        dot.current.style.left = pos.current.x + 'px';
        dot.current.style.top = pos.current.y + 'px';
      }
      ringPos.current.x += (pos.current.x - ringPos.current.x) * 0.14;
      ringPos.current.y += (pos.current.y - ringPos.current.y) * 0.14;
      if (ring.current) {
        ring.current.style.left = ringPos.current.x + 'px';
        ring.current.style.top = ringPos.current.y + 'px';
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf.current); };
  }, []);

  return (
    <>
      <div ref={dot} className="cursor-dot" />
      <div ref={ring} className="cursor-ring" />
    </>
  );
}

// ─── Progress Bar ──────────────────────────────────────────────────────────
function ProgressBar() {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const pct = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100;
      setWidth(pct);
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <div className="progress-bar" style={{ width: `${width}%` }} />;
}

// ─── Reveal hook ───────────────────────────────────────────────────────────
function useReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); } }),
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal,.reveal-left,.reveal-right,.reveal-scale,.stagger-children')
      .forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

// ─── Parallax hook ─────────────────────────────────────────────────────────
function useParallax(ref: React.RefObject<HTMLElement | null>, speed = 0.3) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
      el.style.transform = `translateY(${offset}px)`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [ref, speed]);
}

// ─── Counter ───────────────────────────────────────────────────────────────
function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        observer.disconnect();
        let start = 0;
        const dur = 1800;
        const step = (ts: number, startTs?: number) => {
          if (!startTs) startTs = ts;
          const progress = Math.min((ts - startTs) / dur, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setVal(Math.round(eased * to));
          if (progress < 1) requestAnimationFrame((t) => step(t, startTs));
        };
        requestAnimationFrame((t) => step(t));
      }
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

// ─── Navbar ────────────────────────────────────────────────────────────────
const navLinks = [
  { label: 'Mécanique', items: ['Moteur & Distribution', 'Transmission', 'Suspension', 'Systèmes Antipollution'] },
  { label: 'Freinage', items: ['Plaquettes de frein', 'Disques', 'Liquide de frein', 'ABS & ESP'] },
  { label: 'Électronique', items: ['Diagnostic Auto', 'Batterie', 'Alternateur', 'Démarreur'] },
  { label: 'Carrosserie', items: ['Réparation', 'Peinture', 'Débosselage', 'Vitrage'] },
  { label: 'Produits', items: ['Lubrifiants', 'Filtration', 'Freinage', 'Pièces moteur', 'Électricité'] },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'nav-solid' : ''}`}>
        <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <a href="#" className="flex items-center gap-3 group cursor-none">
              <div className="w-8 h-8 border border-white/60 flex items-center justify-center group-hover:border-white transition-colors duration-300">
                <span className="text-white text-xs font-bold tracking-widest">S</span>
              </div>
              <span className="text-white text-sm font-semibold tracking-[0.18em] uppercase">Siligom</span>
            </a>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <div
                  key={link.label}
                  className="nav-item relative"
                  onMouseEnter={() => setActiveDropdown(link.label)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <button className="flex items-center gap-1 text-white/70 hover:text-white text-xs tracking-widest uppercase transition-colors duration-200 cursor-none py-2">
                    {link.label}
                    <ChevronDown size={10} className="mt-0.5" />
                  </button>
                  <div className={`nav-dropdown absolute top-full left-0 mt-1 bg-[#111] border border-white/10 min-w-[200px] ${activeDropdown === link.label ? 'opacity-100 pointer-events-auto translate-y-0' : 'opacity-0 pointer-events-none translate-y-2'} transition-all duration-250`}>
                    {link.items.map(item => (
                      <a key={item} href="#" className="block px-5 py-3 text-xs text-white/60 hover:text-white hover:bg-white/5 tracking-wider transition-all duration-150 cursor-none">
                        {item}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="hidden lg:flex items-center gap-5">
              <a href="tel:+212522000000" className="flex items-center gap-2 text-white/60 hover:text-white text-xs tracking-wider transition-colors duration-200 cursor-none underline-hover">
                <Phone size={13} />
                +212 5 22 00 00 00
              </a>
              <a href="#contact" className="btn-white text-xs">
                Rendez-vous <ArrowRight size={13} />
              </a>
            </div>

            {/* Mobile toggle */}
            <button
              className="lg:hidden text-white cursor-none"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <div className={`mobile-menu fixed inset-y-0 right-0 w-full max-w-sm bg-[#0a0a0a] z-40 pt-24 px-8 ${menuOpen ? 'open' : ''}`}>
        <div className="flex flex-col gap-1">
          {navLinks.map(link => (
            <div key={link.label}>
              <p className="text-white/40 text-[10px] tracking-[0.2em] uppercase pt-6 pb-2">{link.label}</p>
              {link.items.map(item => (
                <a key={item} href="#" className="block py-2 text-sm text-white/70 hover:text-white underline-hover transition-colors duration-200 cursor-none" onClick={() => setMenuOpen(false)}>
                  {item}
                </a>
              ))}
            </div>
          ))}
          <a href="#contact" className="btn-white mt-8 justify-center" onClick={() => setMenuOpen(false)}>
            Prendre rendez-vous <ArrowRight size={13} />
          </a>
        </div>
      </div>
      {menuOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setMenuOpen(false)} />}
    </>
  );
}

// ─── Hero ──────────────────────────────────────────────────────────────────
function Hero() {
  const bgRef = useRef<HTMLDivElement>(null);
  useParallax(bgRef as React.RefObject<HTMLElement>, 0.18);

  return (
    <section className="relative h-screen min-h-[700px] overflow-hidden bg-[#0a0a0a]">
      {/* Background image */}
      <div ref={bgRef} className="absolute inset-0 will-change-transform">
        <div className="absolute inset-0 hero-image-animate img-container" style={{ height: '110%', top: '-5%' }}>
          <img
            src="https://images.pexels.com/photos/3806288/pexels-photo-3806288.jpeg?auto=compress&cs=tinysrgb&w=1920&q=80"
            alt="Auto repair workshop"
            className="w-full h-full object-cover"
            style={{ transform: 'none' }}
          />
        </div>
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-end pb-20 lg:pb-28 max-w-screen-xl mx-auto px-6 lg:px-12">
        <div className="max-w-2xl">
          <p className="hero-text-1 text-[10px] tracking-[0.3em] text-white/50 uppercase mb-6">
            Casablanca — Spécialiste Automobile depuis 1998
          </p>
          <h1 className="serif text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-light leading-[1.02] tracking-[-0.02em] text-white mb-8">
            <span className="hero-text-2 block">L'Expert</span>
            <span className="hero-text-3 block italic text-white/80">Boîte Automatique</span>
            <span className="hero-text-4 block">&amp; Entretien Auto</span>
          </h1>
          <div className="hero-text-4 flex flex-col sm:flex-row gap-4 mt-10">
            <a href="#contact" className="btn-white">
              Prendre Rendez-vous <ArrowRight size={14} />
            </a>
            <a href="#services" className="btn-ghost">
              Nos Prestations <ArrowRight size={14} />
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="hero-text-4 mt-16 pt-8 border-t border-white/10 flex flex-wrap gap-8 lg:gap-16">
          {[
            { label: 'Années d\'expérience', value: '26+' },
            { label: 'Points de vente', value: '300+' },
            { label: 'Clients satisfaits', value: '50k+' },
            { label: 'Marques traitées', value: 'Toutes' },
          ].map(s => (
            <div key={s.label}>
              <div className="text-white text-xl font-light tracking-tight">{s.value}</div>
              <div className="text-white/40 text-[10px] tracking-widest uppercase mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 right-10 lg:right-14 flex flex-col items-center gap-2 z-10">
        <div className="w-px h-12 bg-gradient-to-b from-transparent to-white/40" />
        <span className="text-white/30 text-[9px] tracking-[0.25em] uppercase rotate-90 mt-1">Scroll</span>
      </div>
    </section>
  );
}

// ─── Marquee ───────────────────────────────────────────────────────────────
function Marquee() {
  const items = ['Boîte Automatique', 'Vidange Moteur', 'Freinage', 'Diagnostic Électronique', 'Carrosserie', 'Suspension', 'Climatisation', 'Distribution'];
  const doubled = [...items, ...items];
  return (
    <div className="bg-[#111] border-y border-white/8 py-4 overflow-hidden">
      <div className="marquee-inner">
        {doubled.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-4 px-8">
            <span className="text-[10px] tracking-[0.22em] uppercase text-white/50">{item}</span>
            <span className="text-gold text-xs">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Services ──────────────────────────────────────────────────────────────
const services = [
  {
    title: 'Boîte Automatique',
    subtitle: 'Diagnostic & réparation',
    desc: 'Notre spécialité depuis 1998. Révision, réparation et remplacement de boîtes automatiques toutes marques.',
    img: 'https://images.pexels.com/photos/4489732/pexels-photo-4489732.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    tag: 'Expertise',
  },
  {
    title: 'Vidange & Entretien',
    subtitle: 'Sur mesure',
    desc: 'Vidange moteur avec l\'huile adaptée à votre véhicule. Filtres, liquides, contrôles complets.',
    img: 'https://images.pexels.com/photos/3806268/pexels-photo-3806268.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    tag: 'Entretien',
  },
  {
    title: 'Freinage',
    subtitle: 'Plaquettes & disques',
    desc: 'Remplacement et réglage de tous les éléments du système de freinage pour votre sécurité.',
    img: 'https://images.pexels.com/photos/3807386/pexels-photo-3807386.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    tag: 'Sécurité',
  },
  {
    title: 'Diagnostic Électronique',
    subtitle: 'Haute précision',
    desc: 'Lecture et effacement des codes défaut, analyse complète des systèmes électroniques embarqués.',
    img: 'https://images.pexels.com/photos/3807517/pexels-photo-3807517.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    tag: 'Technologie',
  },
  {
    title: 'Carrosserie & Tôlerie',
    subtitle: 'Réparation & peinture',
    desc: 'Remise en état carrosserie, débosselage, peinture teintée et traitement antirouille.',
    img: 'https://images.pexels.com/photos/4489748/pexels-photo-4489748.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    tag: 'Esthétique',
  },
  {
    title: 'Suspension & Direction',
    subtitle: 'Confort & tenue de route',
    desc: 'Amortisseurs, rotules, triangles et géométrie — tout pour un comportement routier optimal.',
    img: 'https://images.pexels.com/photos/2244746/pexels-photo-2244746.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    tag: 'Confort',
  },
];

function Services() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section id="services" className="bg-[#0a0a0a] pt-24 pb-0">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-16">
          <div className="reveal">
            <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase mb-4">Nos Prestations</p>
            <h2 className="serif text-4xl lg:text-5xl xl:text-6xl font-light leading-tight tracking-tight text-white">
              Un service complet<br />
              <span className="italic text-white/70">pour votre véhicule</span>
            </h2>
          </div>
          <div className="reveal-right lg:max-w-xs">
            <p className="text-sm text-white/50 leading-relaxed mb-6">
              De la boîte automatique à la carrosserie, nos techniciens certifiés prennent en charge toutes les interventions avec précision.
            </p>
            <a href="#contact" className="btn-ghost">
              Demander un devis <ArrowRight size={13} />
            </a>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
        <div className="stagger-children grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/8">
          {services.map((s, i) => (
            <div
              key={i}
              className="service-card group bg-[#0a0a0a]"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <div className="relative h-64 overflow-hidden">
                <div className="card-bg absolute inset-0">
                  <img src={s.img} alt={s.title} className="w-full h-full object-cover" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <span className="absolute top-4 left-4 text-[9px] tracking-[0.2em] uppercase text-white/60 border border-white/20 px-2.5 py-1">
                  {s.tag}
                </span>
              </div>
              <div className="p-6">
                <p className="text-[10px] tracking-widest text-white/40 uppercase mb-2">{s.subtitle}</p>
                <h3 className="serif text-xl font-light text-white mb-3 group-hover:text-white/90 transition-colors">{s.title}</h3>
                <p className="text-xs text-white/50 leading-relaxed mb-5">{s.desc}</p>
                <a href="#contact" className="inline-flex items-center gap-2 text-xs text-white/60 hover:text-white transition-colors duration-200 underline-hover cursor-none group/link">
                  En savoir plus
                  <ArrowRight size={12} className={`transition-transform duration-300 ${hovered === i ? 'translate-x-1' : ''}`} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── About / Story ─────────────────────────────────────────────────────────
function About() {
  const imgRef = useRef<HTMLDivElement>(null);
  useParallax(imgRef as React.RefObject<HTMLElement>, 0.15);

  return (
    <section id="about" className="bg-[#0f0f0f] py-28 overflow-hidden">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Image */}
          <div className="reveal-left order-2 lg:order-1">
            <div className="relative">
              <div className="img-container aspect-[4/5] bg-[#1a1a1a]" ref={imgRef}>
                <img
                  src="https://images.pexels.com/photos/3807277/pexels-photo-3807277.jpeg?auto=compress&cs=tinysrgb&w=900&q=80"
                  alt="Siligom workshop"
                  className="w-full h-full object-cover will-change-transform"
                />
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-6 -right-6 lg:-right-10 bg-[#c9a84c] text-black p-6 lg:p-8">
                <div className="text-3xl lg:text-4xl font-light serif">26</div>
                <div className="text-[10px] tracking-widest uppercase font-semibold mt-1">Ans<br />d'Expertise</div>
              </div>
              {/* Accent line */}
              <div className="absolute -top-4 -left-4 w-24 h-px bg-white/20" />
              <div className="absolute -top-4 -left-4 w-px h-24 bg-white/20" />
            </div>
          </div>

          {/* Content */}
          <div className="order-1 lg:order-2">
            <div className="reveal">
              <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase mb-6">Notre Histoire</p>
              <h2 className="serif text-4xl lg:text-5xl font-light leading-tight tracking-tight text-white mb-8">
                L'expert de confiance<br />
                <span className="italic text-white/70">depuis 1998</span>
              </h2>
              <p className="text-sm text-white/55 leading-relaxed mb-6">
                Siligom est un réseau national de près de 300 points de vente en France et 7 au Maroc, spécialisés dans l'univers de la boîte à vitesse automatique et de l'entretien automobile.
              </p>
              <p className="text-sm text-white/55 leading-relaxed mb-10">
                Notre spécialité : l'entretien automobile, la mécanique, le diagnostic et la réparation de tous types de boîtes automatiques. Un entretien régulier est essentiel pour garantir la longévité et les performances de votre véhicule.
              </p>
            </div>

            <div className="stagger-children grid grid-cols-2 gap-6 mb-10">
              {[
                { icon: <Award size={18} />, label: 'Réseau certifié', sub: 'Standards européens' },
                { icon: <Users size={18} />, label: 'Équipe experte', sub: 'Techniciens certifiés' },
                { icon: <Settings size={18} />, label: 'Équipement récent', sub: 'Diagnostic haute précision' },
                { icon: <Shield size={18} />, label: 'Garantie travaux', sub: 'Pièces d\'origine' },
              ].map((f, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="text-gold mt-0.5 shrink-0">{f.icon}</div>
                  <div>
                    <div className="text-sm font-medium text-white">{f.label}</div>
                    <div className="text-xs text-white/40 mt-0.5">{f.sub}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="reveal">
              <a href="#contact" className="btn-white">
                Prendre rendez-vous <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Stats ─────────────────────────────────────────────────────────────────
function Stats() {
  const stats = [
    { value: 26, suffix: '+', label: "Années d'expérience" },
    { value: 300, suffix: '+', label: 'Points de vente France & Maroc' },
    { value: 50, suffix: 'k+', label: 'Clients satisfaits' },
    { value: 7, suffix: '', label: 'Centres au Maroc' },
  ];

  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
        <div className="stagger-children grid grid-cols-2 lg:grid-cols-4 gap-px bg-black/10">
          {stats.map((s, i) => (
            <div key={i} className="bg-white py-10 px-8 text-center">
              <div className="stat-number text-black mb-3">
                <Counter to={s.value} suffix={s.suffix} />
              </div>
              <p className="text-black/50 text-[10px] tracking-[0.18em] uppercase">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Promos / Offers ────────────────────────────────────────────────────────
function Offers() {
  const offers = [
    {
      tag: 'Promo',
      title: 'Vidange Boîte Automatique',
      price: '1 499',
      was: '2 500',
      unit: 'MAD',
      img: 'https://images.pexels.com/photos/4489730/pexels-photo-4489730.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    },
    {
      tag: 'Offre',
      title: 'Vidange Moteur Complète',
      price: '399',
      was: '700',
      unit: 'MAD',
      img: 'https://images.pexels.com/photos/3806268/pexels-photo-3806268.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    },
    {
      tag: 'Remise',
      title: 'Plaquettes de Frein',
      price: '-15%',
      was: '',
      unit: 'Réduction',
      img: 'https://images.pexels.com/photos/3807386/pexels-photo-3807386.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    },
  ];

  return (
    <section id="offers" className="bg-[#0a0a0a] py-24 lg:py-32">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-16">
          <div className="reveal">
            <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase mb-4">Offres Spéciales</p>
            <h2 className="serif text-4xl lg:text-5xl font-light tracking-tight text-white">
              Promotions <span className="italic text-white/70">du moment</span>
            </h2>
          </div>
          <div className="reveal-right">
            <a href="#contact" className="btn-ghost">
              Toutes les offres <ArrowRight size={13} />
            </a>
          </div>
        </div>

        <div className="stagger-children grid grid-cols-1 md:grid-cols-3 gap-px bg-white/8">
          {offers.map((o, i) => (
            <div key={i} className="service-card group bg-[#0a0a0a]">
              <div className="img-container aspect-[16/9]">
                <img src={o.img} alt={o.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 border-t border-white/8">
                <span className="text-[9px] tracking-[0.2em] uppercase text-gold border border-gold/40 px-2 py-0.5">{o.tag}</span>
                <h3 className="serif text-lg font-light text-white mt-3 mb-4">{o.title}</h3>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-light text-white">{o.price}</span>
                  <span className="text-sm text-white/40">{o.unit}</span>
                  {o.was && <span className="text-xs text-white/30 line-through ml-auto">Au lieu de {o.was} MAD</span>}
                </div>
                <a href="#contact" className="btn-white w-full justify-center mt-5">
                  Profiter <ArrowRight size={13} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Products Carousel ─────────────────────────────────────────────────────
const products = [
  {
    name: 'Huile Boîte Automatique',
    category: 'Lubrifiants',
    desc: 'Huile ATF spécifique pour chaque type de boîte automatique. Garantie performance et longévité.',
    img: 'https://images.pexels.com/photos/620335/pexels-photo-620335.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    badge: 'Best-seller',
  },
  {
    name: 'Filtre à Huile Moteur',
    category: 'Filtration',
    desc: 'Filtres d\'origine et équivalent OEM pour un moteur propre et protégé.',
    img: 'https://images.pexels.com/photos/1624895/pexels-photo-1624895.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    badge: '',
  },
  {
    name: 'Plaquettes de Frein Céramique',
    category: 'Freinage',
    desc: 'Plaquettes haute performance pour un freinage silencieux et efficace.',
    img: 'https://images.pexels.com/photos/3807386/pexels-photo-3807386.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    badge: 'Promo',
  },
  {
    name: 'Kit de Distribution',
    category: 'Moteur',
    desc: 'Kit complet courroie + galets + pompe à eau pour un remplacement fiable.',
    img: 'https://images.pexels.com/photos/4489732/pexels-photo-4489732.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    badge: '',
  },
  {
    name: 'Batterie Auto 12V',
    category: 'Électricité',
    desc: 'Batteries de démarrage haute capacité adaptées à tous les véhicules.',
    img: 'https://images.pexels.com/photos/414645/pexels-photo-414645.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    badge: 'Nouveau',
  },
  {
    name: 'Amortisseur Arrière',
    category: 'Suspension',
    desc: 'Amortisseurs gaz pour confort et tenue de route optimales.',
    img: 'https://images.pexels.com/photos/2244746/pexels-photo-2244746.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    badge: '',
  },
  {
    name: 'Liquide de Refroidissement',
    category: 'Lubrifiants',
    desc: 'Antigel longue durée compatible tous moteurs. Protection -35°C.',
    img: 'https://images.pexels.com/photos/3806268/pexels-photo-3806268.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    badge: '',
  },
  {
    name: 'Filtre Habitacle',
    category: 'Filtration',
    desc: 'Filtre anti-pollen et anti-odeurs pour un habitacle sain.',
    img: 'https://images.pexels.com/photos/3807517/pexels-photo-3807517.jpeg?auto=compress&cs=tinysrgb&w=800&q=80',
    badge: '',
  },
];

function Products() {
  const [index, setIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const [cardWidth, setCardWidth] = useState(340);
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(3);

  useEffect(() => {
    const measure = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.offsetWidth;
      const count = w < 640 ? 1 : w < 1024 ? 2 : 3;
      setVisibleCount(count);
      setCardWidth((w - (count - 1)) / count);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const maxIndex = Math.max(0, products.length - visibleCount);

  const slide = (dir: number) => {
    setIndex(prev => Math.max(0, Math.min(prev + dir, maxIndex)));
  };

  const goTo = (i: number) => {
    setIndex(Math.max(0, Math.min(i, maxIndex)));
  };

  return (
    <section id="products" className="bg-[#0a0a0a] py-24 lg:py-32 overflow-hidden">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12">
          <div className="reveal">
            <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase mb-4">Boutique</p>
            <h2 className="serif text-4xl lg:text-5xl xl:text-6xl font-light leading-tight tracking-tight text-white">
              Nos Produits<span className="italic text-white/70"> & Pièces</span>
            </h2>
          </div>
          <div className="reveal-right flex items-center gap-4">
            <button className="carousel-arrow" onClick={() => slide(-1)} disabled={index === 0} style={index === 0 ? { opacity: 0.3, pointerEvents: 'none' } : {}}>
              <ChevronLeft size={18} />
            </button>
            <button className="carousel-arrow" onClick={() => slide(1)} disabled={index === maxIndex} style={index === maxIndex ? { opacity: 0.3, pointerEvents: 'none' } : {}}>
              <ChevronRight size={18} />
            </button>
            <span className="text-xs text-white/30 tracking-wider ml-2">
              {index + 1}–{Math.min(index + visibleCount, products.length)} / {products.length}
            </span>
          </div>
        </div>
      </div>

      {/* Carousel */}
      <div ref={containerRef} className="max-w-screen-xl mx-auto px-6 lg:px-12 overflow-hidden">
        <div
          ref={trackRef}
          className="carousel-track"
          style={{ transform: `translateX(-${index * (cardWidth + 1)}px)` }}
        >
          {products.map((p, i) => (
            <div
              key={i}
              className="carousel-card"
              style={{ width: cardWidth }}
            >
              <div className="relative h-72 lg:h-80 overflow-hidden">
                <img
                  src={p.img}
                  alt={p.name}
                  className="carousel-img w-full h-full object-cover"
                />
                <div className="carousel-overlay" />
                {p.badge && (
                  <span className="absolute top-4 left-4 text-[9px] tracking-[0.2em] uppercase text-gold border border-gold/40 px-2.5 py-1 z-10">
                    {p.badge}
                  </span>
                )}
              </div>
              <div className="carousel-content">
                <p className="text-[10px] tracking-widest text-white/40 uppercase mb-2">{p.category}</p>
                <h3 className="serif text-lg font-light text-white mb-2">{p.name}</h3>
                <p className="text-xs text-white/50 leading-relaxed mb-4">{p.desc}</p>
                <a href="#contact" className="carousel-cta inline-flex items-center gap-2 text-xs text-white/60 hover:text-white underline-hover cursor-none">
                  Commander <ArrowRight size={12} />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Dots */}
        <div className="flex items-center justify-center gap-2 mt-8">
          {Array.from({ length: maxIndex + 1 }).map((_, i) => (
            <button
              key={i}
              className={`carousel-dot ${i === index ? 'active' : ''}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Process ───────────────────────────────────────────────────────────────
function Process() {
  const steps = [
    { num: '01', title: 'Rendez-vous', desc: 'Planifiez votre visite en ligne ou par téléphone à votre convenance.' },
    { num: '02', title: 'Diagnostic', desc: 'Nos techniciens analysent votre véhicule avec des outils de pointe.' },
    { num: '03', title: 'Devis', desc: 'Vous recevez un devis transparent avant toute intervention.' },
    { num: '04', title: 'Intervention', desc: 'Réparation ou entretien réalisés avec des pièces de qualité.' },
  ];

  return (
    <section className="bg-[#0f0f0f] py-24 lg:py-32 overflow-hidden">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
        <div className="text-center mb-20 reveal">
          <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase mb-4">Comment ça marche</p>
          <h2 className="serif text-4xl lg:text-5xl font-light tracking-tight text-white">
            Simple, transparent<br />
            <span className="italic text-white/70">et efficace</span>
          </h2>
        </div>

        <div className="stagger-children grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/8">
          {steps.map((step, i) => (
            <div key={i} className="bg-[#0f0f0f] p-8 group hover:bg-[#161616] transition-colors duration-300">
              <div className="serif text-5xl text-white/10 group-hover:text-white/15 transition-colors duration-300 mb-6">{step.num}</div>
              <div className="w-8 h-px bg-white/20 mb-6 group-hover:w-14 transition-all duration-500" />
              <h3 className="text-sm font-medium tracking-wider uppercase text-white mb-3">{step.title}</h3>
              <p className="text-xs text-white/45 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Full-width CTA banner ─────────────────────────────────────────────────
function CtaBanner() {
  const bgRef = useRef<HTMLDivElement>(null);
  useParallax(bgRef as React.RefObject<HTMLElement>, 0.2);

  return (
    <section className="relative overflow-hidden h-[500px] lg:h-[600px] flex items-center">
      <div ref={bgRef} className="absolute inset-0 will-change-transform" style={{ height: '120%', top: '-10%' }}>
        <img
          src="https://images.pexels.com/photos/3807517/pexels-photo-3807517.jpeg?auto=compress&cs=tinysrgb&w=1920&q=80"
          alt="Auto garage"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/65" />
      </div>
      <div className="relative z-10 max-w-screen-xl mx-auto px-6 lg:px-12 w-full">
        <div className="max-w-xl">
          <div className="reveal">
            <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase mb-5">Un voyant allumé ?</p>
            <h2 className="serif text-4xl lg:text-5xl font-light leading-tight text-white mb-8">
              Ne tardez pas.<br />
              <span className="italic text-white/75">Contactez-nous.</span>
            </h2>
            <p className="text-sm text-white/50 leading-relaxed mb-10">
              Un diagnostic rapide peut prévenir une panne coûteuse. Nos experts sont disponibles du lundi au samedi.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="#contact" className="btn-white">
                Prendre rendez-vous <ArrowRight size={14} />
              </a>
              <a href="tel:+212522000000" className="btn-ghost">
                Appeler maintenant <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ───────────────────────────────────────────────────────────────────
const faqs = [
  { q: 'Quelles marques de boîtes automatiques réparez-vous ?', a: 'Nous intervenons sur toutes les marques : Renault, Peugeot, Citroën, Toyota, BMW, Mercedes-Benz, Volkswagen, Audi, et bien d\'autres. Notre équipement de diagnostic est compatible avec tous les constructeurs.' },
  { q: 'Combien de temps dure une réparation de boîte automatique ?', a: 'La durée varie selon le type d\'intervention : de quelques heures pour un remplacement d\'huile à 3–5 jours pour une révision complète. Nous vous communiquons un délai précis après diagnostic.' },
  { q: 'Proposez-vous un service de véhicule de remplacement ?', a: 'Oui, sous réserve de disponibilité. Nous pouvons organiser un véhicule de courtoisie pour les interventions de longue durée. Contactez-nous lors de la prise de rendez-vous.' },
  { q: 'Vos tarifs sont-ils fixes ou sur devis ?', a: 'Certaines prestations ont des tarifs fixes (vidange, plaquettes, etc.), d\'autres nécessitent un devis après diagnostic. Dans tous les cas, nous vous fournissons une estimation écrite avant intervention.' },
  { q: 'Quelle garantie offrez-vous sur vos travaux ?', a: 'Tous nos travaux sont garantis. Les pièces fournies bénéficient de la garantie constructeur et notre main-d\'œuvre est garantie 6 mois. Nous utilisons exclusivement des pièces d\'origine ou équivalent OEM.' },
];

function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="bg-[#0a0a0a] py-24 lg:py-32">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16">
          <div className="lg:col-span-2 reveal">
            <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase mb-4">Questions Fréquentes</p>
            <h2 className="serif text-4xl lg:text-5xl font-light tracking-tight text-white mb-6">
              Vous avez<br />
              <span className="italic text-white/70">des questions ?</span>
            </h2>
            <p className="text-sm text-white/45 leading-relaxed mb-8">
              Retrouvez les réponses aux questions les plus posées par nos clients. Pour toute autre demande, n'hésitez pas à nous contacter directement.
            </p>
            <a href="#contact" className="btn-ghost">
              Nous contacter <ArrowRight size={13} />
            </a>
          </div>

          <div className="lg:col-span-3 reveal-right">
            {faqs.map((faq, i) => (
              <div key={i} className="faq-item border-b border-white/10">
                <button
                  className="w-full text-left py-5 flex items-center justify-between gap-4 group cursor-none"
                  onClick={() => setOpen(open === i ? null : i)}
                >
                  <span className="text-sm text-white/80 group-hover:text-white transition-colors duration-200 leading-snug">{faq.q}</span>
                  {open === i ? <ChevronUp size={14} className="text-white/40 shrink-0" /> : <ChevronDown size={14} className="text-white/40 shrink-0" />}
                </button>
                <div className={`accordion-content ${open === i ? 'open' : ''}`}>
                  <p className="text-sm text-white/45 leading-relaxed pb-5">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ──────────────────────────────────────────────────────────
const testimonials = [
  { name: 'Karim B.', role: 'Client régulier', text: 'Service exceptionnel. Ma boîte automatique BMW réparée en 3 jours, impeccable. Équipe professionnelle et prix transparent.', stars: 5 },
  { name: 'Fatima Z.', role: 'Nouvelle cliente', text: 'J\'avais un voyant moteur allumé depuis une semaine. Diagnostic rapide, problème résolu le jour même. Je recommande vivement.', stars: 5 },
  { name: 'Mehdi A.', role: 'Client fidèle', text: 'Cela fait 5 ans que j\'amène mes voitures chez Siligom. Travail soigné, pièces de qualité et suivi excellent.', stars: 5 },
];

function Testimonials() {
  const [active, setActive] = useState(0);

  return (
    <section className="bg-[#0f0f0f] py-24 lg:py-32 overflow-hidden">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
        <div className="text-center mb-16 reveal">
          <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase mb-4">Témoignages</p>
          <h2 className="serif text-4xl lg:text-5xl font-light tracking-tight text-white">
            Ils nous font <span className="italic text-white/70">confiance</span>
          </h2>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="reveal-scale">
            <div className="text-center p-10 border border-white/10 bg-[#111]">
              <div className="flex justify-center gap-1 mb-6">
                {Array.from({ length: testimonials[active].stars }).map((_, i) => (
                  <Star key={i} size={14} className="text-gold fill-current" />
                ))}
              </div>
              <blockquote className="serif text-xl lg:text-2xl font-light text-white/85 leading-relaxed mb-8 italic">
                "{testimonials[active].text}"
              </blockquote>
              <div className="w-8 h-px bg-white/20 mx-auto mb-6" />
              <p className="text-sm font-medium text-white">{testimonials[active].name}</p>
              <p className="text-xs text-white/40 tracking-wider mt-1">{testimonials[active].role}</p>
            </div>

            <div className="flex justify-center gap-3 mt-6">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`transition-all duration-300 cursor-none ${i === active ? 'w-8 h-1 bg-white' : 'w-2 h-1 bg-white/25 hover:bg-white/50'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Contact ───────────────────────────────────────────────────────────────
function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', service: '', message: '' });
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section id="contact" className="bg-white py-24 lg:py-32">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16 items-start">
          {/* Info */}
          <div className="lg:col-span-2 reveal">
            <p className="text-[10px] tracking-[0.3em] text-black/40 uppercase mb-4">Contact & Rendez-vous</p>
            <h2 className="serif text-4xl lg:text-5xl font-light tracking-tight text-black mb-8">
              Parlons de<br />
              <span className="italic text-black/60">votre véhicule</span>
            </h2>

            <div className="space-y-6 mb-10">
              {[
                { icon: <MapPin size={16} />, label: 'Adresse', value: 'Casablanca, Maroc' },
                { icon: <Phone size={16} />, label: 'Téléphone', value: '+212 5 22 00 00 00' },
                { icon: <Mail size={16} />, label: 'Email', value: 'contact@siligom.ma' },
                { icon: <Clock size={16} />, label: 'Horaires', value: 'Lun–Sam, 8h–18h' },
              ].map((c, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="text-black/40 mt-0.5">{c.icon}</div>
                  <div>
                    <p className="text-[10px] tracking-widest uppercase text-black/40 mb-0.5">{c.label}</p>
                    <p className="text-sm text-black">{c.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-black/10 pt-8">
              <p className="text-xs text-black/40 leading-relaxed">
                Nos conseillers sont disponibles pour répondre à toutes vos questions et vous orienter vers la meilleure solution pour votre véhicule.
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3 reveal-right">
            {sent ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-20 border border-black/10">
                <CheckCircle size={40} className="text-green-600 mb-4" />
                <h3 className="serif text-2xl text-black mb-2">Demande reçue</h3>
                <p className="text-sm text-black/50">Nous vous recontacterons dans les 24 heures.</p>
                <button className="btn-white mt-8 border border-black/10" style={{ background: '#0a0a0a', color: 'white' }} onClick={() => setSent(false)}>
                  Nouvelle demande <ArrowRight size={13} />
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  { name: 'name', label: 'Nom complet', type: 'text', full: false },
                  { name: 'phone', label: 'Téléphone', type: 'tel', full: false },
                  { name: 'email', label: 'Adresse email', type: 'email', full: true },
                ].map(f => (
                  <div key={f.name} className={f.full ? 'sm:col-span-2' : ''}>
                    <label className="block text-[10px] tracking-widest uppercase text-black/40 mb-2">{f.label}</label>
                    <input
                      type={f.type}
                      value={form[f.name as keyof typeof form]}
                      onChange={e => setForm({ ...form, [f.name]: e.target.value })}
                      required
                      className="w-full bg-transparent border border-black/15 hover:border-black/40 focus:border-black outline-none px-4 py-3 text-sm text-black transition-colors duration-200"
                    />
                  </div>
                ))}

                <div className="sm:col-span-2">
                  <label className="block text-[10px] tracking-widest uppercase text-black/40 mb-2">Prestation souhaitée</label>
                  <select
                    value={form.service}
                    onChange={e => setForm({ ...form, service: e.target.value })}
                    required
                    className="w-full bg-white border border-black/15 hover:border-black/40 focus:border-black outline-none px-4 py-3 text-sm text-black transition-colors duration-200"
                  >
                    <option value="">Sélectionner une prestation</option>
                    <option>Boîte Automatique</option>
                    <option>Vidange & Entretien</option>
                    <option>Freinage</option>
                    <option>Diagnostic Électronique</option>
                    <option>Carrosserie</option>
                    <option>Suspension</option>
                    <option>Autre</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] tracking-widest uppercase text-black/40 mb-2">Message (optionnel)</label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    className="w-full bg-transparent border border-black/15 hover:border-black/40 focus:border-black outline-none px-4 py-3 text-sm text-black resize-none transition-colors duration-200"
                  />
                </div>

                <div className="sm:col-span-2">
                  <button type="submit" className="btn-white w-full justify-center" style={{ background: '#0a0a0a', color: 'white' }}>
                    Envoyer la demande <ArrowRight size={14} />
                  </button>
                  <p className="text-[10px] text-black/30 text-center mt-3 tracking-wider">Réponse garantie sous 24h</p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────
function Footer() {
  const links = {
    'Prestations': ['Boîte Automatique', 'Vidange & Entretien', 'Freinage', 'Diagnostic', 'Carrosserie'],
    'Siligom': ['Notre Histoire', 'Franchise', 'Recrutement', 'Presse'],
    'Informations': ['CGV', 'Mentions Légales', 'Confidentialité'],
  };

  return (
    <footer className="bg-[#0a0a0a] border-t border-white/8">
      <div className="max-w-screen-xl mx-auto px-6 lg:px-12 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-7 h-7 border border-white/50 flex items-center justify-center">
                <span className="text-white text-xs font-bold tracking-widest">S</span>
              </div>
              <span className="text-white text-sm font-semibold tracking-[0.18em] uppercase">Siligom</span>
            </div>
            <p className="text-xs text-white/40 leading-relaxed max-w-xs mb-6">
              Spécialiste de la boîte à vitesse automatique et de l'entretien automobile depuis 1998. Présent en France et au Maroc.
            </p>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              <span className="text-[10px] text-white/40 tracking-wider">Ouvert aujourd'hui — 8h à 18h</span>
            </div>
          </div>

          {/* Links */}
          {Object.entries(links).map(([col, items]) => (
            <div key={col}>
              <p className="text-[10px] tracking-[0.22em] uppercase text-white/30 mb-4">{col}</p>
              <ul className="space-y-2">
                {items.map(item => (
                  <li key={item}>
                    <a href="#" className="text-xs text-white/50 hover:text-white underline-hover transition-colors duration-200 cursor-none">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-white/25 tracking-wider">© 2026 Siligom. Tous droits réservés.</p>
          <div className="flex items-center gap-6">
            <a href="tel:+212522000000" className="flex items-center gap-2 text-[10px] text-white/35 hover:text-white transition-colors duration-200 cursor-none underline-hover">
              <Phone size={11} /> +212 5 22 00 00 00
            </a>
            <a href="mailto:contact@siligom.ma" className="flex items-center gap-2 text-[10px] text-white/35 hover:text-white transition-colors duration-200 cursor-none underline-hover">
              <Mail size={11} /> contact@siligom.ma
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── App ───────────────────────────────────────────────────────────────────
export default function App() {
  useReveal();

  return (
    <>
      <Cursor />
      <ProgressBar />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Services />
        <About />
        <Stats />
        <Offers />
        <Products />
        <Process />
        <CtaBanner />
        <FAQ />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
