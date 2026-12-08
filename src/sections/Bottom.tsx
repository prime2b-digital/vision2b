import { useState } from 'react'
import { BgLayer, Boxed, Deco, IconBox, Img, scroll } from '../components/primitives'
import { CtaButton } from '../components/CtaButton'

/* ======================================================================
   Ativações — Saturn
   ====================================================================== */
export function Ativacoes() {
  return (
    <section className="relative z-[20] flex min-h-[500px] flex-col items-end justify-center py-20 max-md:min-h-[1000px] max-md:justify-start max-md:px-4 max-md:pb-[200px]">
      <BgLayer
        img={{ d: 'images/analise-e1788879787797.webp', m: 'images/analise-mobile2-e1788882350337.webp' }}
        pos={{ d: 'center left', m: 'bottom center' }}
        size={{ d: '700px auto', m: 'contain' }}
      />
      <Boxed className="flex-col items-end">
        <div className="flex w-[60%] flex-col gap-2 max-md:w-full">
          <h2 {...scroll('title')} className="heading gt-light-100-b text-[39px] max-md:text-[31px] [&_b]:text-[61px] max-md:[&_b]:text-[31px]">
            Crie experiências que façam sua <br />
            <b>empresa ser lembrada</b>
          </h2>
          <h3 {...scroll('text')} className="font-dm text-[16px] leading-[1.3] font-normal text-[#FFF9F6E6]">
            Marcas também podem desenvolver ativações e serviços durante o Vision 2B.
            <br />
            <br />
            Espaços instagramáveis, estação de café, água oficial, totens para carregamento de celulares, transfer
            oficial e personalização de elementos do auditório são algumas das possibilidades previstas no projeto
            comercial.
          </h3>
          <p {...scroll('text')} className="mt-4 w-[700px] max-w-full font-dm text-[16px] leading-[1.5] text-primary max-md:text-center">
            <strong>O objetivo é simples:</strong>
          </p>
          <h3 {...scroll('text')} className="pill mt-2 w-fit border border-accent text-[20px] leading-[1.4] font-semibold max-md:w-[280px] max-md:self-center max-md:text-center max-md:text-[16px]">
            transformar exposição em experiência e lembrança de marca.
          </h3>
          <CtaButton location="ativacoes" className="mt-6 justify-start max-md:justify-center" {...scroll('text')} />
        </div>
      </Boxed>
      <Deco
        kind="saturn-tilt"
        mouse
        enter={-15}
        className="absolute right-[-80px] bottom-[-40px] z-10 flex w-[520px] justify-center max-md:right-0 max-md:bottom-[-80px] max-md:w-[200px]"
      >
        <Img src="images/saturno_1.webp" className="w-[350px]" width={350} />
      </Deco>
    </section>
  )
}

/* ======================================================================
   Três formatos
   ====================================================================== */
const FORMATS = [
  {
    icon: 'icons/parking.svg',
    title: 'ESTANDE',
    text: 'Esteja presente na Feira de Negócios, apresente suas soluções e converse diretamente com o público.',
  },
  {
    icon: 'icons/decisoes-mais-claras.svg',
    title: 'CONTEÚDO NA PROGRAMAÇÃO',
    text: 'Associe sua marca ao conhecimento e amplie sua autoridade diante dos participantes.',
  },
  {
    icon: 'icons/networking-com-empresarios.svg',
    title: 'ATIVAÇÃO',
    text: 'Crie uma experiência de marca capaz de gerar interação, exposição e lembrança.',
  },
]

export function Formatos() {
  return (
    <section className="relative flex flex-col items-center justify-center overflow-hidden bg-primary py-40 max-md:px-4 max-md:pt-[280px] max-md:pb-20">
      <BgLayer
        img={{ d: 'images/Frame-6.png', m: 'images/frame_111.webp' }}
        pos={{ d: 'center center', m: 'center left' }}
      />
      <BgLayer
        img="images/matiz_satura_o_2_copiar_23.webp"
        pos={{ d: '-140px 50%', t: '0% 0%', m: '50% 24px' }}
        size={{ d: 'contain', m: '120px auto' }}
      />
      <Boxed className="flex-col items-center">
        <h2 {...scroll('title')} className="heading gradient-text-dark mb-6 w-[850px] max-w-full text-center text-[49px] leading-[1.1] max-md:text-[31px]">
          Presença, conteúdo ou experiência: sua marca escolhe como quer ser vista
        </h2>
        {/* w-fit: the row hugs the cards, so the brain sits on the last card's top-right corner */}
        <div className="relative flex w-fit max-w-full flex-row justify-center gap-8 max-md:flex-wrap">
          {FORMATS.map((f, i) => (
            <IconBox
              key={f.title}
              {...scroll('card', i)}
              icon={f.icon}
              title={f.title}
              text={f.text}
              titleColor="#070707"
              textColor="#070707CC"
              className="z-[1] w-[296px] border border-[#FFFFFF12] bg-[#FFFFFF33] p-4 shadow-[0_8px_16px_0_rgba(0,0,0,0.1)]"
            />
          ))}
          <Deco kind="brain" mouse enter={-15} className="absolute -top-[72px] -right-20 z-10 w-40 max-md:top-[120%] max-md:right-[-5%]">
            <Img src="images/matiz_satura_o_2_copiar_24.webp" width={160} height={160} />
          </Deco>
        </div>
        <CtaButton location="formatos" bright className="mt-6 justify-start" {...scroll('text')} />
      </Boxed>
    </section>
  )
}

