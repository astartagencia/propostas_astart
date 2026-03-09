const SERVICES_MAP = {
  social: 'Gestão de Redes Sociais',
  traffic: 'Tráfego Pago (Meta Ads / Google Ads)',
  av: 'Captação Audiovisual',
  branding: 'Identidade Visual / Branding',
  sites: 'Sites / Landing Pages',
}

export function buildProposalHTML(proposal, aiContent) {
  const {
    client,
    segment,
    services = [],
    value,
    tipoProjeto,
    formaPagamento,
    prazo,
    contract,
    payDay,
    direcionamentos = {},
  } = proposal

  const {
    heroDesc = '',
    visaoGeral = '',
    includedItems = [],
    serviceBlocks = [],
    condicoes = [],
    observacoes = '',
  } = aiContent

  const d = {
    intro_agencia: direcionamentos.intro_agencia !== false,
    feedbacks: direcionamentos.feedbacks !== false,
    processo: direcionamentos.processo !== false,
    citacao: direcionamentos.citacao !== false,
  }

  const servicesLabels = services.map((s) => SERVICES_MAP[s] || s)
  const tipoLabel = tipoProjeto === 'mensal' ? 'Fee Mensal' : 'Projeto Único'

  // Monta lista de seções para calcular total de slides
  const sections = []
  sections.push({ id: 'hero', label: 'Início' })
  if (d.intro_agencia) sections.push({ id: 'bigstatement', label: 'Astart' })
  if (d.intro_agencia) sections.push({ id: 'quemsomos', label: 'Quem Somos' })
  if (d.feedbacks) sections.push({ id: 'feedbacks', label: 'Feedbacks' })
  if (d.intro_agencia) sections.push({ id: 'diferenciais', label: 'Diferenciais' })
  if (d.intro_agencia) sections.push({ id: 'solucoes', label: 'Soluções' })
  sections.push({ id: 'cover', label: 'Proposta' })
  sections.push({ id: 'visao', label: 'Visão Geral' })
  sections.push({ id: 'incluso', label: 'Inclusos' })
  serviceBlocks.forEach((sb, i) => sections.push({ id: `service-${i}`, label: sb.title }))
  sections.push({ id: 'investimento', label: 'Investimento' })
  if (d.processo) sections.push({ id: 'processo', label: 'Processo' })
  if (d.citacao) sections.push({ id: 'citacao', label: 'Citação' })
  sections.push({ id: 'encerramento', label: 'Contato' })

  const navDots = sections
    .map(
      (s, i) => `<button class="nav-dot" data-index="${i}" title="${s.label}" onclick="goToSlide(${i})"></button>`
    )
    .join('\n')

  const serviceBlocksHTML = serviceBlocks
    .map(
      (sb) => `
    <section class="slide" data-reveal>
      <div class="slide-content">
        <p class="eyebrow">Serviço</p>
        <h2>${sb.title}</h2>
        <p class="service-desc">${sb.content}</p>
        <ul class="bullets">
          ${sb.bullets.map((b) => `<li><span class="bullet-dot">✦</span>${b}</li>`).join('')}
        </ul>
      </div>
    </section>`
    )
    .join('\n')

  const includedItemsHTML = includedItems
    .map(
      (item) => `
      <div class="included-card" data-reveal>
        <div class="included-icon">✦</div>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </div>`
    )
    .join('\n')

  const condicoesHTML = condicoes.map((c) => `<li>${c}</li>`).join('')

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Proposta — ${client} | Astart Studio</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
<style>
  :root {
    --pink: #F0197A;
    --pink-light: #ff4d9a;
    --dark-1: #0a0a0a;
    --dark-2: #111111;
    --dark-3: #181818;
    --dark-4: #222222;
    --text: #e2e8f0;
    --text-muted: #94a3b8;
    --border: rgba(255,255,255,0.08);
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html {
    scroll-snap-type: y mandatory;
    overflow-y: scroll;
    scroll-behavior: smooth;
  }

  body {
    font-family: 'Poppins', sans-serif;
    background: var(--dark-1);
    color: var(--text);
    cursor: default;
  }

  /* Barra de progresso */
  #progress-bar {
    position: fixed;
    top: 0; left: 0;
    height: 3px;
    background: var(--pink);
    width: 0%;
    z-index: 1000;
    transition: width 0.3s ease;
  }

  /* Nav dots */
  #nav-dots {
    position: fixed;
    right: 24px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    gap: 10px;
    z-index: 999;
  }

  .nav-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: rgba(255,255,255,0.25);
    border: none;
    cursor: pointer;
    transition: all 0.3s ease;
    padding: 0;
  }

  .nav-dot.active {
    background: var(--pink);
    transform: scale(1.4);
  }

  /* Rodapé de contato fixo */
  #footer-contact {
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 20px;
    align-items: center;
    background: rgba(10,10,10,0.85);
    backdrop-filter: blur(12px);
    border: 1px solid var(--border);
    border-radius: 100px;
    padding: 10px 24px;
    z-index: 998;
    font-size: 12px;
    color: var(--text-muted);
    white-space: nowrap;
  }

  #footer-contact a {
    color: var(--text-muted);
    text-decoration: none;
    transition: color 0.2s;
  }

  #footer-contact a:hover { color: var(--pink); }

  #footer-contact .sep { opacity: 0.3; }

  /* Slides */
  .slide {
    scroll-snap-align: start;
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
  }

  .slide:nth-child(odd) { background: var(--dark-1); }
  .slide:nth-child(even) { background: var(--dark-2); }

  .slide-content {
    max-width: 860px;
    width: 90%;
    padding: 40px 0;
    z-index: 1;
  }

  /* Reveal animation */
  [data-reveal] {
    opacity: 0;
    transform: translateY(40px);
    transition: opacity 0.7s ease, transform 0.7s ease;
  }

  [data-reveal].revealed {
    opacity: 1;
    transform: translateY(0);
  }

  /* Typography */
  .eyebrow {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: var(--pink);
    margin-bottom: 16px;
  }

  h1 { font-size: clamp(36px, 6vw, 72px); font-weight: 800; line-height: 1.05; }
  h2 { font-size: clamp(28px, 4vw, 52px); font-weight: 700; line-height: 1.1; }
  h3 { font-size: clamp(18px, 2.5vw, 26px); font-weight: 600; }

  .text-pink { color: var(--pink); }
  .text-muted { color: var(--text-muted); }

  .gradient-text {
    background: linear-gradient(135deg, #fff 0%, var(--pink) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  /* Hero */
  #hero {
    background: var(--dark-1);
  }

  #hero::before {
    content: '';
    position: absolute;
    top: -200px; right: -200px;
    width: 600px; height: 600px;
    background: radial-gradient(circle, rgba(240,25,122,0.15) 0%, transparent 70%);
    pointer-events: none;
  }

  .hero-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(240,25,122,0.1);
    border: 1px solid rgba(240,25,122,0.3);
    border-radius: 100px;
    padding: 6px 16px;
    font-size: 12px;
    font-weight: 500;
    color: var(--pink);
    margin-bottom: 32px;
  }

  .hero-title {
    font-size: clamp(14px, 2vw, 18px);
    font-weight: 400;
    color: var(--text-muted);
    margin-top: 24px;
    max-width: 580px;
    line-height: 1.6;
  }

  .hero-logo {
    position: absolute;
    top: 32px; left: 50%;
    transform: translateX(-50%);
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 2px;
    text-transform: uppercase;
  }

  /* Big statement */
  #bigstatement {
    background: var(--pink);
  }

  #bigstatement h2 {
    font-size: clamp(32px, 5vw, 64px);
    font-weight: 900;
    color: #fff;
    line-height: 1.05;
  }

  /* Quem somos */
  .two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 60px;
    align-items: center;
  }

  @media (max-width: 700px) {
    .two-col { grid-template-columns: 1fr; gap: 32px; }
  }

  .qs-text p {
    color: var(--text-muted);
    line-height: 1.8;
    font-size: 15px;
    margin-bottom: 16px;
  }

  .qs-stats {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .stat-item .stat-num {
    font-size: 48px;
    font-weight: 800;
    color: var(--pink);
    line-height: 1;
  }

  .stat-item .stat-label {
    font-size: 13px;
    color: var(--text-muted);
    margin-top: 4px;
  }

  /* Feedbacks */
  .feedbacks-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    margin-top: 40px;
  }

  @media (max-width: 700px) {
    .feedbacks-grid { grid-template-columns: 1fr; }
  }

  .feedback-card {
    background: var(--dark-3);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 24px;
  }

  .feedback-card .stars {
    color: var(--pink);
    font-size: 14px;
    margin-bottom: 12px;
  }

  .feedback-card blockquote {
    font-size: 14px;
    line-height: 1.7;
    color: var(--text-muted);
    font-style: italic;
    margin-bottom: 16px;
  }

  .feedback-card .author {
    font-size: 13px;
    font-weight: 600;
  }

  .feedback-card .author-role {
    font-size: 12px;
    color: var(--text-muted);
  }

  /* Diferenciais */
  .dif-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-top: 40px;
  }

  @media (max-width: 700px) {
    .dif-grid { grid-template-columns: 1fr; }
  }

  .dif-item {
    background: var(--dark-3);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 20px;
  }

  .dif-item .dif-icon {
    font-size: 24px;
    margin-bottom: 12px;
  }

  .dif-item h4 {
    font-size: 15px;
    font-weight: 600;
    margin-bottom: 8px;
  }

  .dif-item p {
    font-size: 13px;
    color: var(--text-muted);
    line-height: 1.6;
  }

  /* Soluções */
  .sol-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-top: 36px;
  }

  @media (max-width: 700px) {
    .sol-grid { grid-template-columns: 1fr; }
  }

  .sol-item {
    display: flex;
    align-items: center;
    gap: 16px;
    background: var(--dark-3);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 18px 20px;
    font-size: 14px;
    font-weight: 500;
  }

  .sol-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--pink);
    flex-shrink: 0;
  }

  /* Cover */
  #cover {
    background: var(--dark-1);
  }

  #cover::before {
    content: '';
    position: absolute;
    bottom: -100px; left: -100px;
    width: 500px; height: 500px;
    background: radial-gradient(circle, rgba(240,25,122,0.12) 0%, transparent 70%);
  }

  .cover-tag {
    display: inline-block;
    background: rgba(240,25,122,0.1);
    border: 1px solid rgba(240,25,122,0.3);
    color: var(--pink);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 2px;
    text-transform: uppercase;
    padding: 6px 14px;
    border-radius: 100px;
    margin-bottom: 24px;
  }

  .cover-divider {
    width: 60px;
    height: 3px;
    background: var(--pink);
    margin: 24px 0;
  }

  .cover-segment {
    font-size: 18px;
    color: var(--text-muted);
    font-weight: 400;
  }

  /* Visão Geral */
  .visao-text {
    font-size: clamp(16px, 2vw, 20px);
    line-height: 1.8;
    color: var(--text-muted);
    margin-top: 32px;
    max-width: 720px;
  }

  .visao-text strong { color: var(--text); }

  /* Incluso */
  #incluso {
    height: auto;
    min-height: 100vh;
    padding: 80px 0;
  }

  .included-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 16px;
    margin-top: 40px;
  }

  .included-card {
    background: var(--dark-3);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 24px;
    transition: border-color 0.3s;
  }

  .included-card:hover { border-color: rgba(240,25,122,0.4); }

  .included-icon {
    font-size: 20px;
    color: var(--pink);
    margin-bottom: 12px;
  }

  .included-card h3 {
    font-size: 15px;
    font-weight: 600;
    margin-bottom: 8px;
  }

  .included-card p {
    font-size: 13px;
    color: var(--text-muted);
    line-height: 1.6;
  }

  /* Service blocks */
  .service-desc {
    font-size: 16px;
    color: var(--text-muted);
    line-height: 1.7;
    margin: 24px 0 32px;
    max-width: 640px;
  }

  .bullets {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .bullets li {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    font-size: 15px;
    line-height: 1.5;
  }

  .bullet-dot {
    color: var(--pink);
    font-size: 12px;
    margin-top: 2px;
    flex-shrink: 0;
  }

  /* Investimento */
  #investimento { background: var(--dark-2); }

  .invest-value {
    font-size: clamp(40px, 6vw, 80px);
    font-weight: 800;
    color: var(--pink);
    line-height: 1;
    margin: 24px 0 8px;
  }

  .invest-tipo {
    font-size: 16px;
    color: var(--text-muted);
    margin-bottom: 40px;
  }

  .invest-details {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 16px;
    margin: 32px 0;
  }

  .invest-detail-item {
    background: var(--dark-3);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 18px 20px;
  }

  .invest-detail-item .label {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 6px;
  }

  .invest-detail-item .val {
    font-size: 16px;
    font-weight: 600;
  }

  .condicoes-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 24px 0;
  }

  .condicoes-list li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 14px;
    color: var(--text-muted);
  }

  .condicoes-list li::before {
    content: '→';
    color: var(--pink);
    flex-shrink: 0;
  }

  .obs-text {
    font-size: 14px;
    color: var(--text-muted);
    background: var(--dark-3);
    border-left: 3px solid var(--pink);
    padding: 16px 20px;
    border-radius: 0 8px 8px 0;
    margin-top: 24px;
    line-height: 1.7;
  }

  /* Processo */
  .processo-steps {
    display: flex;
    flex-direction: column;
    gap: 0;
    margin-top: 40px;
    position: relative;
  }

  .processo-steps::before {
    content: '';
    position: absolute;
    left: 19px;
    top: 0; bottom: 0;
    width: 2px;
    background: var(--border);
  }

  .step {
    display: flex;
    gap: 24px;
    align-items: flex-start;
    padding: 0 0 32px;
    position: relative;
  }

  .step-num {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--dark-3);
    border: 2px solid var(--pink);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 700;
    color: var(--pink);
    flex-shrink: 0;
    position: relative;
    z-index: 1;
  }

  .step-content h4 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 6px;
  }

  .step-content p {
    font-size: 14px;
    color: var(--text-muted);
    line-height: 1.6;
  }

  /* Citação */
  #citacao { background: var(--dark-3); }

  .quote-wrap {
    text-align: center;
    max-width: 700px;
    margin: 0 auto;
  }

  .quote-mark {
    font-size: 120px;
    color: var(--pink);
    opacity: 0.2;
    line-height: 0.6;
    font-family: Georgia, serif;
    display: block;
    margin-bottom: 32px;
  }

  .quote-text {
    font-size: clamp(20px, 3vw, 32px);
    font-weight: 600;
    line-height: 1.4;
    font-style: italic;
  }

  .quote-author {
    font-size: 14px;
    color: var(--text-muted);
    margin-top: 24px;
  }

  /* Encerramento */
  #encerramento { background: var(--dark-1); }

  #encerramento::before {
    content: '';
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    width: 600px; height: 600px;
    background: radial-gradient(circle, rgba(240,25,122,0.1) 0%, transparent 70%);
    pointer-events: none;
  }

  .enc-content { text-align: center; }

  .enc-title {
    font-size: clamp(40px, 6vw, 80px);
    font-weight: 900;
  }

  .enc-sub {
    font-size: 18px;
    color: var(--text-muted);
    margin: 16px 0 48px;
  }

  .enc-links {
    display: flex;
    gap: 12px;
    justify-content: center;
    flex-wrap: wrap;
    margin-bottom: 40px;
  }

  .enc-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: var(--dark-3);
    border: 1px solid var(--border);
    border-radius: 100px;
    padding: 10px 20px;
    font-size: 13px;
    color: var(--text);
    text-decoration: none;
    transition: border-color 0.2s, color 0.2s;
  }

  .enc-link:hover { border-color: var(--pink); color: var(--pink); }

  .btn-whatsapp {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: var(--pink);
    color: #fff;
    text-decoration: none;
    padding: 16px 36px;
    border-radius: 100px;
    font-size: 16px;
    font-weight: 600;
    transition: opacity 0.2s, transform 0.2s;
  }

  .btn-whatsapp:hover { opacity: 0.9; transform: scale(1.02); }

  .astart-sig {
    margin-top: 48px;
    font-size: 12px;
    color: var(--text-muted);
    letter-spacing: 2px;
    text-transform: uppercase;
  }
