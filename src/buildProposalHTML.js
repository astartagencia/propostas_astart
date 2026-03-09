const SERVICES_MAP = {
  social: 'Gestão de Redes Sociais',
  traffic: 'Tráfego Pago (Meta Ads / Google Ads)',
  av: 'Captação Audiovisual',
  branding: 'Identidade Visual / Branding',
  sites: 'Sites / Landing Pages',
}

const FEEDBACKS = [
  {
    name: 'Mariana Costa',
    role: 'Fundadora — Atelier MC',
    text: 'A Astart transformou completamente a presença digital da nossa marca. As redes sociais nunca tiveram tanto engajamento e nossas vendas online cresceram 3x em 4 meses.',
  },
  {
    name: 'Ricardo Alves',
    role: 'CEO — Construtora Alves',
    text: 'Profissionalismo e criatividade em cada entrega. O branding que desenvolveram para nós transmite exatamente quem somos. Recomendo sem hesitar.',
  },
  {
    name: 'Juliana Mendes',
    role: 'Diretora — Clínica Bem Estar',
    text: 'O tráfego pago que gerenciam para nós gerou um ROI impressionante desde o primeiro mês. A equipe é extremamente dedicada e sempre com insights valiosos.',
  },
]

const ETAPAS = [
  { num: '01', title: 'Briefing & Imersão', desc: 'Entendemos profundamente o seu negócio, público-alvo e objetivos para criar uma estratégia sob medida.' },
  { num: '02', title: 'Planejamento', desc: 'Definimos metas, cronograma, ferramentas e todas as ações necessárias para alcançar os resultados.' },
  { num: '03', title: 'Criação & Produção', desc: 'Nossa equipe criativa entra em ação para desenvolver todo o material com excelência e identidade.' },
  { num: '04', title: 'Revisão & Aprovação', desc: 'Apresentamos o trabalho, coletamos feedbacks e refinamos até a aprovação total do cliente.' },
  { num: '05', title: 'Publicação & Monitoramento', desc: 'Lançamos, acompanhamos os resultados em tempo real e otimizamos continuamente.' },
]

