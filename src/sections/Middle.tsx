import { BgLayer, Boxed, Cube, Deco, IconBox, Img, SvgIcon, scroll } from '../components/primitives'
import { CtaButton } from '../components/CtaButton'
import { media } from '../lib/media'

/* ======================================================================
   Conferência + Feira
   ====================================================================== */
export function ConferenciaFeira() {
  return (
    <section className="relative flex flex-col items-center overflow-hidden bg-primary py-[120px] max-md:px-4 max-md:py-20">
      <BgLayer img={{ d: 'images/frame_111.webp', m: 'images/frame_101.webp' }} />
      {/* vision.webp spinning on its own at the bottom-right corner (CSS, 80s) */}
      <div className="absolute -right-[300px] -bottom-[200px] z-[2] w-[600px]">
        <Img src="images/vision.webp" className="anim-spin-slow w-[600px]" width={600} height={600} />
      </div>

      <Boxed className="flex-col items-center">
        <h2
          className="heading gradient-text-dark w-[1000px] max-w-full text-center text-[61px] max-md:text-[31px] leading-[1.1]"
          {...scroll('title')}
        >
          Conhecimento que amplia a visão. Conexões que movimentam negócios.
        </h2>
        <h3
          className="pill mt-4 text-[20px] leading-[1.4] font-medium max-md:w-[280px] max-md:text-center max-md:text-[16px]"
          {...scroll('text')}
        >
          O Vision 2B combina dois ambientes que se complementam.
        </h3>

        <div className="relative mt-8 flex w-[1200px] max-w-full flex-row justify-center gap-8 max-md:flex-wrap">
          {[
            {
              t: 'Conferência',
              d: 'Conteúdo para empresários, gestores e empreendedores que querem enxergar novos caminhos, tomar melhores decisões e acompanhar ideias capazes de transformar empresas.',
            },
            {
              t: 'Feira de Negócios',
              d: 'Um ambiente criado para aproximar empresas, clientes, parceiros, fornecedores e novas soluções.A Feira de Negócios do Vision 2B transforma circulação em relacionamento, relacionamento em oportunidade e oportunidade em negócio.',
            },
          ].map((c, i) => (
            <div
              key={c.t}
              {...scroll('card', i)}
              className="glass flex w-[500px] flex-col gap-2 rounded-2xl border border-[#FF400033] p-8 shadow-[0_8px_16px_0_rgba(0,0,0,0.1)] max-md:w-full"
            >
              <h3 className="heading text-[31px] text-secondary">{c.t}</h3>
              <p className="font-dm text-[16px] leading-[1.5] text-[#070707CC]">{c.d}</p>
            </div>
          ))}

          {/* Floating keys */}
          <div className="absolute -bottom-16 left-0 z-[2] w-1/4 max-lg:hidden">
            <Img src="images/chave.png" className="anim-key-swing" />
          </div>
          <div className="absolute top-0 right-0 z-[3] hidden w-1/4 max-lg:block max-md:top-[190px] max-md:right-[-64px] max-md:w-[85%]">
            <Img src="images/chave.png" className="anim-key-swing max-md:w-[200px]" />
          </div>
        </div>

        <CtaButton location="conferencia-feira" bright className="mt-6 justify-center" {...scroll('text')} />
      </Boxed>
    </section>
  )
}

/* ======================================================================
   Feira de negócios + "Dois dias podem abrir…"
   ====================================================================== */
const FEIRA = [
  {
    icon: 'icons/estrategias-praticas.svg',
    title: 'Exposição',
    text: 'Apresente sua empresa, seus produtos e seus serviços diretamente para um público empresarial.',
  },
  {
    icon: 'icons/conteudo-sem-promessas.svg',
    title: 'Conexão',
    text: 'Encontre empresários, potenciais clientes, fornecedores e parceiros estratégicos.',
  },
  {
    icon: 'icons/decisoes-mais-claras.svg',
    title: 'Negócios',
    text: 'Crie novas oportunidades comerciais e abra portas para futuras negociações.',
  },
  {
    icon: 'icons/networking.svg',
    title: 'Visibilidade',
    text: 'Posicione sua marca diante de um público qualificado e interessado em soluções para empresas.',
  },
]