</style>
</head>
<body>

<div id="progress-bar"></div>

<nav id="nav-dots">
${navDots}
</nav>

<div id="footer-contact">
  <a href="https://instagram.com/astartstudio_" target="_blank">@astartstudio_</a>
  <span class="sep">|</span>
  <a href="https://www.astartstudio.com.br" target="_blank">astartstudio.com.br</a>
  <span class="sep">|</span>
  <a href="mailto:contato@astartstudio.com.br">contato@astartstudio.com.br</a>
</div>

<!-- SEÇÃO 1: HERO -->
<section class="slide" id="hero">
  <div class="hero-logo">Astart <span style="color:var(--pink)">Studio</span></div>
  <div class="slide-content" data-reveal>
    <div class="hero-label">✦ Proposta Comercial</div>
    <h1>${client}<br><span class="text-pink">×</span> <span class="gradient-text">Astart</span></h1>
    <p class="hero-title">${heroDesc}</p>
  </div>
</section>

${d.intro_agencia ? `<!-- SEÇÃO 2: BIG STATEMENT -->
<section class="slide" id="bigstatement">
  <div class="slide-content" data-reveal>
    <h2>Não fazemos apenas<br>marketing.<br>Construímos <em>legados.</em></h2>
  </div>
</section>

<!-- SEÇÃO 3: QUEM SOMOS -->
<section class="slide" id="quemsomos">
  <div class="slide-content">
    <div class="two-col">
      <div class="qs-text" data-reveal>
        <p class="eyebrow">Sobre nós</p>
        <h2>Quem é a <span class="text-pink">Astart</span></h2>
        <br>
        <p>Somos uma agência de branding e marketing digital com foco em resultados reais. Combinamos estratégia, criatividade e tecnologia para transformar marcas em referências no seu segmento.</p>
        <p>Nossa equipe multidisciplinar atua em todos os pontos de contato da marca — do posicionamento estratégico à execução criativa — garantindo consistência e impacto em cada entrega.</p>
      </div>
      <div class="qs-stats" data-reveal>
        <div class="stat-item">
          <div class="stat-num">5+</div>
          <div class="stat-label">Anos de experiência</div>
        </div>
        <div class="stat-item">
          <div class="stat-num">80+</div>
          <div class="stat-label">Clientes atendidos</div>
        </div>
        <div class="stat-item">
          <div class="stat-num">200+</div>
          <div class="stat-label">Projetos entregues</div>
        </div>
      </div>
    </div>
  </div>
</section>` : ''}

