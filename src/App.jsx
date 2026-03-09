import { useState, useEffect, useRef, useCallback } from 'react'
import { buildProposalHTML } from './buildProposalHTML'

// ─── Constants ──────────────────────────────────────────────────────────────

const SERVICES = [
  { id: 'social', label: 'Gestão de Redes Sociais' },
  { id: 'traffic', label: 'Tráfego Pago (Meta Ads / Google Ads)' },
  { id: 'av', label: 'Captação Audiovisual' },
  { id: 'branding', label: 'Identidade Visual / Branding' },
  { id: 'sites', label: 'Sites / Landing Pages' },
]

const PAYMENT_CHIPS = ['PIX', 'Boleto', 'Transferência', 'Cartão', 'PIX + Boleto']

const COLUMNS = [
  { id: 'rascunho', label: 'Rascunho', color: '#7c3aed' },
  { id: 'enviada', label: 'Enviada', color: '#d97706' },
  { id: 'negociacao', label: 'Em Negociação', color: '#2563eb' },
  { id: 'fechada', label: 'Fechada ✓', color: '#16a34a' },
  { id: 'perdida', label: 'Perdida', color: '#dc2626' },
]

const EMPTY_FORM = {
  client: '',
  segment: '',
  services: [],
  scope: '',
  value: '',
  tipoProjeto: 'mensal',
  formaPagamento: '',
  prazo: '',
  contract: '',
  payDay: '',
  obs: '',
  direcionamentos: {
    intro_agencia: true,
    feedbacks: true,
    processo: true,
    citacao: true,
  },
}

// ─── API helpers ─────────────────────────────────────────────────────────────

async function apiFetch(path, opts = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Erro na requisição')
  }
  return res.json()
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const G = {
  bg: '#0f0f14',
  bg2: '#16161e',
  bg3: '#1c1c28',
  pink: '#F0197A',
  pinkLight: 'rgba(240,25,122,0.12)',
  text: '#e2e8f0',
  muted: '#94a3b8',
  border: 'rgba(255,255,255,0.08)',
  borderHover: 'rgba(255,255,255,0.15)',
}

// Inline style helpers
const card = {
  background: G.bg2,
  border: `1px solid ${G.border}`,
  borderRadius: 14,
  padding: '16px',
  cursor: 'pointer',
  transition: 'border-color 0.2s, transform 0.15s',
}

// ─── Small UI components ──────────────────────────────────────────────────────

function Tag({ children, color = G.pink }) {
  return (
    <span style={{
      display: 'inline-block', padding: '2px 8px', borderRadius: 100,
      border: `1px solid ${color}`, color, fontSize: 11, fontWeight: 500,
      whiteSpace: 'nowrap',
    }}>
      {children}
    </span>
  )
}

function Spinner() {
  return (
    <span style={{
      display: 'inline-block', width: 16, height: 16,
      border: '2px solid rgba(255,255,255,0.2)',
      borderTopColor: G.pink, borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
    }} />
  )
}

function Input({ label, required, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label style={{ fontSize: 12, fontWeight: 500, color: G.muted, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          {label}{required && <span style={{ color: G.pink }}> *</span>}
        </label>
      )}
      {props.as === 'textarea' ? (
        <textarea
          {...props}
          as={undefined}
          style={{
            background: G.bg3, border: `1px solid ${G.border}`,
            borderRadius: 10, padding: '10px 14px', color: G.text,
            fontSize: 14, fontFamily: 'Inter,sans-serif', resize: 'vertical',
            minHeight: 90, outline: 'none', transition: 'border-color 0.2s',
            ...props.style,
          }}
          onFocus={e => (e.target.style.borderColor = G.pink)}
          onBlur={e => (e.target.style.borderColor = G.border)}
        />
      ) : (
        <input
          {...props}
          style={{
            background: G.bg3, border: `1px solid ${G.border}`,
            borderRadius: 10, padding: '10px 14px', color: G.text,
            fontSize: 14, fontFamily: 'Inter,sans-serif', outline: 'none',
            transition: 'border-color 0.2s', width: '100%',
            ...props.style,
          }}
          onFocus={e => (e.target.style.borderColor = G.pink)}
          onBlur={e => (e.target.style.borderColor = G.border)}
        />
      )}
    </div>
  )
}

