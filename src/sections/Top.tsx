import type { CSSProperties } from 'react'
import { BgLayer, Boxed, Cube, Deco, IconBox, Img, scroll } from '../components/primitives'
import { CtaButton } from '../components/CtaButton'

/* ======================================================================
   Header — sticky, blurred, CTA hidden on tablet/mobile
   ====================================================================== */
export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-[99] bg-[#07070799] p-4 backdrop-blur-[8px] max-md:p-2">
      <Boxed className="flex-row items-center justify-between max-md:gap-4">
        <a href="#hero" aria-label="Vision 2B 2027 — início">
          <Img
            src="brand/logo-horizontal.webp"
            alt="Vision 2B"
            eager
            className="w-[200px] max-md:w-[120px]"
            width={200}
            height={57}
          />
        </a>
        <CtaButton location="header" className="max-lg:hidden" />
      </Boxed>
    </header>
  )
}

/* ======================================================================
   Hero
   ====================================================================== */
export function Hero() {
  return (
    <section
      id="hero"
      className="relative z-[98] flex min-h-screen bg-secondary pb-12 max-md:min-h-[1000px] max-md:px-4 max-md:pt-20"
    >
      <BgLayer
        img={{ d: 'photos/EMY06720.jpg', m: 'images/mobile-banner3.webp' }}
        pos="bottom center"
        size="cover"
      />
      <BgLayer
        gradient={{
          d: 'linear-gradient(180deg, #07070700 50%, #080808 100%)',
          m: 'linear-gradient(90deg, #07070700 100%, #080808 100%)',
        }}
      />
      <Boxed className="flex-row items-end justify-between gap-16 max-md:flex-col max-md:items-end max-md:justify-start">
        {/* Left column — 65% */}
        <div className="flex w-[65%] min-w-0 flex-col gap-2 max-md:w-full">
          <h2 className="self-start rounded-[32px] bg-accent px-4 py-2 font-display text-[16px] font-medium text-primary uppercase italic backdrop-blur-[4px] max-md:self-center max-md:text-center max-md:text-[14px]">
            Vision 2B 2027 - 18 e 19 de junho de 2027
          </h2>
          <h1 className="heading gt-light-100-span mb-2 w-[700px] max-w-full text-[39px] leading-[1.1] max-md:text-center max-md:text-[31px]">
            O evento empresarial que conecta <span>negócios, conhecimento e oportunidades</span>
          </h1>
          <CtaButton location="hero" className="mt-2 justify-start max-md:justify-center" />
        </div>

        {/* Right glass card — 450px */}
        <div className="glass relative flex w-[450px] max-w-full flex-col items-start justify-start gap-4 rounded-2xl border border-[#FF40004D] bg-[#08080899] p-6 max-md:w-full">
          <Cube />
          <p className="w-[350px] max-w-full font-dm text-[16px] leading-[1.5] text-text">
            Dois dias para empresários, gestores, líderes, empreendedores e marcas ampliarem sua visão, criarem
            conexões estratégicas e encontrarem novas oportunidades para seus negócios.
          </p>
          <p className="w-[350px] max-w-full font-dm text-[16px] leading-[1.5] text-text [&_b]:text-accent">
            O Vision 2B é mais do que um evento.
            <br /> <b>É um ecossistema criado para quem está preparado para o próximo nível.</b>
          </p>
        </div>
      </Boxed>
    </section>
  )
}

/* ======================================================================
   "O encontro empresarial" — floating photos
   ====================================================================== */
type Float = {
  src: string
  d: CSSProperties
  m?: CSSProperties
  dir?: 'negative'
  hide?: 'tablet-mobile' | 'desktop'
}
const FLOATS: Float[] = [
  { src: 'EMY06694', d: { left: '4.999%', top: '10.326%' }, m: { left: '5%', top: '20%' } },
  { src: 'EMY06767', d: { left: '12%', bottom: '10%' }, m: { left: '10%', bottom: '10%' } },
  { src: 'EMY05796', d: { left: '3%', bottom: '40%' }, dir: 'negative', hide: 'tablet-mobile' },
  { src: 'EMY06382', d: { left: '30%', bottom: '15%' }, hide: 'tablet-mobile' },
  { src: 'EMY06629', d: { left: '50%', bottom: '20%' }, m: { left: '80%', bottom: '20%' }, dir: 'negative' },
  { src: 'EMY05724', d: { left: '70%', bottom: '10%' }, hide: 'tablet-mobile' },
  { src: 'EMY06783', d: { left: '20%', top: '5%' }, m: { left: '25%', top: '10%' }, dir: 'negative' },
  { src: 'EMY06780', d: { left: '39.906%', top: '7.209%' }, m: { left: '55%', top: '10%' } },
  { src: 'EMY06132', d: { left: '39.906%', top: '7.209%' }, m: { left: '40%', top: '30%' }, hide: 'desktop' },
  { src: 'EMY05933', d: { left: '39.906%', top: '7.209%' }, m: { left: '70%', top: '30%' }, dir: 'negative', hide: 'desktop' },
  { src: 'EMY06462', d: { left: '60%', top: '8%' }, m: { left: '80%', top: '8%' }, dir: 'negative' },
]