export function FeiraNegocios() {
  return (
    <section className="relative z-[2] flex flex-col items-center justify-center overflow-hidden bg-secondary pt-20 max-md:px-4">
      <BgLayer img={{ d: 'images/frame_13.webp', m: 'images/frame_222-e1767979050720.webp' }} />
      <Boxed className="flex-col items-center">
        <h2
          className="heading gt-light-100-b w-[950px] max-w-full text-center text-[31px] [&_b]:text-[76px] max-md:[&_b]:text-[31px]"
          {...scroll('title')}
        >
          Uma feira de negócios pensada para
          <br /> <b>gerar oportunidades reais</b>
        </h2>

        <div className="relative mt-12 flex w-full flex-row justify-center gap-2 max-md:flex-wrap">
          {FEIRA.map((f, i) => (
            <IconBox
              key={f.title}
              icon={f.icon}
              title={f.title}
              text={f.text}
              iconColor="#FF4001"
              textColor="#CFC1BDCC"
              className="glass w-[280px] border border-[#FFFFFF26] bg-[#000000CC] px-6 py-4 font-dm shadow-[0_8px_24px_0_rgba(0,0,0,0.5)] max-md:w-[160px] max-md:[&_h3]:text-[16px]"
              {...scroll('card', i)}
            />
          ))}
          <Deco kind="tubelet" mouse enter={-25} className="absolute -top-12 left-6 w-20 max-md:-top-20 max-md:left-0">
            <Img src="images/matiz_satura_o_2_copiar_21.webp" width={80} height={80} />
          </Deco>
        </div>

        <CtaButton location="feira" className="mt-6 justify-start max-md:justify-center" {...scroll('text')} />
        <p
          className="text-center font-display text-[13px] leading-[1.5] font-medium tracking-[0.7px] text-primary uppercase italic"
          {...scroll('text')}
        >
          Quando as vagas acabarem, as inscrições serão encerradas.
        </p>

        {/* #7737b2e2 */}
        <div className="relative mt-[140px] flex w-full flex-col items-center justify-center gap-2 pb-[120px] max-md:mt-[152px]">
          <h2
            className="heading gradient-text mb-4 w-[850px] max-w-full text-center text-[49px] leading-[1.1] max-md:w-[320px] max-md:text-[31px]"
            {...scroll('title')}
          >
            Dois dias podem abrir oportunidades que continuam muito depois do evento
          </h2>
          <p
            className="w-[800px] max-w-full text-center font-dm text-[16px] leading-[1.5] text-[#FFF9F6E6] [&_b]:text-accent"
            {...scroll('text')}
          >
            Participar do Vision 2B significa estar em um ambiente no qual conteúdo e relacionamento acontecem com um
            propósito: <b>aproximar pessoas e empresas que podem gerar valor umas para as outras.</b>
          </p>
          <p
            className="mt-4 w-[700px] max-w-full text-center font-dm text-[16px] leading-[1.5] text-[#FFF9F6E6]"
            {...scroll('text')}
          >
            É a oportunidade de conhecer novas ideias, acompanhar tendências, encontrar soluções, ampliar sua rede de
            contatos e conversar pessoalmente com empresários, gestores e marcas.
          </p>
          <p
            className="mt-4 w-[700px] max-w-full text-center font-dm text-[16px] leading-[1.5] text-[#FFF9F6E6]"
            {...scroll('text')}
          >
            <strong>Não é apenas sobre assistir ao que acontece no palco.</strong>
          </p>
          <h3
            className="pill mt-4 text-[25px] leading-[1.4] font-medium max-md:w-[280px] max-md:text-center max-md:text-[16px]"
            {...scroll('text')}
          >
            É sobre quem você pode encontrar quando sair dele.
          </h3>
          <Deco
            kind="cursor"
            className="absolute top-[350px] right-[200px] w-20 max-md:top-[590px] max-md:right-[-32px] max-md:w-12"
          >
            <Img src="images/mouse.png" width={80} height={80} />
          </Deco>
        </div>
      </Boxed>
    </section>
  )
}

/* ======================================================================
   Patrocínio — floating tube
   ====================================================================== */