/* ======================================================================
   Local e data
   ====================================================================== */
export function Local() {
  const box =
    "glass relative z-0 w-[280px] overflow-hidden border border-[#F5661933] bg-[#000000CC] p-4 shadow-[0_8px_16px_0_rgba(0,0,0,0.75)] before:absolute before:-bottom-5 before:left-1/2 before:-z-10 before:block before:h-10 before:w-[150%] before:-translate-x-1/2 before:rounded-[50%] before:bg-[#F6671A] before:blur-[48px] before:content-['']"
  return (
    <section className="relative z-[1] flex flex-col items-center justify-start gap-8 overflow-hidden bg-[#050504] pt-20 max-md:items-center max-md:justify-center max-md:px-4">
      {/* DNA shape: background layer in the top-right corner, cropped by the section top and the screen edge (Figma:
          at 1920px 960px wide, left edge at x 1440, top at -183px = -9.53vw). 45% below 1440px so it never reaches the title. */}
      <BgLayer
        img="images/matiz_satura_o_2_copiar_2.webp"
        pos={{ d: '150% -9.53vw', m: '120% -10%' }}
        size={{ d: '50% auto', m: '60% auto' }}
        className="min-md:max-[1439px]:[background-size:45%_auto]"
      />
      <Boxed className="flex-col items-center justify-center">
        <h2 {...scroll('title')} className="heading gradient-text w-[700px] max-w-full text-center text-[61px] max-md:text-[31px] leading-[1.1]">
          Vision 2B 2027 em Rio Preto
        </h2>
        <p
          className="w-[600px] max-w-full text-center font-dm text-[16px] leading-[1.5] text-[#FFF9F6E6] [&_b]:text-accent"
          {...scroll('text')}
        >
          São José do Rio Preto recebe, nos dias <b>18 e 19 de junho de 2027</b>, empresários, marcas, gestores e
          empreendedores para dois dias dedicados a conteúdo, networking empresarial e novas oportunidades de negócios.
        </p>
      </Boxed>
      <Boxed className="flex-row justify-center gap-6 max-md:flex-wrap">
        <IconBox {...scroll('card', 0)} icon="icons/local.svg" title="Avenida Duque de Caxias, nº 3900, Jardim dos Seixas" iconColor="#F6671A" iconSizeMobile={32} className={box} />
        <IconBox {...scroll('card', 1)} icon="icons/data.svg" title="18 e 19 de junho de 2027" iconColor="#F6671A" iconSizeMobile={32} className={box} />
      </Boxed>
      <CtaButton location="local" className="relative justify-center max-lg:hidden" {...scroll('text')} />
      <Img
        src="images/circle.webp"
        width={1008}
        height={418}
        className="relative w-[900px] max-w-full max-md:-mx-[20%] max-md:w-[140%] max-md:max-w-none"
      />
    </section>
  )
}

/* ======================================================================
   Google Maps — native lazy iframe
   ====================================================================== */
const MAP_ADDRESS =
  'Complexo Swift Avenida Duque de Caxias, nº 3900, Jardim dos Seixas, em São José do Rio Preto - SP'