export function buildProposalHTML(proposal, aiData) {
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
  } = aiData

  const serviceLabels = services.map((s) => SERVICES_MAP[s] || s)
  const tipoLabel = tipoProjeto === 'mensal' ? 'Fee Mensal' : 'Projeto Único'

  const {
    intro_agencia = true,
    feedbacks = true,
    processo = true,
    citacao = true,
  } = direcionamentos

  // Build slides array
  const slides = []

  // 1. Hero
  slides.push(`
    <section class="slide" id="slide-hero">
      <div class="slide-content hero-content">
        <div class="hero-eyebrow">Proposta Comercial • ${new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</div>
        <h1 class="hero-title">${client}</h1>
        <div class="hero-segment">${segment}</div>
        <p class="hero-desc">${heroDesc}</p>
        <div class="hero-services">
          ${serviceLabels.map((s) => `<span class="service-tag">${s}</span>`).join('')}
        </div>
        <div class="scroll-hint">
          <span>Role para explorar</span>
          <div class="scroll-arrow">↓</div>
        </div>
      </div>
      <div class="hero-bg-glow"></div>
    </section>`)

  // 2. Big statement (se intro_agencia)
  if (intro_agencia) {
    slides.push(`
    <section class="slide" id="slide-statement">
      <div class="slide-content center-content">
        <div class="big-statement">
          <span class="statement-line">Marcas não são</span>
          <span class="statement-line accent">construídas por acaso.</span>
          <span class="statement-line">São planejadas,</span>
          <span class="statement-line">executadas com</span>
          <span class="statement-line accent">propósito.</span>
        </div>
        <p class="statement-sub">E é exatamente isso que fazemos.</p>
      </div>
    </section>`)
  }

  // 3. Quem somos (se intro_agencia)
  if (intro_agencia) {
    slides.push(`
    <section class="slide" id="slide-quemsomos">
      <div class="slide-content two-col">
        <div class="col-left">
          <div class="section-eyebrow">Sobre nós</div>
          <h2 class="section-title">Somos a <span class="pink">Astart Studio</span></h2>
        </div>
        <div class="col-right">
          <p class="body-text">A <strong>Astart Studio</strong> é uma agência de branding e marketing digital especializada em construir e acelerar marcas que querem crescer com estratégia, consistência e identidade própria.</p>
          <p class="body-text">Desde a concepção da identidade visual até a gestão completa da comunicação digital, trabalhamos lado a lado com nossos clientes para transformar negócios em marcas reconhecidas e respeitadas.</p>
          <p class="body-text">Nossa missão é simples: <strong>fazer o seu negócio ser visto, lembrado e escolhido.</strong></p>
          <div class="stats-row">
            <div class="stat"><span class="stat-num">50+</span><span class="stat-label">clientes ativos</span></div>
            <div class="stat"><span class="stat-num">5+</span><span class="stat-label">anos de mercado</span></div>
            <div class="stat"><span class="stat-num">200+</span><span class="stat-label">projetos entregues</span></div>
          </div>
        </div>
      </div>
    </section>`)
  }

  // 4. Feedbacks (se feedbacks)
  if (feedbacks) {
    slides.push(`
    <section class="slide" id="slide-feedbacks">
      <div class="slide-content">
        <div class="section-eyebrow">Depoimentos</div>
        <h2 class="section-title">O que nossos <span class="pink">clientes dizem</span></h2>
        <div class="feedbacks-grid">
          ${FEEDBACKS.map((f) => `
            <div class="feedback-card">
              <div class="feedback-quote">"</div>
              <p class="feedback-text">${f.text}</p>
              <div class="feedback-author">
                <div class="author-avatar">${f.name.charAt(0)}</div>
                <div>
                  <div class="author-name">${f.name}</div>
                  <div class="author-role">${f.role}</div>
                </div>
              </div>
            </div>`).join('')}
        </div>
      </div>
    </section>`)
  }

  // 5. Diferenciais (se intro_agencia)
  if (intro_agencia) {
    slides.push(`
    <section class="slide" id="slide-diferenciais">
      <div class="slide-content">
        <div class="section-eyebrow">Por que a Astart?</div>
        <h2 class="section-title">Nossos <span class="pink">diferenciais</span></h2>
        <div class="diferenciais-grid">
          <div class="diferencial-card">
            <div class="dif-icon">◈</div>
            <h3>Estratégia Data-Driven</h3>
            <p>Decisões baseadas em dados reais, não em achismos. Cada ação é mensurada e otimizada.</p>
          </div>
          <div class="diferencial-card">
            <div class="dif-icon">◈</div>
            <h3>Equipe Especializada</h3>
            <p>Designers, redatores, gestores de tráfego e videomakers trabalhando em sinergia.</p>
          </div>
          <div class="diferencial-card">
            <div class="dif-icon">◈</div>
            <h3>Comunicação Direta</h3>
            <p>Um gestor de conta dedicado para o seu projeto, com relatórios mensais e reuniões regulares.</p>
          </div>
          <div class="diferencial-card">
            <div class="dif-icon">◈</div>
            <h3>Entregas com Qualidade</h3>
            <p>Padrão premium em cada peça entregue, sempre alinhado com a identidade da sua marca.</p>
          </div>
        </div>
      </div>
    </section>`)
  }

  // 6. Soluções (se intro_agencia)
  if (intro_agencia) {
    slides.push(`
    <section class="slide" id="slide-solucoes">
      <div class="slide-content">
        <div class="section-eyebrow">O que fazemos</div>
        <h2 class="section-title">Nossas <span class="pink">soluções</span></h2>
        <div class="solucoes-list">
          <div class="solucao-item"><span class="sol-icon">✦</span><span>Gestão de Redes Sociais</span></div>
          <div class="solucao-item"><span class="sol-icon">✦</span><span>Tráfego Pago — Meta Ads &amp; Google Ads</span></div>
          <div class="solucao-item"><span class="sol-icon">✦</span><span>Captação Audiovisual</span></div>
          <div class="solucao-item"><span class="sol-icon">✦</span><span>Identidade Visual &amp; Branding</span></div>
          <div class="solucao-item"><span class="sol-icon">✦</span><span>Sites &amp; Landing Pages</span></div>
        </div>
      </div>
    </section>`)
  }

  // 7. Cover da proposta
  slides.push(`
    <section class="slide slide-dark-alt" id="slide-cover">
      <div class="slide-content center-content">
        <div class="cover-label">Proposta elaborada para</div>
        <h2 class="cover-client">${client}</h2>
        <div class="cover-segment">${segment}</div>
        <div class="cover-divider"></div>
        <div class="cover-tags">
          ${serviceLabels.map((s) => `<span class="cover-tag">${s}</span>`).join('')}
        </div>
      </div>
    </section>`)

  // 8. Visão Geral
  slides.push(`
    <section class="slide" id="slide-visao">
      <div class="slide-content two-col">
        <div class="col-left">
          <div class="section-eyebrow">A proposta</div>
          <h2 class="section-title">Visão <span class="pink">Geral</span></h2>
        </div>
        <div class="col-right">
          <p class="body-text visao-text">${visaoGeral}</p>
          <div class="visao-meta">
            <div class="meta-item">
              <span class="meta-label">Tipo de projeto</span>
              <span class="meta-value">${tipoLabel}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Prazo</span>
              <span class="meta-value">${prazo || 'A combinar'}</span>
            </div>
          </div>
        </div>
      </div>
    </section>`)

  // 9. O que está incluso
  if (includedItems.length > 0) {
    slides.push(`
    <section class="slide" id="slide-incluso">
      <div class="slide-content">
        <div class="section-eyebrow">Escopo</div>
        <h2 class="section-title">O que está <span class="pink">incluso</span></h2>
        <div class="included-grid">
          ${includedItems.map((item, i) => `
            <div class="included-card">
              <div class="inc-number">0${i + 1}</div>
              <h3 class="inc-title">${item.title}</h3>
              <p class="inc-desc">${item.desc}</p>
            </div>`).join('')}
        </div>
      </div>
    </section>`)
  }

  // 10. Service blocks — um por serviço
  serviceBlocks.forEach((block, idx) => {
    slides.push(`
    <section class="slide" id="slide-service-${idx}">
      <div class="slide-content two-col">
        <div class="col-left">
          <div class="section-eyebrow">Serviço ${String(idx + 1).padStart(2, '0')}</div>
          <h2 class="section-title">${block.title}</h2>
        </div>
        <div class="col-right">
          <p class="body-text">${block.content}</p>
          <ul class="service-bullets">
            ${(block.bullets || []).map((b) => `<li><span class="bullet-dot">✦</span>${b}</li>`).join('')}
          </ul>
        </div>
      </div>
    </section>`)
  })

  // 11. Investimento
  const condStr = condicoes.map((c) => `<li><span class="bullet-dot">✦</span>${c}</li>`).join('')
  slides.push(`
    <section class="slide slide-invest" id="slide-invest">
      <div class="slide-content">
        <div class="section-eyebrow">Investimento</div>
        <h2 class="section-title">Proposta <span class="pink">Financeira</span></h2>
        <div class="invest-box">
          <div class="invest-label">${tipoLabel}</div>
          <div class="invest-value">R$ ${value}</div>
          ${tipoProjeto === 'mensal' ? `<div class="invest-meta">Contrato mínimo: ${contract || '—'} • Vencimento: dia ${payDay || '—'}</div>` : ''}
          <div class="invest-payment">Forma de pagamento: ${formaPagamento || 'A combinar'}</div>
        </div>
        ${condicoes.length > 0 ? `
        <div class="condicoes">
          <h3 class="cond-title">Condições</h3>
          <ul class="service-bullets">${condStr}</ul>
        </div>` : ''}
        ${observacoes ? `<p class="obs-text">${observacoes}</p>` : ''}
      </div>
    </section>`)

  // 12. Como trabalhamos (se processo)
  if (processo) {
    slides.push(`
    <section class="slide" id="slide-processo">
      <div class="slide-content">
        <div class="section-eyebrow">Metodologia</div>
        <h2 class="section-title">Como <span class="pink">trabalhamos</span></h2>
        <div class="etapas-list">
          ${ETAPAS.map((e) => `
            <div class="etapa-item">
              <div class="etapa-num">${e.num}</div>
              <div class="etapa-info">
                <h3 class="etapa-title">${e.title}</h3>
                <p class="etapa-desc">${e.desc}</p>
              </div>
            </div>`).join('')}
        </div>
      </div>
    </section>`)
  }

  // 13. Citação (se citacao)
  if (citacao) {
    slides.push(`
    <section class="slide slide-citacao" id="slide-citacao">
      <div class="slide-content center-content">
        <div class="citacao-marks">"</div>
        <blockquote class="citacao-text">Uma marca forte não é aquela que grita mais alto, mas a que é lembrada quando o silêncio bate.</blockquote>
        <cite class="citacao-author">— Astart Studio</cite>
      </div>
    </section>`)
  }

  // 14. Encerramento
  slides.push(`
    <section class="slide slide-end" id="slide-end">
      <div class="slide-content center-content">
        <div class="end-star">✦</div>
        <h2 class="end-title">Bora <span class="pink">fechar?</span></h2>
        <p class="end-sub">Estamos prontos para começar. Fale com a gente agora.</p>
        <a href="https://wa.me/5511989384452" class="cta-btn" target="_blank" rel="noopener">💬 Falar no WhatsApp</a>
        <div class="end-contacts">
          <a href="https://instagram.com/astartstudio_" target="_blank" rel="noopener">@astartstudio_</a>
          <span>•</span>
          <a href="https://www.astartstudio.com.br" target="_blank" rel="noopener">astartstudio.com.br</a>
          <span>•</span>
          <a href="mailto:contato@astartstudio.com.br">contato@astartstudio.com.br</a>
        </div>
        <div class="end-logo">Astart <span class="pink">Studio</span></div>
      </div>
    </section>`)

  const totalSlides = slides.length

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Proposta ${client} — Astart Studio</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <style>
    :root {
      --pink: #F0197A;
      --pink-light: rgba(240,25,122,0.15);
      --bg1: #0a0a0a;
      --bg2: #111111;
      --bg3: #181818;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --border: rgba(255,255,255,0.08);
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-snap-type: y mandatory; overflow-y: scroll; height: 100%; }
    body {
      font-family: 'Poppins', sans-serif;
      background: var(--bg1);
      color: var(--text);
      height: 100%;
    }
    /* Progress bar */
    #progress-bar {
      position: fixed; top: 0; left: 0; right: 0; height: 3px;
      background: rgba(255,255,255,0.08); z-index: 100;
    }
    #progress-fill {
      height: 100%; width: 0; background: var(--pink);
      transition: width 0.3s ease;
    }
    /* Nav dots */
    #nav-dots {
      position: fixed; right: 20px; top: 50%; transform: translateY(-50%);
      z-index: 100; display: flex; flex-direction: column; gap: 8px;
    }
    .nav-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: rgba(255,255,255,0.2); cursor: pointer;
      transition: all 0.3s; border: none; padding: 0;
    }
    .nav-dot.active { background: var(--pink); transform: scale(1.4); }
    /* Footer contact */
    #footer-contact {
      position: fixed; bottom: 0; left: 0; right: 0;
      background: rgba(10,10,10,0.9); backdrop-filter: blur(12px);
      border-top: 1px solid var(--border); padding: 10px 24px;
      display: flex; align-items: center; justify-content: center;
      gap: 20px; z-index: 100; font-size: 12px; color: var(--muted);
    }
    #footer-contact a { color: var(--muted); text-decoration: none; transition: color 0.2s; }
    #footer-contact a:hover { color: var(--pink); }
    /* Slides */
    .slide {
      min-height: 100vh; scroll-snap-align: start;
      display: flex; align-items: center; justify-content: center;
      padding: 80px 24px 56px;
      background: var(--bg1);
      position: relative; overflow: hidden;
    }
    .slide:nth-child(even) { background: var(--bg2); }
    .slide-dark-alt { background: var(--bg3) !important; }
    .slide-invest { background: var(--bg2) !important; }
    .slide-citacao { background: var(--bg1) !important; }
    .slide-end { background: var(--bg3) !important; }
    .slide-content {
      width: 100%; max-width: 1100px; margin: 0 auto;
      opacity: 0; transform: translateY(30px);
      transition: opacity 0.7s ease, transform 0.7s ease;
    }
    .slide-content.visible { opacity: 1; transform: translateY(0); }
    /* Two col */
    .two-col { display: grid; grid-template-columns: 1fr 1.6fr; gap: 80px; align-items: center; }
    @media (max-width: 768px) { .two-col { grid-template-columns: 1fr; gap: 40px; } }
    /* Center content */
    .center-content { text-align: center; display: flex; flex-direction: column; align-items: center; }
    /* Eyebrow */
    .section-eyebrow {
      font-size: 11px; font-weight: 600; letter-spacing: 0.2em;
      text-transform: uppercase; color: var(--pink); margin-bottom: 12px;
    }
    .section-title {
      font-size: clamp(28px, 4vw, 48px); font-weight: 700; line-height: 1.15;
      margin-bottom: 24px; color: var(--text);
    }
    .pink { color: var(--pink); }
    .body-text {
      font-size: 15px; line-height: 1.8; color: var(--muted); margin-bottom: 20px;
    }
    .body-text strong { color: var(--text); font-weight: 600; }
    /* Hero */
    .hero-content { position: relative; z-index: 1; }
    .hero-eyebrow {
      font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase;
      color: var(--pink); font-weight: 600; margin-bottom: 20px;
    }
    .hero-title {
      font-size: clamp(40px, 7vw, 90px); font-weight: 900; line-height: 1.05;
      letter-spacing: -0.02em; margin-bottom: 8px;
    }
    .hero-segment {
      font-size: clamp(16px, 2.5vw, 24px); color: var(--muted); margin-bottom: 28px;
    }
    .hero-desc {
      font-size: clamp(14px, 1.8vw, 18px); color: var(--text);
      max-width: 600px; line-height: 1.7; margin-bottom: 32px;
    }
    .hero-services { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 60px; }
    .service-tag {
      padding: 6px 14px; border-radius: 100px;
      border: 1px solid var(--pink); color: var(--pink);
      font-size: 12px; font-weight: 500;
    }
    .scroll-hint {
      display: flex; align-items: center; gap: 8px;
      color: var(--muted); font-size: 13px;
    }
    .scroll-arrow {
      width: 28px; height: 28px; border: 1px solid var(--border);
      border-radius: 50%; display: flex; align-items: center; justify-content: center;
      animation: bounce 2s infinite;
    }
    @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(4px)} }
    .hero-bg-glow {
      position: absolute; width: 600px; height: 600px;
      background: radial-gradient(circle, rgba(240,25,122,0.12) 0%, transparent 70%);
      top: -100px; right: -100px; pointer-events: none;
    }
    /* Big statement */
    .big-statement {
      display: flex; flex-direction: column; font-size: clamp(36px, 6vw, 72px);
      font-weight: 800; line-height: 1.1; margin-bottom: 24px;
    }
    .statement-line { color: rgba(255,255,255,0.85); }
    .statement-line.accent { color: var(--pink); }
    .statement-sub { font-size: clamp(16px,2vw,20px); color: var(--muted); }
    /* Stats */
    .stats-row { display: flex; gap: 32px; margin-top: 32px; }
    .stat { display: flex; flex-direction: column; gap: 4px; }
    .stat-num { font-size: 32px; font-weight: 800; color: var(--pink); }
    .stat-label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.1em; }
    /* Feedbacks */
    .feedbacks-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(280px,1fr)); gap: 20px; margin-top: 40px; }
    .feedback-card {
      background: var(--bg3); border: 1px solid var(--border);
      border-radius: 16px; padding: 28px; position: relative;
    }
    .feedback-quote { font-size: 60px; color: var(--pink); opacity: 0.4; line-height: 1; margin-bottom: -20px; font-family: Georgia,serif; }
    .feedback-text { font-size: 14px; line-height: 1.8; color: var(--muted); margin-bottom: 20px; }
    .feedback-author { display: flex; align-items: center; gap: 12px; }
    .author-avatar {
      width: 40px; height: 40px; border-radius: 50%;
      background: var(--pink-light); border: 1px solid var(--pink);
      display: flex; align-items: center; justify-content: center;
      color: var(--pink); font-weight: 700; flex-shrink: 0;
    }
    .author-name { font-weight: 600; font-size: 14px; }
    .author-role { font-size: 12px; color: var(--muted); }
    /* Diferenciais */
    .diferenciais-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(220px,1fr)); gap: 20px; margin-top: 40px; }
    .diferencial-card {
      background: var(--bg3); border: 1px solid var(--border);
      border-radius: 16px; padding: 28px;
      transition: border-color 0.2s;
    }
    .diferencial-card:hover { border-color: var(--pink); }
    .dif-icon { font-size: 24px; color: var(--pink); margin-bottom: 16px; }
    .diferencial-card h3 { font-size: 16px; font-weight: 600; margin-bottom: 10px; }
    .diferencial-card p { font-size: 13px; color: var(--muted); line-height: 1.7; }
    /* Soluções */
    .solucoes-list { margin-top: 40px; display: flex; flex-direction: column; gap: 16px; }
    .solucao-item {
      display: flex; align-items: center; gap: 16px;
      padding: 18px 24px; background: var(--bg3); border-radius: 12px;
      border: 1px solid var(--border); font-size: 15px; font-weight: 500;
      transition: border-color 0.2s;
    }
    .solucao-item:hover { border-color: var(--pink); }
    .sol-icon { color: var(--pink); font-size: 14px; flex-shrink: 0; }
    /* Cover */
    .cover-label { font-size: 13px; color: var(--muted); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 16px; }
    .cover-client { font-size: clamp(40px,7vw,80px); font-weight: 900; letter-spacing: -0.02em; margin-bottom: 8px; }
    .cover-segment { font-size: clamp(16px,2vw,22px); color: var(--muted); margin-bottom: 32px; }
    .cover-divider { width: 60px; height: 3px; background: var(--pink); margin: 0 auto 32px; }
    .cover-tags { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
    .cover-tag {
      padding: 8px 18px; border-radius: 100px;
      border: 1px solid var(--border); color: var(--muted); font-size: 13px;
    }
    /* Visão meta */
    .visao-text { font-size: 16px; line-height: 1.9; }
    .visao-meta { display: flex; gap: 32px; margin-top: 24px; border-top: 1px solid var(--border); padding-top: 24px; }
    .meta-item { display: flex; flex-direction: column; gap: 4px; }
    .meta-label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.1em; }
    .meta-value { font-size: 16px; font-weight: 600; }
    /* Included grid */
    .included-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(240px,1fr)); gap: 20px; margin-top: 40px; }
    .included-card {
      background: var(--bg3); border: 1px solid var(--border);
      border-radius: 16px; padding: 28px;
    }
    .inc-number { font-size: 36px; font-weight: 900; color: var(--pink); opacity: 0.3; margin-bottom: 8px; }
    .inc-title { font-size: 15px; font-weight: 600; margin-bottom: 10px; }
    .inc-desc { font-size: 13px; color: var(--muted); line-height: 1.7; }
    /* Service bullets */
    .service-bullets { list-style: none; display: flex; flex-direction: column; gap: 12px; margin-top: 20px; }
    .service-bullets li { display: flex; align-items: flex-start; gap: 10px; font-size: 14px; color: var(--muted); line-height: 1.6; }
    .bullet-dot { color: var(--pink); flex-shrink: 0; margin-top: 2px; }
    /* Investimento */
    .invest-box {
      background: var(--bg3); border: 1px solid var(--pink);
      border-radius: 20px; padding: 40px; margin-top: 40px; margin-bottom: 32px;
      display: inline-block; min-width: 320px;
    }
    .invest-label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.15em; color: var(--pink); margin-bottom: 8px; }
    .invest-value { font-size: clamp(36px,5vw,60px); font-weight: 900; margin-bottom: 12px; }
    .invest-meta { font-size: 13px; color: var(--muted); margin-bottom: 6px; }
    .invest-payment { font-size: 14px; color: var(--muted); }
    .condicoes { margin-bottom: 24px; }
    .cond-title { font-size: 14px; font-weight: 600; margin-bottom: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.1em; }
    .obs-text { font-size: 14px; color: var(--muted); line-height: 1.8; max-width: 600px; }
    /* Etapas */
    .etapas-list { display: flex; flex-direction: column; gap: 20px; margin-top: 40px; }
    .etapa-item {
      display: flex; gap: 24px; align-items: flex-start;
      padding: 24px; background: var(--bg3); border-radius: 14px;
      border: 1px solid var(--border);
    }
    .etapa-num { font-size: 32px; font-weight: 900; color: var(--pink); opacity: 0.4; flex-shrink: 0; line-height: 1; }
    .etapa-title { font-size: 16px; font-weight: 600; margin-bottom: 6px; }
    .etapa-desc { font-size: 14px; color: var(--muted); line-height: 1.7; }
    /* Citação */
    .citacao-marks { font-size: 120px; color: var(--pink); opacity: 0.2; line-height: 1; font-family: Georgia,serif; }
    .citacao-text {
      font-size: clamp(20px,3vw,36px); font-weight: 600; line-height: 1.4;
      max-width: 700px; font-style: normal; margin-top: -40px; margin-bottom: 24px;
    }
    .citacao-author { font-size: 14px; color: var(--pink); }
    /* End */
    .end-star { font-size: 48px; color: var(--pink); margin-bottom: 24px; }
    .end-title { font-size: clamp(36px,6vw,72px); font-weight: 900; margin-bottom: 16px; }
    .end-sub { font-size: 18px; color: var(--muted); margin-bottom: 40px; }
    .cta-btn {
      display: inline-flex; align-items: center; gap: 8px;
      background: var(--pink); color: #fff; padding: 16px 36px;
      border-radius: 100px; font-size: 16px; font-weight: 600;
      text-decoration: none; margin-bottom: 40px;
      transition: opacity 0.2s, transform 0.2s;
    }
    .cta-btn:hover { opacity: 0.9; transform: translateY(-2px); }
    .end-contacts { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; justify-content: center; margin-bottom: 48px; }
    .end-contacts a { color: var(--muted); text-decoration: none; font-size: 13px; transition: color 0.2s; }
    .end-contacts a:hover { color: var(--pink); }
    .end-contacts span { color: var(--border); }
    .end-logo { font-size: 24px; font-weight: 800; color: var(--muted); }
  </style>