function Btn({ children, variant = 'primary', size = 'md', disabled, loading, onClick, style = {}, ...props }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderRadius: 10, fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
    border: 'none', fontFamily: 'Inter,sans-serif', transition: 'opacity 0.2s, transform 0.15s',
    opacity: disabled ? 0.5 : 1,
    fontSize: size === 'sm' ? 13 : size === 'lg' ? 16 : 14,
    padding: size === 'sm' ? '6px 14px' : size === 'lg' ? '14px 28px' : '9px 18px',
  }
  const variants = {
    primary: { background: G.pink, color: '#fff' },
    ghost: { background: 'transparent', color: G.muted, border: `1px solid ${G.border}` },
    danger: { background: 'rgba(220,38,38,0.15)', color: '#f87171', border: '1px solid rgba(220,38,38,0.3)' },
  }
  return (
    <button
      {...props}
      disabled={disabled || loading}
      onClick={onClick}
      style={{ ...base, ...variants[variant], ...style }}
      onMouseEnter={e => { if (!disabled && !loading) e.currentTarget.style.opacity = '0.85' }}
      onMouseLeave={e => { e.currentTarget.style.opacity = disabled ? '0.5' : '1' }}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  )
}

function Modal({ open, onClose, title, width = 640, children }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null
  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(6px)', zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20,
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: G.bg2, border: `1px solid ${G.border}`, borderRadius: 20,
        width: '100%', maxWidth: width, maxHeight: '90vh',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px', borderBottom: `1px solid ${G.border}`,
          flexShrink: 0,
        }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{title}</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', color: G.muted,
              fontSize: 22, cursor: 'pointer', padding: 4,
              borderRadius: 6, lineHeight: 1,
            }}
          >×</button>
        </div>
        <div style={{ overflowY: 'auto', padding: '24px', flex: 1 }}>
          {children}
        </div>
      </div>
    </div>
  )
}

// ─── ProposalCard ─────────────────────────────────────────────────────────────