export function Patrocinio() {
  return (
    <section className="relative z-[21] flex flex-row items-center justify-center gap-8 bg-white py-20 max-md:px-4 max-md:pt-40 max-md:pb-[330px]">
      <BgLayer img={{ d: 'images/frame_111.webp', m: 'images/frame_10.webp' }} />
      <BgLayer
        img={{ d: 'images/quadrado3.webp', m: 'images/quadrados_4.webp' }}
        pos={{ d: '-32px 50%', t: '0% 0%', m: 'top center' }}
        size={{ d: '30% auto', m: 'contain' }}
      />
      <Boxed className="flex-col items-center justify-center">
        <h2 {...scroll('title')} className="heading gradient-text-dark w-[1000px] max-w-full text-center text-[61px] max-md:text-[31px] leading-[1.1]">
          Coloque sua marca diante de quem toma decisões
        </h2>
        <h3 {...scroll('text')} className="w-[700px] max-w-full text-center font-dm text-[16px] leading-[1.4] font-normal text-[#070707CC]">
          Patrocinar o Vision 2B é transformar presença de marca em oportunidade de relacionamento. Sua empresa passa a
          fazer parte de um ambiente composto por empresários, empreendedores, gestores, compradores, PMEs e potenciais
          clientes. Além de ampliar sua visibilidade, o patrocínio permite fortalecer o posicionamento institucional da
          empresa e criar oportunidades reais de relacionamento e geração de negócios.
        </h3>
        <p {...scroll('text')} className="mt-4 w-[700px] max-w-full text-center font-dm text-[16px] leading-[1.5] text-[#070707CC]">
          <strong>Não apareça apenas para o público.</strong>
        </p>
        <h3 {...scroll('text')} className="pill mt-2 w-fit border border-accent text-[20px] leading-[1.4] font-semibold text-secondary max-md:w-[280px] max-md:text-center max-md:text-[16px]">
          Faça parte da experiência dele.
        </h3>
        <CtaButton location="patrocinio" bright className="mt-6 justify-start" {...scroll('text')} />
      </Boxed>
      {/* Tube: ~85% of the section height, vertically centered; -15deg base rotation stands it more upright */}
      <Deco
        kind="float"
        className="absolute top-1/2 right-0 z-[25] h-[85%] -translate-y-1/2 max-md:top-[103%] max-md:right-1/2 max-md:h-auto max-md:w-[160px] max-md:translate-x-1/2 max-md:-translate-y-full"
      >
        <Img src="images/tubo.webp" className="h-full w-auto max-w-none rotate-[-15deg] max-md:h-auto max-md:w-full" />
      </Deco>
    </section>
  )
}

/* ======================================================================
   Categorias + infinite photo carousel
   ====================================================================== */
const CATEGORIES = ['Naming Rights', 'Visionário, Estratégico', 'Ouro', 'Prata', 'Bronze ', 'Expositor']

// 59 event photos, in display order
const CAROUSEL = [
  '05645', '05704', '05724', '05796', '05808', '05814', '05843', '05852', '05867', '05899',
  '05913', '05933', '06006', '06040', '06045', '06058', '06082', '06121', '06127', '06132',
  '06156', '06175', '06180', '06261', '06268', '06271', '06280', '06284', '06290', '06377',
  '06382', '06401', '06410', '06416', '06426', '06449', '06462', '06557', '06565', '06629',
  '06677', '06683', '06688', '06690', '06707', '06717', '06729', '06730', '06752', '06757',
  '06760', '06767', '06770', '06773', '06775', '06778', '06780', '06783', '06720',
].map((n) => `photos/EMY${n}.jpg`)