${d.feedbacks ? `<!-- SEÇÃO 4: FEEDBACKS -->
<section class="slide" id="feedbacks" style="height:auto;min-height:100vh;padding:80px 0;">
  <div class="slide-content">
    <div data-reveal>
      <p class="eyebrow">Depoimentos</p>
      <h2>O que nossos clientes <span class="text-pink">dizem</span></h2>
    </div>
    <div class="feedbacks-grid">
      <div class="feedback-card" data-reveal>
        <div class="stars">★★★★★</div>
        <blockquote>"A Astart transformou completamente a presença digital da nossa marca. Em 3 meses, triplicamos o engajamento e dobramos as conversões. Recomendo muito!"</blockquote>
        <div class="author">Carolina Mendes</div>
        <div class="author-role">CEO — Vitale Clínica Estética</div>
      </div>
      <div class="feedback-card" data-reveal>
        <div class="stars">★★★★★</div>
        <blockquote>"Profissionalismo e criatividade de altíssimo nível. A equipe entendeu nossa marca melhor do que nós mesmos e entregou muito além do esperado."</blockquote>
        <div class="author">Rafael Souza</div>
        <div class="author-role">Diretor Comercial — Grupo Luminar</div>
      </div>
      <div class="feedback-card" data-reveal>
        <div class="stars">★★★★★</div>
        <blockquote>"Parceria incrível! A Astart nos ajudou a lançar nossa marca do zero com uma identidade visual que realmente comunica quem somos. Resultado excepcional."</blockquote>
        <div class="author">Ana Lima</div>
        <div class="author-role">Fundadora — Bloom Wellness</div>
      </div>
    </div>
  </div>
</section>` : ''}