export function Mapa() {
  return (
    <section className="relative z-20 w-full">
      <iframe
        title="Mapa: Complexo Swift, São José do Rio Preto"
        src={`https://maps.google.com/maps?q=${encodeURIComponent(MAP_ADDRESS)}&t=m&z=17&output=embed&iwloc=near`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block h-[400px] w-full border-0"
      />
    </section>
  )
}

/* ======================================================================
   FAQ — accordion (first item open)
   ====================================================================== */
export const FAQ = [
  {
    q: 'O que é o Vision 2B?',
    a: 'O Vision 2B é um evento empresarial realizado em São José do Rio Preto que reúne empresários, empreendedores, gestores, líderes, PMEs e marcas em dois dias de conteúdo, networking e oportunidades de negócios.',
  },
  {
    q: 'Quando acontece o Vision 2B 2027?',
    a: 'O Vision 2B 2027 acontece nos dias <b>18 e 19 de junho de 2027</b>, em São José do Rio Preto, São Paulo.',
  },
  {
    q: 'Quem pode participar do Vision 2B?',
    a: 'O evento é voltado principalmente para empresários, empreendedores, gestores, líderes, compradores, PMEs, fornecedores e profissionais interessados em ampliar sua rede de contatos e encontrar novas oportunidades de negócios.',
  },
  {
    q: 'Empresas podem expor no Vision 2B?',
    a: 'Sim. O Vision 2B possui uma Feira de Negócios com oportunidades para empresas apresentarem produtos, serviços e soluções diretamente ao público empresarial.',
  },
  {
    q: 'É possível patrocinar o Vision 2B?',
    a: 'Sim. O projeto comercial possui diferentes categorias de patrocínio e oportunidades de exposição, conteúdo e ativações de marca.',
  },
]

export function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="relative z-[20] flex flex-col items-center justify-center bg-white py-20 max-md:px-4 max-md:pt-40">
      <BgLayer img={{ d: 'images/frame_45-e1788880302594.webp', m: 'images/frame_10.webp' }} />
      <BgLayer
        img={{ d: 'images/quadrado3.webp', m: 'images/quadrados_4.webp' }}
        pos={{ d: '-16px 0px', m: 'top center' }}
        size={{ d: '35% auto', m: '100% auto' }}
      />
      <Boxed className="flex-col items-center">
        <h2 {...scroll('title')} className="heading gradient-text-dark mb-6 text-center text-[61px]">FAQ</h2>
        <div className="relative z-[1] flex w-[700px] max-w-full flex-col gap-4">
          {FAQ.map((item, i) => {
            const isOpen = open === i
            return (
              <div key={item.q} className="flex flex-col gap-1" {...scroll('card', i)}>
                <h2>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    id={`faq-q-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl bg-[linear-gradient(135deg,#070707_60%,#FF4001_100%)] px-6 py-4 text-left font-dm text-[16px] font-medium text-primary transition-colors hover:text-accent"
                  >
                    <span>{item.q}</span>
                    <svg viewBox="0 0 448 512" className="h-[15px] w-[15px] shrink-0 fill-current" aria-hidden>
                      {isOpen ? (
                        <path d="M416 208H32c-17.67 0-32 14.33-32 32v32c0 17.67 14.33 32 32 32h384c17.67 0 32-14.33 32-32v-32c0-17.67-14.33-32-32-32z" />
                      ) : (
                        <path d="M416 208H272V64c0-17.67-14.33-32-32-32h-32c-17.67 0-32 14.33-32 32v144H32c-17.67 0-32 14.33-32 32v32c0 17.67 14.33 32 32 32h144v144c0 17.67 14.33 32 32 32h32c17.67 0 32-14.33 32-32V304h144c17.67 0 32-14.33 32-32v-32c0-17.67-14.33-32-32-32z" />
                      )}
                    </svg>
                  </button>
                </h2>
                <div
                  id={`faq-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  hidden={!isOpen}
                  className="rounded-2xl border border-[#0000001A]"
                >
                  <p className="p-4 text-[#1F1F1F]" dangerouslySetInnerHTML={{ __html: item.a }} />
                </div>
              </div>
            )
          })}
        </div>
        <CtaButton location="faq" bright className="mt-6 justify-start" {...scroll('text')} />
      </Boxed>
      <Deco
        kind="saturn"
        mouse
        className="absolute right-[-80px] bottom-[-120px] z-10 w-[520px] max-md:right-0 max-md:bottom-[-80px] max-md:z-[1] max-md:w-[200px]"
      >
        <Img src="images/saturno_1.webp" />
      </Deco>
    </section>
  )
}

/* ======================================================================
   Final cinematic — 320vh sticky track
   ====================================================================== */
export function Finale() {
  return (
    <div id="finale-track" className="relative h-[320vh] w-full bg-black">
      <section className="finale-stage sticky top-0 z-10 h-screen w-full overflow-hidden bg-black max-md:px-4">
        <BgLayer img="images/proposta-comercial21.png" pos={{ d: 'center center', m: 'center left' }} />
        <div className="absolute inset-0 z-[1] flex items-center justify-center">
          <div className="finale-emblem w-[40%] max-md:w-[70%]">
            <Img src="images/icone-mask.png" className="w-full" />
          </div>
        </div>
        <div className="absolute inset-0 z-[3] flex items-center justify-center max-md:px-4">
          <h2 className="finale-title heading glass gt-light-100-b w-[900px] max-w-full rounded-2xl border border-[#FF40004D] bg-[#0000004C] p-8 text-center text-[49px] max-md:w-[320px] max-md:p-2 max-md:text-[20px] [&_b]:text-[80px] max-md:[&_b]:text-[39px]">
            O próximo negócio pode começar
            <br />
            <b> com uma conexão.</b>
          </h2>
        </div>
        <div className="finale-key absolute bottom-10 left-[25px] z-[99] w-[60%] max-md:w-[90%]">
          <Deco kind="key">
            <Img src="images/chave2.webp" className="w-full" />
          </Deco>
        </div>
      </section>
    </div>
  )
}

/* ======================================================================
   Footer
   ====================================================================== */
export function Footer() {
  return (
    <footer className="bg-accent p-4">
      <p className="text-center font-dm text-[16px] font-bold text-primary max-md:text-[14px] max-md:leading-[1.3]">
        VISION2B - Todos os direitos Reservados | Um evento realizado pela Prime2B
      </p>
    </footer>
  )
}