function FloatingPhoto({ f }: { f: Float }) {
  const vars = {
    '--l': f.d.left ?? 'auto',
    '--t': f.d.top ?? 'auto',
    '--b': f.d.bottom ?? 'auto',
    '--lm': f.m?.left ?? f.d.left ?? 'auto',
    '--tm': f.m?.top ?? f.d.top ?? 'auto',
    '--bm': f.m?.bottom ?? f.d.bottom ?? 'auto',
  } as CSSProperties
  const hide = f.hide === 'tablet-mobile' ? 'max-lg:hidden' : f.hide === 'desktop' ? 'lg:hidden' : ''
  return (
    <Deco
      kind="photo"
      dir={f.dir}
      className={`absolute top-(--t) bottom-(--b) left-(--l) max-md:top-(--tm) max-md:bottom-(--bm) max-md:left-(--lm) ${hide}`}
      style={vars}
    >
      <Img
        src={`photos/${f.src}.jpg`}
        variant="thumb"
        className="h-[150px] w-[150px] rounded-2xl object-cover shadow-[0_8px_24px_0_rgba(0,0,0,0.5)] max-md:h-[75px] max-md:w-[75px]"
        width={150}
        height={150}
      />
    </Deco>
  )
}

export function Encontro() {
  return (
    <section
      id="meeting"
      className="relative z-[2] flex min-h-screen flex-col items-center justify-center overflow-hidden max-md:px-4"
    >
      <BgLayer img="images/frame_18.webp" pos={{ d: 'center center', m: 'center left' }} />
      <BgLayer
        img="images/fechadura.png"
        pos={{ d: '110% 50%', t: '0% 0%', m: '50% 100%' }}
        size={{ d: 'contain', m: '150px auto' }}
      />
      {FLOATS.map((f) => (
        <FloatingPhoto key={f.src} f={f} />
      ))}
      <h2 {...scroll('title')} className="heading glass gt-light-100-b relative z-[99] w-[900px] max-w-full rounded-2xl border border-[#FF40004D] bg-[#0000004C] p-8 text-center text-[49px] max-md:p-2 max-md:text-[25px] [&_b]:text-[80px] max-md:[&_b]:text-[31px]">
        O encontro empresarial para quem faz
        <br /> <b>negócios acontecerem</b>
      </h2>
    </section>
  )
}

/* ======================================================================
   "Durante dois dias…" — letter-by-letter scroll reveal
   ====================================================================== */
export function DoisDias() {
  return (
    <section className="relative z-[1] flex min-h-[500px] w-full flex-row items-center justify-end bg-black pt-20 pb-[81px] max-md:min-h-[1000px] max-md:items-start max-md:justify-start max-md:px-4 max-md:py-20">
      <BgLayer
        img={{ d: 'images/frame_18_invertido.webp', m: 'images/frame_21-1-scaled.webp' }}
        pos={{ d: '600px -400px', t: '0% -400px', m: '0% 35%' }}
      />
      <BgLayer
        img={{ d: 'images/fundo-mascara.webp', m: 'images/fundo-mascara-mob.webp' }}
        pos={{ d: 'center left', m: 'top center' }}
        size={{ d: '50% auto', m: 'cover' }}
      />
      <div className="relative flex w-[60%] flex-col items-start justify-center gap-2 max-md:w-full">
        <h4
          className="gt-light-50 w-[700px] max-w-full font-display text-[39px] leading-[1.1] font-bold italic max-md:text-[25px]"
          {...scroll('title')}
        >
          Durante dois dias, conteúdo, networking e negócios acontecem no mesmo lugar.
        </h4>
        <h3 className="text-reveal w-[700px] max-w-full font-display text-[25px] leading-[1.2] font-medium text-primary max-md:text-[20px]">
          O Vision 2B reúne, em São José do Rio Preto, empresários, empreendedores, gestores, líderes e marcas em um
          ambiente pensado para compartilhar conhecimento, fortalecer relacionamentos e transformar conexões em novas
          oportunidades.
          <br />
          <br />
          Aqui, quem quer crescer encontra quem pode contribuir para esse crescimento. Quem tem uma solução encontra
          quem precisa dela. E quem busca novas oportunidades se conecta com pessoas que também estão prontas para
          fazer negócios.
        </h3>
        <CtaButton location="dois-dias" className="mt-6 justify-center" {...scroll('text')} />
        <Deco kind="cursor" className="absolute -bottom-20 left-[45%] w-20">
          <Img src="images/mouse.png" width={80} height={80} />
        </Deco>
      </div>
    </section>
  )
}