${d.intro_agencia ? `<!-- SEÇÃO 5: DIFERENCIAIS -->
<section class="slide" id="diferenciais" style="height:auto;min-height:100vh;padding:80px 0;">
  <div class="slide-content">
    <div data-reveal>
      <p class="eyebrow">Por que a Astart</p>
      <h2>Nossos <span class="text-pink">Diferenciais</span></h2>
    </div>
    <div class="dif-grid">
      <div class="dif-item" data-reveal>
        <div class="dif-icon">🎯</div>
        <h4>Estratégia antes de tudo</h4>
        <p>Todo projeto começa com um diagnóstico profundo da marca e do mercado.</p>
      </div>
      <div class="dif-item" data-reveal>
        <div class="dif-icon">⚡</div>
        <h4>Entrega ágil e consistente</h4>
        <p>Processos otimizados que garantem qualidade sem comprometer prazos.</p>
      </div>
      <div class="dif-item" data-reveal>
        <div class="dif-icon">📊</div>
        <h4>Foco em resultados reais</h4>
        <p>Métricas claras, relatórios transparentes e otimização contínua.</p>
      </div>
      <div class="dif-item" data-reveal>
        <div class="dif-icon">🎨</div>
        <h4>Criatividade com propósito</h4>
        <p>Design e conteúdo que conectam, engajam e convertem.</p>
      </div>
      <div class="dif-item" data-reveal>
        <div class="dif-icon">🤝</div>
        <h4>Atendimento personalizado</h4>
        <p>Você tem um time dedicado que conhece sua marca de perto.</p>
      </div>
      <div class="dif-item" data-reveal>
        <div class="dif-icon">🔒</div>
        <h4>Parceria de longo prazo</h4>
        <p>Trabalhamos como extensão do seu time, não como fornecedor.</p>
      </div>
    </div>
  </div>
</section>

<!-- SEÇÃO 6: SOLUÇÕES -->
<section class="slide" id="solucoes" style="height:auto;min-height:100vh;padding:80px 0;">
  <div class="slide-content">
    <div data-reveal>
      <p class="eyebrow">O que fazemos</p>
      <h2>Soluções que a <span class="text-pink">Astart</span> oferece</h2>
    </div>
    <div class="sol-grid">
      <div class="sol-item" data-reveal><div class="sol-dot"></div>Gestão de Redes Sociais</div>
      <div class="sol-item" data-reveal><div class="sol-dot"></div>Tráfego Pago (Meta Ads / Google Ads)</div>
      <div class="sol-item" data-reveal><div class="sol-dot"></div>Identidade Visual / Branding</div>
      <div class="sol-item" data-reveal><div class="sol-dot"></div>Sites / Landing Pages</div>
      <div class="sol-item" data-reveal><div class="sol-dot"></div>Captação Audiovisual</div>
      <div class="sol-item" data-reveal><div class="sol-dot"></div>Estratégia de Conteúdo</div>
    </div>
  </div>
</section>` : ''}