</head>
<body>

<div id="progress-bar"><div id="progress-fill"></div></div>

<nav id="nav-dots">
  ${slides.map((_, i) => `<button class="nav-dot${i === 0 ? ' active' : ''}" data-index="${i}" aria-label="Slide ${i + 1}"></button>`).join('\n  ')}
</nav>

<div id="footer-contact">
  <a href="https://instagram.com/astartstudio_" target="_blank" rel="noopener">@astartstudio_</a>
  <span>|</span>
  <a href="https://www.astartstudio.com.br" target="_blank" rel="noopener">astartstudio.com.br</a>
  <span>|</span>
  <a href="mailto:contato@astartstudio.com.br">contato@astartstudio.com.br</a>
  <span>|</span>
  <a href="https://wa.me/5511989384452" target="_blank" rel="noopener">WhatsApp</a>
</div>

${slides.join('\n')}

<script>
  const slides = document.querySelectorAll('.slide')
  const dots = document.querySelectorAll('.nav-dot')
  const progressFill = document.getElementById('progress-fill')
  const total = slides.length
  let current = 0

  function goTo(idx) {
    if (idx < 0 || idx >= total) return
    slides[idx].scrollIntoView({ behavior: 'smooth' })
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => goTo(parseInt(dot.dataset.index)))
  })

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const idx = Array.from(slides).indexOf(entry.target)
        current = idx
        dots.forEach((d, i) => d.classList.toggle('active', i === idx))
        progressFill.style.width = ((idx + 1) / total * 100) + '%'
        entry.target.querySelector('.slide-content')?.classList.add('visible')
      }
    })
  }, { threshold: 0.5 })

  slides.forEach(s => observer.observe(s))

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goTo(current + 1) }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goTo(current - 1) }
  })
<\/script>
</body>
</html>`
}