/* ======================================================================
   Impacto — 3D tilt photo + 5 numbers
   ====================================================================== */
const STATS = [
  { icon: 'icons/team-leader.svg', title: '1.000 empresários', text: 'Conectados em um mesmo evento.' },
  { icon: 'icons/discussoes-sobre-mercado.svg', title: '600+ empresas', text: 'participando do ecossistema.' },
  {
    icon: 'icons/apartment.svg',
    title: '30+ estandes',
    text: 'formando uma feira de negócios preparada para gerar conexões.',
  },
  { icon: 'icons/calendar_10289654.svg', title: '2 dias', text: 'de conteúdo, relacionamento e negócios.' },
  { icon: 'icons/insights.svg', title: '6 a 8 nomes nacionais', text: 'Compartilhando conhecimento e experiências.' },
]

export function Impacto() {
  return (
    <section className="relative flex flex-col items-center justify-center bg-white py-20 max-md:px-4">
      <BgLayer
        img={{ d: 'images/frame_111.webp', m: 'images/frame_10.webp' }}
        pos={{ d: 'center center', m: 'bottom center' }}
        size={{ d: 'cover', m: 'contain' }}
      />
      <BgLayer
        img="images/matiz_satura_o_2_copiar_2.webp"
        pos={{ d: '-64px 0%', t: '-64px 0%', m: '-40px 0%' }}
        size="600px auto"
      />
      <Boxed className="flex-col items-center">
        {/* Arrow icon on the section edge */}
        <Deco kind="bounce" className="absolute -top-[120px] left-1/2 -translate-x-1/2">
          <ArrowDown />
        </Deco>
        <h2 {...scroll('title')} className="heading gradient-text-dark mb-6 w-[800px] max-w-full text-center text-[61px] leading-[1.1] max-md:text-[31px]">
          Um evento empresarial criado para gerar impacto
        </h2>
        <div className="flex w-full justify-center [perspective:1200px]">
          <div className="tilt-3d w-[1200px] max-w-full origin-bottom [transform-style:preserve-3d]">
            <Img
              src="photos/EMY05704.jpg"
              alt="Público no Vision 2B"
              className="h-[500px] w-full rounded-2xl border border-[#FF40004D] object-cover shadow-[0_8px_16px_0_rgba(0,0,0,0.1)] max-md:h-[300px]"
              width={1200}
              height={500}
            />
          </div>
        </div>
        <div className="relative -mt-8 flex w-full flex-row justify-center gap-8 max-md:flex-wrap">
          {STATS.map((s, i) => (
            <IconBox
              key={s.title}
              icon={s.icon}
              title={s.title}
              text={s.text}
              titleColor="#070707"
              textColor="#070707CC"
              className="glass z-[1] w-[296px] shrink border border-[#FF400033] bg-[#FFFFFF33] p-4 shadow-[0_8px_16px_0_rgba(0,0,0,0.1)]"
              {...scroll('card', i)}
            />
          ))}
        </div>
      </Boxed>
    </section>
  )
}

function ArrowDown() {
  return <Img src="icons/arrow-fff-2.svg" className="h-20 w-20" width={80} height={80} />
}

/* ======================================================================
   Público — "olho" background
   ====================================================================== */
export function Publico() {
  return (
    <section
      className="relative flex min-h-[750px] flex-col items-start justify-center py-20 max-md:px-4 max-md:pb-[450px]"
    >
      <BgLayer
        img="images/olho.png"
        pos={{ d: 'center right', m: 'bottom right' }}
        size={{ d: 'cover', m: '750px auto' }}
      />
      <Boxed className="flex-col">
        <div className="flex w-1/2 flex-col gap-2 max-md:w-full">
          <h2 {...scroll('title')} className="heading text-[31px] max-md:text-[25px]">Um público que participa para</h2>
          <h2 {...scroll('title')} className="heading gt-light-50 w-[600px] max-w-full text-[76px] max-md:text-[31px]">
            aprender, decidir e fazer negócios
          </h2>
          <h3 {...scroll('text')} className="w-[600px] max-w-full font-dm text-[16px] leading-[1.4] font-normal text-[#FFF9F6CC]">
            O Vision 2B foi desenvolvido para um público empresarial. São pessoas que ocupam posições de decisão,
            administram empresas, lideram equipes, buscam fornecedores, desenvolvem negócios e procuram novas soluções
            para crescer. Na conferência, o público previsto é formado principalmente por empresários e
            empreendedores. Na feira, a presença de empresários, compradores, gestores, PMEs, fornecedores e
            potenciais clientes transforma o ambiente em um ponto de encontro para diferentes oportunidades
            comerciais.
          </h3>
          <CtaButton location="publico" className="mt-6 justify-start max-md:justify-center" {...scroll('text')} />
        </div>
      </Boxed>
    </section>
  )
}