<!-- SEÇÃO 7: COVER DA PROPOSTA -->
<section class="slide" id="cover">
  <div class="slide-content" data-reveal>
    <div class="cover-tag">Proposta Exclusiva</div>
    <h2 style="font-size:clamp(14px,1.5vw,18px);color:var(--text-muted);font-weight:400;text-transform:uppercase;letter-spacing:3px;">${segment}</h2>
    <div class="cover-divider"></div>
    <h1 style="font-size:clamp(40px,6vw,80px)">${client}</h1>
    <p class="cover-segment">Elaborada com carinho pela equipe Astart Studio</p>
  </div>
</section>

<!-- SEÇÃO 8: VISÃO GERAL -->
<section class="slide" id="visao">
  <div class="slide-content" data-reveal>
    <p class="eyebrow">Visão Geral</p>
    <h2>O Projeto</h2>
    <p class="visao-text">${visaoGeral}</p>
  </div>
</section>

<!-- SEÇÃO 9: O QUE ESTÁ INCLUSO -->
<section class="slide" id="incluso">
  <div class="slide-content">
    <div data-reveal>
      <p class="eyebrow">Escopo</p>
      <h2>O que está <span class="text-pink">incluso</span></h2>
    </div>
    <div class="included-grid">
      ${includedItemsHTML}
    </div>
  </div>