export function Categorias() {
  return (
    <section className="relative z-[20] flex flex-col items-center justify-center pt-20 max-md:px-4">
      <BgLayer
        img={{ d: 'images/frame_18_invertido.webp', m: 'images/frame_21-1-scaled.webp' }}
        pos={{ d: '64px 50%', t: '64px 0%', m: '64px 0%' }}
      />
      <Boxed className="flex-row items-center justify-center gap-8 max-md:flex-col">
        <div className="flex w-[60%] flex-col gap-2 max-md:w-full">
          <h2 {...scroll('title')} className="heading gradient-text text-[49px] max-md:text-[31px]">
            Encontre o nível de presença ideal para sua marca
          </h2>
          <h3 {...scroll('text')} className="w-[600px] max-w-full font-dm text-[16px] leading-[1.4] font-normal text-[#FFF9F6CC]">
            O Vision 2B oferece diferentes categorias de participação, permitindo que empresas definam como desejam
            estar presentes no evento. <br />
            <br />
            As oportunidades incluem diferentes possibilidades de espaço, exposição da marca, presença na programação,
            ingressos, credenciais e comunicação durante o evento.
            <br />
            <br />
            Assim, sua empresa pode escolher entre uma presença institucional de grande impacto, uma atuação estratégica
            ou uma participação focada na Feira de Negócios.
          </h3>
          <CtaButton location="categorias" className="mt-6 justify-start" {...scroll('text')} />
        </div>

        <div
          {...scroll('card')}
          className="glass relative flex w-[40%] flex-col gap-2 rounded-2xl border border-[#FF40004D] bg-[#0000004C] p-8 shadow-[0_8px_16px_0_rgba(0,0,0,0.5)] max-md:w-full"
        >
          <h3
            className="pill self-start text-[25px] leading-none font-medium max-md:w-[280px] max-md:self-center max-md:text-center max-md:text-[16px]"
          >
            Categorias
          </h3>
          <ul className="mt-4 flex w-[600px] max-w-full flex-col gap-2 self-start">
            {CATEGORIES.map((c) => (
              <li
                key={c}
                className="flex items-center gap-2 font-display text-[25px] leading-[1.4] font-semibold tracking-[-0.5px] text-primary uppercase italic max-md:items-start max-md:text-[20px]"
              >
                <SvgIcon
                  src="icons/vision-icon.svg"
                  size={24}
                  color="#FFF9F6"
                  className="max-md:mt-1.5 max-md:!h-4 max-md:!w-4"
                />
                {c}
              </li>
            ))}
          </ul>
          <Cube />
        </div>
      </Boxed>

      {/* Infinite linear carousel (GSAP, 7s per slide) — in the flow, overlapping the next section by 80px.
          Slides are 450×300 at 1920px and scale down with the viewport. */}
      <div className="relative z-[20] mt-12 -mb-20 w-full overflow-hidden max-md:-mx-4 max-md:w-[calc(100%+2rem)]">
        <div className="marquee-track flex w-max gap-3">
          {[...CAROUSEL, ...CAROUSEL].map((src, i) => (
            <img
              key={i}
              src={media(src, 'thumb')}
              alt=""
              loading="lazy"
              decoding="async"
              width={450}
              height={300}
              aria-hidden={i >= CAROUSEL.length}
              className="h-auto w-[clamp(220px,23.4vw,450px)] shrink-0 rounded-2xl object-cover [aspect-ratio:3/2]"
            />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ======================================================================
   Conteúdo patrocinado
   ====================================================================== */
export function Conteudo() {
  return (
    <section className="relative flex flex-col items-center justify-center gap-8 bg-white pt-[200px] pb-[160px] max-md:px-4 max-md:pt-40 max-md:pb-[250px]">
      <BgLayer img={{ d: 'images/frame_111.webp', m: 'images/frame_101.webp' }} />
      <BgLayer
        img="images/fechadura-escada-e1788296415243.png"
        pos={{ d: 'center right', m: 'bottom center' }}
        size={{ d: 'contain', m: '45% auto' }}
      />
      <Boxed className="flex-col items-center">
        <div className="flex w-fit flex-col items-center justify-center gap-2 max-md:w-full">
          <h2 {...scroll('title')} className="heading gradient-text-dark w-[700px] max-w-full text-center text-[49px] max-md:text-[31px]">
            Sua marca também pode fazer parte do conteúdo
          </h2>
          <h3 {...scroll('text')} className="w-[700px] max-w-full text-center font-dm text-[16px] leading-[1.4] font-normal text-[#070707CC]">
            No Vision 2B, empresas podem ir além da exposição tradicional e ocupar espaços dentro da experiência e da
            programação do evento.
            <br />
            <br />
            Entre as possibilidades previstas estão conteúdo patrocinado, talks patrocinadas, interação de marca com
            palestrantes e inserções em telas durante a programação ou nos intervalos.
          </h3>
          <p {...scroll('text')} className="mt-4 w-[700px] max-w-full text-center font-dm text-[16px] leading-[1.5] text-[#070707CC]">
            <strong>Porque uma marca lembrada não é apenas aquela que aparece mais.</strong>
          </p>
          <h3 {...scroll('text')} className="pill mt-2 w-fit self-center border border-accent text-[20px] leading-none font-semibold max-md:w-[280px] max-md:text-center max-md:text-[16px]">
            É aquela que aparece no momento certo e de uma forma relevante para o público.
          </h3>
        </div>
      </Boxed>
      {/* z-[30]: above the previous section's carousel (this section has no z-index/transform) */}
      <Deco kind="float" className="absolute -bottom-8 left-0 z-[30] w-1/4 max-lg:hidden">
        <Img src="images/chave3.webp" className="w-full object-contain" />
      </Deco>
    </section>
  )
}

/* ======================================================================
   Jornada do participante — Three.js key
   ====================================================================== */
const STEPS = [
  { side: 'journey-card--left', w: 'w-[550px]', y: '0px -1300px', text: 'A experiência com uma marca pode começar antes mesmo do primeiro conteúdo no palco.' },
  {
    side: 'journey-card--right',
    w: 'w-[600px]',
    y: '0px -1400px',
    text: 'O Vision 2B possui oportunidades de presença em elementos que acompanham o participante durante o evento, como crachá oficial, cordão oficial, kit de boas-vindas, materiais promocionais e brindes.',
  },
  {
    side: 'journey-card--left',
    w: 'w-[550px]',
    y: '0px -1300px',
    text: 'São pontos de contato que fazem a marca deixar de ser apenas uma logomarca no ambiente para passar a fazer parte da experiência.',
  },
]

export function Jornada() {
  return (
    <section
      id="journey"
      className="relative flex flex-col items-center justify-start gap-8 pt-20 pb-[clamp(60px,5.83vw,112px)] max-md:px-4 max-md:pb-20"
    >
      <BgLayer img={{ d: 'images/frame_13.webp', m: 'images/frame_222-e1767979050720.webp' }} />
      <BgLayer img="images/Icone_3.webp" size={{ d: '50% auto', m: '100% auto' }} />
      {/* 3D key (WebGL): covers the whole section, behind the cards (z-10 < z-20), scrolls with it */}
      <div id="key-canvas" aria-hidden className="absolute inset-0 z-10 cursor-grab touch-pan-y select-none" />
      <Boxed className="flex-col items-center gap-8">
        <h2
          className="heading gt-light-100-b relative z-[11] w-[950px] max-w-full text-center text-[31px] [&_b]:text-[76px] max-md:[&_b]:text-[31px]"
          {...scroll('title')}
        >
          Esteja presente em diferentes momentos <br /> <b>da jornada do participante</b>
        </h2>
        {/* Figma spacing at 1920px, scaled with the viewport below it: card 1 260px below the title
            (minus the 2rem gap of Boxed), 250px between cards. Mobile: 10vh. */}
        <div className="flex w-full flex-col items-center gap-[clamp(133px,13.02vw,250px)] mt-[calc(clamp(139px,13.54vw,260px)_-_2rem)] max-md:mt-[calc(10vh_-_2rem)] max-md:gap-[10vh]">
          {STEPS.map((s) => (
            <h3
              key={s.text}
              className={`journey-card ${s.side} ${s.w} max-w-full overflow-hidden rounded-2xl border border-[#FF40004D] bg-black p-8 font-display text-[25px] leading-[1.3] font-medium text-primary shadow-[0_8px_16px_0_rgba(0,0,0,0.5)] [background-position:var(--bp)] max-md:p-6 max-md:text-[20px] max-md:[background-position:0px_-750px]`}
              style={{
                backgroundImage: `url("${media('images/frame_21-1-scaled.webp')}")`,
                ['--bp' as string]: s.y,
                backgroundSize: 'cover',
                backgroundRepeat: 'no-repeat',
              }}
            >
              {s.text}
            </h3>
          ))}
        </div>
      </Boxed>
    </section>
  )
}