function ProposalCard({ proposal, onInfo, onHtml, draggable, onDragStart }) {
  const [hovered, setHovered] = useState(false)
  const svcLabels = (proposal.services || [])
    .map(id => SERVICES.find(s => s.id === id)?.label || id)

  const shortSvcs = svcLabels.length > 2
    ? svcLabels.slice(0, 2).join(', ') + ` +${svcLabels.length - 2}`
    : svcLabels.join(', ')

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...card,
        borderColor: hovered ? G.borderHover : G.border,
        transform: hovered ? 'translateY(-2px)' : 'none',
      }}
    >
      <div style={{ marginBottom: 10 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>{proposal.client}</div>
        <div style={{ fontSize: 12, color: G.muted }}>{proposal.segment}</div>
      </div>

      {shortSvcs && (
        <div style={{ fontSize: 12, color: G.muted, marginBottom: 10, lineHeight: 1.5 }}>
          {shortSvcs}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: G.pink }}>
          {proposal.value ? `R$ ${proposal.value}` : '—'}
        </div>
        <Tag color={proposal.tipoProjeto === 'mensal' ? '#60a5fa' : '#a78bfa'}>
          {proposal.tipoProjeto === 'mensal' ? 'Mensal' : 'Único'}
        </Tag>
      </div>

      <div style={{ fontSize: 11, color: G.muted, marginBottom: 12 }}>
        {new Date(proposal.createdAt).toLocaleDateString('pt-BR')}
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <Btn variant="ghost" size="sm" onClick={() => onInfo(proposal)} style={{ flex: 1 }}>
          Info
        </Btn>
        {proposal.netlifyUrl ? (
          <Btn
            variant="ghost" size="sm"
            onClick={() => window.open(proposal.netlifyUrl, '_blank')}
            style={{ flex: 1, color: '#34d399', borderColor: 'rgba(52,211,153,0.3)' }}
          >
            ↗ URL
          </Btn>
        ) : proposal.html ? (
          <Btn variant="ghost" size="sm" onClick={() => onHtml(proposal)} style={{ flex: 1 }}>
            HTML
          </Btn>
        ) : null}
      </div>
    </div>
  )
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [proposals, setProposals] = useState([])
  const [loading, setLoading] = useState(true)
  const [blobsError, setBlobsError] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [editingProposal, setEditingProposal] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState(null)
  const [customPayment, setCustomPayment] = useState('')

  const [infoModal, setInfoModal] = useState(null)
  const [htmlModal, setHtmlModal] = useState(null)

  const [dragging, setDragging] = useState(null)
  const [dragOver, setDragOver] = useState(null)

  // ── Load proposals ──────────────────────────────────────────────────────────
  const loadProposals = useCallback(async () => {
    try {
      setBlobsError(null)
      const data = await apiFetch('/api/proposals')
      setProposals(data)
    } catch (err) {
      setBlobsError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadProposals() }, [loadProposals])

  // ── Form helpers ────────────────────────────────────────────────────────────
  function openNew() {
    setEditingProposal(null)
    setForm(EMPTY_FORM)
    setCustomPayment('')
    setGenError(null)
    setFormOpen(true)
  }

  function openEdit(proposal) {
    setEditingProposal(proposal)
    setForm({
      client: proposal.client || '',
      segment: proposal.segment || '',
      services: proposal.services || [],
      scope: proposal.scope || '',
      value: proposal.value || '',
      tipoProjeto: proposal.tipoProjeto || 'mensal',
      formaPagamento: proposal.formaPagamento || '',
      prazo: proposal.prazo || '',
      contract: proposal.contract || '',
      payDay: proposal.payDay || '',
      obs: proposal.obs || '',
      direcionamentos: proposal.direcionamentos || EMPTY_FORM.direcionamentos,
    })
    setCustomPayment(
      PAYMENT_CHIPS.includes(proposal.formaPagamento) ? '' : (proposal.formaPagamento || '')
    )
    setGenError(null)
    setFormOpen(true)
  }

  function setField(key, value) {
    setForm(f => ({ ...f, [key]: value }))
  }

  function toggleService(id) {
    setForm(f => ({
      ...f,
      services: f.services.includes(id)
        ? f.services.filter(s => s !== id)
        : [...f.services, id],
    }))
  }

  function toggleDirecionamento(key) {
    setForm(f => ({
      ...f,
      direcionamentos: { ...f.direcionamentos, [key]: !f.direcionamentos[key] },
    }))
  }

  // ── Generate + Save ─────────────────────────────────────────────────────────
  async function handleGenerate() {
    if (!form.client.trim()) { alert('Informe o nome do cliente.'); return }
    if (!form.segment.trim()) { alert('Informe o segmento.'); return }

    setGenerating(true)
    setGenError(null)

    try {
      const aiData = await apiFetch('/api/generate-proposal', {
        method: 'POST',
        body: JSON.stringify(form),
      })

      const html = buildProposalHTML(form, aiData)
      const proposalData = { ...form, html }

      let saved
      if (editingProposal) {
        saved = await apiFetch(`/api/proposals/${editingProposal.id}`, {
          method: 'PUT',
          body: JSON.stringify(proposalData),
        })
        setProposals(ps => ps.map(p => p.id === saved.id ? saved : p))
      } else {
        saved = await apiFetch('/api/proposals', {
          method: 'POST',
          body: JSON.stringify(proposalData),
        })
        setProposals(ps => [saved, ...ps])
      }

      setFormOpen(false)
      setHtmlModal(saved)
    } catch (err) {
      setGenError(err.message)
    } finally {
      setGenerating(false)
    }
  }

  // ── Save without generating ─────────────────────────────────────────────────
  async function handleSaveDraft() {
    if (!form.client.trim()) { alert('Informe o nome do cliente.'); return }

    try {
      let saved
      if (editingProposal) {
        saved = await apiFetch(`/api/proposals/${editingProposal.id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        })
        setProposals(ps => ps.map(p => p.id === saved.id ? saved : p))
      } else {
        saved = await apiFetch('/api/proposals', {
          method: 'POST',
          body: JSON.stringify({ ...form, status: 'rascunho' }),
        })
        setProposals(ps => [saved, ...ps])
      }
      setFormOpen(false)
    } catch (err) {
      alert('Erro ao salvar: ' + err.message)
    }
  }

  // ── Update status ────────────────────────────────────────────────────────────
  async function updateStatus(proposal, status) {
    try {
      const updated = await apiFetch(`/api/proposals/${proposal.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      })
      setProposals(ps => ps.map(p => p.id === updated.id ? updated : p))
      if (infoModal?.id === updated.id) setInfoModal(updated)
    } catch (err) {
      alert('Erro ao atualizar: ' + err.message)
    }
  }

  // ── Update URL ───────────────────────────────────────────────────────────────
  async function updateUrl(proposal, netlifyUrl) {
    try {
      const updated = await apiFetch(`/api/proposals/${proposal.id}`, {
        method: 'PUT',
        body: JSON.stringify({ netlifyUrl }),
      })
      setProposals(ps => ps.map(p => p.id === updated.id ? updated : p))
      if (infoModal?.id === updated.id) setInfoModal(updated)
    } catch (err) {
      alert('Erro ao salvar URL: ' + err.message)
    }
  }

  // ── Delete ───────────────────────────────────────────────────────────────────
  async function handleDelete(proposal) {
    if (!confirm(`Excluir proposta de "${proposal.client}"?`)) return
    try {
      await apiFetch(`/api/proposals/${proposal.id}`, { method: 'DELETE' })
      setProposals(ps => ps.filter(p => p.id !== proposal.id))
      setInfoModal(null)
    } catch (err) {
      alert('Erro ao excluir: ' + err.message)
    }
  }

  // ── Drag & Drop ──────────────────────────────────────────────────────────────
  function onDragStart(proposal) {
    setDragging(proposal)
  }

  async function onDrop(colId) {
    if (!dragging || dragging.status === colId) {
      setDragging(null)
      setDragOver(null)
      return
    }
    try {
      const updated = await apiFetch(`/api/proposals/${dragging.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: colId }),
      })
      setProposals(ps => ps.map(p => p.id === updated.id ? updated : p))
    } catch (err) {
      alert('Erro ao mover: ' + err.message)
    }
    setDragging(null)
    setDragOver(null)
  }

  // ── Download HTML ────────────────────────────────────────────────────────────
  function downloadHtml(proposal) {
    const blob = new Blob([proposal.html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `proposta-${proposal.client.toLowerCase().replace(/\s+/g, '-')}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  // ── Render ────────────────────────────────────────────────────────────────────
  const byStatus = (status) => proposals.filter(p => p.status === status)

  return (
    <div style={{
      minHeight: '100vh', background: G.bg, color: G.text,
      fontFamily: 'Inter, sans-serif', fontSize: 14,
    }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        input, textarea, select {
          color-scheme: dark;
        }
        select option { background: #1c1c28; }
      `}</style>

      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 28px', height: 64,
        background: G.bg2, borderBottom: `1px solid ${G.border}`,
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Astart <span style={{ color: G.pink }}>Studio</span>
          </div>
          <div style={{
            fontSize: 12, color: G.muted,
            background: G.bg3, padding: '3px 10px', borderRadius: 100,
            border: `1px solid ${G.border}`,
          }}>
            {loading ? 'carregando…' : `${proposals.length} proposta${proposals.length !== 1 ? 's' : ''}`}
          </div>
        </div>
        <Btn onClick={openNew} size="sm">✦ Nova Proposta</Btn>
      </header>

      {/* Blobs error banner */}
      {blobsError && (
        <div style={{
          background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)',
          color: '#fca5a5', padding: '10px 28px', fontSize: 13,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span>⚠ Erro ao carregar propostas: {blobsError}</span>
          <button
            onClick={loadProposals}
            style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Kanban */}
      <main style={{
        display: 'flex', gap: 16, padding: '24px 20px',
        overflowX: 'auto', minHeight: 'calc(100vh - 64px)',
        alignItems: 'flex-start',
      }}>
        {COLUMNS.map(col => {
          const cards = byStatus(col.id)
          const isOver = dragOver === col.id
          return (
            <div
              key={col.id}
              style={{
                minWidth: 272, maxWidth: 272, flexShrink: 0,
                display: 'flex', flexDirection: 'column', gap: 12,
              }}
              onDragOver={e => { e.preventDefault(); setDragOver(col.id) }}
              onDragLeave={() => setDragOver(null)}
              onDrop={() => onDrop(col.id)}
            >
              {/* Column header */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 14px',
                background: G.bg2, borderRadius: 12,
                border: `1px solid ${isOver ? col.color : G.border}`,
                transition: 'border-color 0.2s',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: col.color }} />
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{col.label}</span>
                </div>
                <span style={{
                  fontSize: 12, color: G.muted,
                  background: G.bg3, padding: '1px 8px', borderRadius: 100,
                }}>
                  {cards.length}
                </span>
              </div>

              {/* Drop zone when dragging */}
              {isOver && dragging && dragging.status !== col.id && (
                <div style={{
                  border: `2px dashed ${col.color}`, borderRadius: 14,
                  padding: 20, textAlign: 'center', color: col.color,
                  fontSize: 13, background: `${col.color}10`,
                }}>
                  Soltar aqui
                </div>
              )}

              {/* Cards */}
              {cards.map(p => (
                <ProposalCard
                  key={p.id}
                  proposal={p}
                  draggable
                  onDragStart={() => onDragStart(p)}
                  onInfo={setInfoModal}
                  onHtml={setHtmlModal}
                />
              ))}

              {cards.length === 0 && !isOver && (
                <div style={{
                  border: `1px dashed ${G.border}`, borderRadius: 14,
                  padding: '24px 16px', textAlign: 'center',
                  color: G.muted, fontSize: 12,
                }}>
                  Nenhuma proposta
                </div>
              )}
            </div>
          )
        })}
      </main>

      {/* ── Form Modal ────────────────────────────────────────────────────────── */}
      <Modal
        open={formOpen}
        onClose={() => { if (!generating) setFormOpen(false) }}
        title={editingProposal ? 'Editar Proposta' : 'Nova Proposta'}
        width={720}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Row 1 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Input
              label="Nome do Cliente"
              required
              placeholder="Ex: Padaria Bella Vista"
              value={form.client}
              onChange={e => setField('client', e.target.value)}
            />
            <Input
              label="Segmento / Negócio"
              required
              placeholder="Ex: Alimentação"
              value={form.segment}
              onChange={e => setField('segment', e.target.value)}
            />
          </div>

          {/* Row 2 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Input
              label="Valor (R$)"
              placeholder="Ex: 5.500,00"
              value={form.value}
              onChange={e => setField('value', e.target.value)}
            />
            <Input
              label="Prazo de início / entrega"
              placeholder="Ex: 15 dias após aprovação"
              value={form.prazo}
              onChange={e => setField('prazo', e.target.value)}
            />
          </div>

          {/* Tipo de Projeto */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 500, color: G.muted, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 8 }}>
              Tipo de Projeto
            </div>
            <div style={{ display: 'flex', background: G.bg3, borderRadius: 10, padding: 4, gap: 4, width: 'fit-content' }}>
              {['mensal', 'unico'].map(t => (
                <button
                  key={t}
                  onClick={() => setField('tipoProjeto', t)}
                  style={{
                    padding: '7px 20px', borderRadius: 7, border: 'none',
                    background: form.tipoProjeto === t ? G.pink : 'transparent',
                    color: form.tipoProjeto === t ? '#fff' : G.muted,
                    fontWeight: 600, fontSize: 13, cursor: 'pointer',
                    transition: 'all 0.2s', fontFamily: 'Inter,sans-serif',
                  }}
                >
                  {t === 'mensal' ? 'Fee Mensal' : 'Projeto Único'}
                </button>
              ))}
            </div>
          </div>

          {/* Mensal fields */}
          {form.tipoProjeto === 'mensal' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Input
                label="Contrato mínimo"
                placeholder="Ex: 3 meses"
                value={form.contract}
                onChange={e => setField('contract', e.target.value)}
              />
              <Input
                label="Dia de pagamento"
                placeholder="Ex: 10"
                value={form.payDay}
                onChange={e => setField('payDay', e.target.value)}
              />
            </div>
          )}

          {/* Forma de pagamento */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 500, color: G.muted, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 8 }}>
              Forma de Pagamento
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              {PAYMENT_CHIPS.map(chip => {
                const active = form.formaPagamento === chip
                return (
                  <button
                    key={chip}
                    onClick={() => { setField('formaPagamento', active ? '' : chip); setCustomPayment('') }}
                    style={{
                      padding: '6px 14px', borderRadius: 100, cursor: 'pointer',
                      border: `1px solid ${active ? G.pink : G.border}`,
                      background: active ? G.pinkLight : 'transparent',
                      color: active ? G.pink : G.muted,
                      fontSize: 13, fontWeight: 500, fontFamily: 'Inter,sans-serif',
                      transition: 'all 0.2s',
                    }}
                  >
                    {chip}
                  </button>
                )
              })}
            </div>
            <Input
              placeholder="Outro (ex: Parcelado 3x)"
              value={customPayment}
              onChange={e => { setCustomPayment(e.target.value); setField('formaPagamento', e.target.value) }}
            />
          </div>

          {/* Serviços */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 500, color: G.muted, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 8 }}>
              Serviços
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {SERVICES.map(svc => {
                const checked = form.services.includes(svc.id)
                return (
                  <label
                    key={svc.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '10px 14px', borderRadius: 10, cursor: 'pointer',
                      border: `1px solid ${checked ? G.pink : G.border}`,
                      background: checked ? G.pinkLight : G.bg3,
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{
                      width: 18, height: 18, borderRadius: 5,
                      border: `2px solid ${checked ? G.pink : G.muted}`,
                      background: checked ? G.pink : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, transition: 'all 0.2s',
                    }}>
                      {checked && <span style={{ color: '#fff', fontSize: 12, fontWeight: 700 }}>✓</span>}
                    </div>
                    <input type="checkbox" checked={checked} onChange={() => toggleService(svc.id)} style={{ display: 'none' }} />
                    <span style={{ fontSize: 14, color: checked ? G.text : G.muted }}>{svc.label}</span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* Escopo */}
          <Input
            label="Escopo / Detalhes"
            as="textarea"
            placeholder="Descreva o escopo do projeto, objetivos, referências, etc."
            value={form.scope}
            onChange={e => setField('scope', e.target.value)}
            style={{ minHeight: 100 }}
          />

          {/* Obs */}
          <Input
            label="Observações"
            as="textarea"
            placeholder="Qualquer observação adicional para a proposta"
            value={form.obs}
            onChange={e => setField('obs', e.target.value)}
            style={{ minHeight: 70 }}
          />

          {/* Direcionamentos */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 500, color: G.muted, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 10 }}>
              Direcionamentos da proposta
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { key: 'intro_agencia', label: 'Apresentação da agência' },
                { key: 'feedbacks', label: 'Depoimentos de clientes' },
                { key: 'processo', label: 'Como trabalhamos' },
                { key: 'citacao', label: 'Citação inspiracional' },
              ].map(({ key, label }) => {
                const checked = form.direcionamentos[key]
                return (
                  <label
                    key={key}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '8px 12px', borderRadius: 8, cursor: 'pointer',
                      border: `1px solid ${checked ? G.pink : G.border}`,
                      background: checked ? G.pinkLight : G.bg3,
                      fontSize: 13, transition: 'all 0.2s',
                    }}
                  >
                    <div style={{
                      width: 16, height: 16, borderRadius: 4,
                      border: `2px solid ${checked ? G.pink : G.muted}`,
                      background: checked ? G.pink : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, transition: 'all 0.2s',
                    }}>
                      {checked && <span style={{ color: '#fff', fontSize: 10, fontWeight: 700 }}>✓</span>}
                    </div>
                    <input type="checkbox" checked={checked} onChange={() => toggleDirecionamento(key)} style={{ display: 'none' }} />
                    <span style={{ color: checked ? G.text : G.muted }}>{label}</span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* Error */}
          {genError && (
            <div style={{
              background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)',
              borderRadius: 10, padding: '12px 16px', color: '#fca5a5', fontSize: 13,
            }}>
              ⚠ {genError}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10, paddingTop: 8, borderTop: `1px solid ${G.border}` }}>
            <Btn
              onClick={handleGenerate}
              loading={generating}
              disabled={generating}
              size="lg"
              style={{ flex: 1 }}
            >
              {generating ? '⏳ Gerando proposta…' : '✦ Gerar Proposta HTML'}
            </Btn>
            <Btn
              variant="ghost"
              onClick={handleSaveDraft}
              disabled={generating}
            >
              Salvar rascunho
            </Btn>
          </div>
        </div>
      </Modal>

      {/* ── Info Modal ────────────────────────────────────────────────────────── */}
      {infoModal && (
        <InfoModal
          proposal={infoModal}
          onClose={() => setInfoModal(null)}
          onEdit={() => { setInfoModal(null); openEdit(infoModal) }}
          onDelete={() => handleDelete(infoModal)}
          onStatusChange={(s) => updateStatus(infoModal, s)}
          onSaveUrl={(url) => updateUrl(infoModal, url)}
          onHtml={() => { setInfoModal(null); setHtmlModal(infoModal) }}
        />
      )}

      {/* ── HTML Modal ────────────────────────────────────────────────────────── */}
      {htmlModal && (
        <HtmlModal
          proposal={htmlModal}
          onClose={() => setHtmlModal(null)}
          onDownload={() => downloadHtml(htmlModal)}
          onUpdateUrl={(url) => {
            updateUrl(htmlModal, url)
            setHtmlModal(prev => ({ ...prev, netlifyUrl: url }))
          }}
        />
      )}
    </div>
  )
}

// ─── Info Modal Component ─────────────────────────────────────────────────────

function InfoModal({ proposal, onClose, onEdit, onDelete, onStatusChange, onSaveUrl, onHtml }) {
  const [urlInput, setUrlInput] = useState(proposal.netlifyUrl || '')
  const [copied, setCopied] = useState(false)
  const svcLabels = (proposal.services || []).map(id => SERVICES.find(s => s.id === id)?.label || id)

  function copyHtml() {
    navigator.clipboard.writeText(proposal.html || '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function saveUrl() {
    if (!urlInput.trim()) return
    await onSaveUrl(urlInput.trim())
  }

  return (
    <Modal open title={proposal.client} onClose={onClose} width={580}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Meta */}
        <div style={{ background: G.bg3, borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <MetaRow label="Segmento" value={proposal.segment} />
          <MetaRow label="Valor" value={proposal.value ? `R$ ${proposal.value}` : '—'} accent />
          <MetaRow label="Tipo" value={proposal.tipoProjeto === 'mensal' ? 'Fee Mensal' : 'Projeto Único'} />
          {proposal.tipoProjeto === 'mensal' && proposal.contract && (
            <MetaRow label="Contrato" value={proposal.contract} />
          )}
          <MetaRow label="Prazo" value={proposal.prazo || '—'} />
          <MetaRow label="Pagamento" value={proposal.formaPagamento || '—'} />
          <MetaRow label="Criada em" value={new Date(proposal.createdAt).toLocaleDateString('pt-BR')} />
        </div>

        {/* Services tags */}
        {svcLabels.length > 0 && (
          <div>
            <div style={{ fontSize: 11, color: G.muted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Serviços</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {svcLabels.map(s => <Tag key={s}>{s}</Tag>)}
            </div>
          </div>
        )}

        {/* Status */}
        <div>
          <div style={{ fontSize: 11, color: G.muted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Status</div>
          <select
            value={proposal.status}
            onChange={e => onStatusChange(e.target.value)}
            style={{
              background: G.bg3, border: `1px solid ${G.border}`, borderRadius: 10,
              color: G.text, padding: '9px 14px', fontSize: 14, cursor: 'pointer',
              fontFamily: 'Inter,sans-serif', outline: 'none', width: '100%',
            }}
          >
            {COLUMNS.map(c => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>

        {/* URL */}
        <div>
          <div style={{ fontSize: 11, color: G.muted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
            URL pública (Netlify Drop)
          </div>
          {proposal.netlifyUrl ? (
            <a
              href={proposal.netlifyUrl}
              target="_blank"
              rel="noopener"
              style={{ color: G.pink, fontSize: 13, wordBreak: 'break-all' }}
            >
              {proposal.netlifyUrl}
            </a>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                placeholder="https://seu-deploy.netlify.app"
                style={{
                  flex: 1, background: G.bg3, border: `1px solid ${G.border}`,
                  borderRadius: 10, padding: '9px 14px', color: G.text,
                  fontSize: 13, fontFamily: 'Inter,sans-serif', outline: 'none',
                }}
                onFocus={e => (e.target.style.borderColor = G.pink)}
                onBlur={e => (e.target.style.borderColor = G.border)}
              />
              <Btn variant="ghost" size="sm" onClick={saveUrl}>Salvar</Btn>
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8, paddingTop: 4, borderTop: `1px solid ${G.border}` }}>
          <Btn variant="ghost" onClick={onEdit} style={{ flex: 1 }}>Editar</Btn>
          {proposal.html && (
            <Btn variant="ghost" onClick={onHtml} style={{ flex: 1 }}>Ver HTML</Btn>
          )}
          {proposal.html && (
            <Btn variant="ghost" onClick={copyHtml} style={{ flex: 1, color: copied ? '#34d399' : undefined }}>
              {copied ? '✓ Copiado!' : '📋 Copiar HTML'}
            </Btn>
          )}
          <Btn variant="danger" onClick={onDelete}>Excluir</Btn>
        </div>
      </div>
    </Modal>
  )
}

function MetaRow({ label, value, accent }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
      <span style={{ color: G.muted }}>{label}</span>
      <span style={{ fontWeight: 600, color: accent ? G.pink : G.text }}>{value}</span>
    </div>
  )
}

// ─── HTML Modal Component ─────────────────────────────────────────────────────

function HtmlModal({ proposal, onClose, onDownload, onUpdateUrl }) {
  const [copied, setCopied] = useState(false)
  const [urlInput, setUrlInput] = useState(proposal.netlifyUrl || '')
  const [urlSaved, setUrlSaved] = useState(false)

  function copyHtml() {
    navigator.clipboard.writeText(proposal.html || '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function saveUrl() {
    if (!urlInput.trim()) return
    await onUpdateUrl(urlInput.trim())
    setUrlSaved(true)
    setTimeout(() => setUrlSaved(false), 2000)
  }

  return (
    <Modal open title={`HTML — ${proposal.client}`} onClose={onClose} width={700}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Success banner */}
        <div style={{
          background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)',
          borderRadius: 12, padding: '16px 18px',
        }}>
          <div style={{ color: '#34d399', fontWeight: 600, marginBottom: 6 }}>✓ Proposta gerada com sucesso!</div>
          <div style={{ color: G.muted, fontSize: 13, lineHeight: 1.7 }}>
            <strong style={{ color: G.text }}>Como publicar:</strong><br />
            1. Clique em <strong style={{ color: G.text }}>Baixar HTML</strong><br />
            2. Acesse <a href="https://app.netlify.com/drop" target="_blank" rel="noopener" style={{ color: G.pink }}>app.netlify.com/drop</a><br />
            3. Arraste o arquivo .html para a página<br />
            4. Copie a URL gerada e cole abaixo
          </div>
        </div>

        {/* URL input */}
        <div>
          <div style={{ fontSize: 11, color: G.muted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
            URL após publicar no Netlify Drop
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={urlInput}
              onChange={e => setUrlInput(e.target.value)}
              placeholder="https://seu-deploy.netlify.app"
              style={{
                flex: 1, background: G.bg3, border: `1px solid ${G.border}`,
                borderRadius: 10, padding: '9px 14px', color: G.text,
                fontSize: 13, fontFamily: 'Inter,sans-serif', outline: 'none',
              }}
              onFocus={e => (e.target.style.borderColor = G.pink)}
              onBlur={e => (e.target.style.borderColor = G.border)}
            />
            <Btn
              variant="ghost" size="sm" onClick={saveUrl}
              style={{ color: urlSaved ? '#34d399' : undefined }}
            >
              {urlSaved ? '✓ Salvo!' : 'Salvar URL'}
            </Btn>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <Btn onClick={onDownload} size="lg" style={{ flex: 1 }}>
            ↓ Baixar HTML
          </Btn>
          <Btn variant="ghost" onClick={copyHtml} size="lg" style={{ flex: 1, color: copied ? '#34d399' : undefined }}>
            {copied ? '✓ Copiado!' : '📋 Copiar código'}
          </Btn>
        </div>

        {/* Code preview */}
        <div>
          <div style={{ fontSize: 11, color: G.muted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
            Código HTML
          </div>
          <textarea
            readOnly
            value={proposal.html || ''}
            style={{
              width: '100%', minHeight: 160, background: G.bg3,
              border: `1px solid ${G.border}`, borderRadius: 10,
              padding: '12px 14px', color: G.muted, fontSize: 11,
              fontFamily: 'monospace', resize: 'vertical',
              outline: 'none',
            }}
          />
        </div>
      </div>
    </Modal>
  )
}