</section>

<!-- SEÇÕES 10: SERVIÇOS -->
${serviceBlocksHTML}

<!-- SEÇÃO 11: INVESTIMENTO -->
<section class="slide" id="investimento">
  <div class="slide-content" data-reveal>
    <p class="eyebrow">Investimento</p>
    <h2>Proposta <span class="text-pink">Financeira</span></h2>
    <div class="invest-value">R$ ${value || '—'}</div>
    <div class="invest-tipo">${tipoLabel}</div>

    <div class="invest-details">
      ${formaPagamento ? `<div class="invest-detail-item"><div class="label">Forma de Pagamento</div><div class="val">${formaPagamento}</div></div>` : ''}
      ${prazo ? `<div class="invest-detail-item"><div class="label">Prazo</div><div class="val">${prazo}</div></div>` : ''}
      ${tipoProjeto === 'mensal' && contract ? `<div class="invest-detail-item"><div class="label">Contrato Mínimo</div><div class="val">${contract}</div></div>` : ''}
      ${tipoProjeto === 'mensal' && payDay ? `<div class="invest-detail-item"><div class="label">Dia de Pagamento</div><div class="val">Todo dia ${payDay}</div></div>` : ''}
    </div>

    ${condicoes.length > 0 ? `<ul class="condicoes-list">${condicoesHTML}</ul>` : ''}
    ${observacoes ? `<div class="obs-text">${observacoes}</div>` : ''}
  </div>
</section>

${d.processo ? `<!-- SEÇÃO 12: COMO TRABALHAMOS -->
<section class="slide" id="processo" style="height:auto;min-height:100vh;padding:80px 0;">
  <div class="slide-content">
    <div data-reveal>
      <p class="eyebrow">Metodologia</p>
      <h2>Como <span class="text-pink">trabalhamos</span></h2>
    </div>
    <div class="processo-steps">
      <div class="step" data-reveal>
        <div class="step-num">1</div>
        <div class="step-content">
          <h4>Briefing & Diagnóstico</h4>
          <p>Mergulhamos fundo no seu negócio para entender objetivos, público-alvo e diferenciais da marca.</p>
        </div>
      </div>
      <div class="step" data-reveal>
        <div class="step-num">2</div>
        <div class="step-content">
          <h4>Estratégia & Planejamento</h4>
          <p>Desenvolvemos um plano de ação detalhado com metas claras e KPIs definidos.</p>
        </div>
      </div>
      <div class="step" data-reveal>
        <div class="step-num">3</div>
        <div class="step-content">
          <h4>Criação & Produção</h4>
          <p>Nossa equipe criativa entra em ação produzindo conteúdo alinhado à estratégia e identidade da marca.</p>
        </div>
      </div>
      <div class="step" data-reveal>
        <div class="step-num">4</div>
        <div class="step-content">
          <h4>Aprovação & Publicação</h4>
          <p>Apresentamos tudo para sua aprovação antes de publicar, garantindo alinhamento total.</p>
        </div>
      </div>
      <div class="step" data-reveal>
        <div class="step-num">5</div>
        <div class="step-content">
          <h4>Análise & Otimização</h4>
          <p>Monitoramos resultados continuamente e otimizamos a estratégia para maximizar o retorno.</p>
        </div>
      </div>
    </div>
  </div>
</section>` : ''}

${d.citacao ? `<!-- SEÇÃO 13: CITAÇÃO -->
<section class="slide" id="citacao">
  <div class="slide-content">
    <div class="quote-wrap" data-reveal>
      <span class="quote-mark">"</span>
      <p class="quote-text">Uma marca forte não é construída em um dia, mas cada dia é uma oportunidade de construí-la.</p>
      <p class="quote-author">— Astart Studio</p>
    </div>
  </div>
</section>` : ''}

<!-- SEÇÃO 14: ENCERRAMENTO -->
<section class="slide" id="encerramento">
  <div class="slide-content">
    <div class="enc-content" data-reveal>
      <p class="eyebrow">Próximo passo</p>
      <h1 class="enc-title">Bora <span class="text-pink">fechar?</span></h1>
      <p class="enc-sub">Estamos prontos para começar. Fale com a gente!</p>

      <div class="enc-links">
        <a href="https://instagram.com/astartstudio_" target="_blank" class="enc-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
          @astartstudio_
        </a>
        <a href="https://www.astartstudio.com.br" target="_blank" class="enc-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          astartstudio.com.br
        </a>
        <a href="mailto:contato@astartstudio.com.br" class="enc-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          contato@astartstudio.com.br
        </a>
      </div>

      <a href="https://wa.me/5511989384452?text=Ol%C3%A1%2C+vi+a+proposta+e+quero+saber+mais!" target="_blank" class="btn-whatsapp">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        Falar pelo WhatsApp
      </a>

      <div class="astart-sig">Astart Studio © ${new Date().getFullYear()}</div>
    </div>
  </div>
</section>

<script>
  const slides = document.querySelectorAll('.slide')
  const dots = document.querySelectorAll('.nav-dot')
  const progressBar = document.getElementById('progress-bar')
  let currentSlide = 0

  function getSlideIndex() {
    const scrollY = window.scrollY
    const winH = window.innerHeight
    let idx = 0
    let cumH = 0
    slides.forEach((slide, i) => {
      const h = slide.offsetHeight
      if (scrollY >= cumH - winH / 2) idx = i
      cumH += h
    })
    return idx
  }

  function getTotalHeight() {
    let total = 0
    slides.forEach(s => total += s.offsetHeight)
    return total
  }

  function updateUI() {
    currentSlide = getSlideIndex()
    dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide))
    const totalH = getTotalHeight() - window.innerHeight
    const pct = totalH > 0 ? (window.scrollY / totalH) * 100 : 0
    progressBar.style.width = pct + '%'
  }

  function goToSlide(index) {
    let cumH = 0
    slides.forEach((slide, i) => {
      if (i < index) cumH += slide.offsetHeight
    })
    window.scrollTo({ top: cumH, behavior: 'smooth' })
  }

  window.goToSlide = goToSlide

  // Reveal on scroll
  const revealEls = document.querySelectorAll('[data-reveal]')
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed')
      }
    })
  }, { threshold: 0.15 })

  revealEls.forEach(el => observer.observe(el))

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      if (currentSlide < slides.length - 1) goToSlide(currentSlide + 1)
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault()
      if (currentSlide > 0) goToSlide(currentSlide - 1)
    }
  })

  window.addEventListener('scroll', updateUI, { passive: true })
  updateUI()
</script>
</body>
</html>`
}
