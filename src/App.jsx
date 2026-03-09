import { useState, useEffect, useRef } from 'react'
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { buildProposalHTML } from './buildProposalHTML'

// ─── Constantes ────────────────────────────────────────────────────────────────

const SERVICES = [
  { id: 'social', label: 'Gestão de Redes Sociais' },
  { id: 'traffic', label: 'Tráfego Pago (Meta Ads / Google Ads)' },
  { id: 'av', label: 'Captação Audiovisual' },
  { id: 'branding', label: 'Identidade Visual / Branding' },
  { id: 'sites', label: 'Sites / Landing Pages' },
]

const STATUSES = [
  { id: 'rascunho', label: 'Rascunho', color: '#7c3aed' },
  { id: 'enviada', label: 'Enviada', color: '#d97706' },
  { id: 'negociacao', label: 'Em Negociação', color: '#2563eb' },
  { id: 'fechada', label: 'Fechada ✓', color: '#16a34a' },
  { id: 'perdida', label: 'Perdida', color: '#dc2626' },
]

const PAYMENT_OPTIONS = ['PIX', 'Boleto', 'Transferência', 'Cartão', 'PIX + Boleto']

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

// ─── Estilos inline globais ─────────────────────────────────────────────────────

const globalStyles = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Inter', -apple-system, sans-serif;
    background: #0f0f14;
    color: #e2e8f0;
    min-height: 100vh;
  }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #0f0f14; }
  ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
  * { scrollbar-width: thin; scrollbar-color: #333 #0f0f14; }
  input, textarea, select {
    font-family: inherit;
    outline: none;
  }
  button { font-family: inherit; cursor: pointer; }
`

// ─── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function servicesShort(ids) {
  return ids.map(id => SERVICES.find(s => s.id === id)?.label || id).join(', ')
}

function downloadHTML(html, filename) {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// ─── API helpers ───────────────────────────────────────────────────────────────

async function apiFetch(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Erro na requisição')
  }
  return res.json()
}

// ─── ProposalCard ──────────────────────────────────────────────────────────────

function ProposalCard({ proposal, onPreview, onEdit }) {
  const status = STATUSES.find(s => s.id === proposal.status)

  return (
    <div style={{
      background: '#1a1a24',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 12,
      padding: 16,
      marginBottom: 10,
      cursor: 'default',
      transition: 'border-color 0.2s',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(240,25,122,0.3)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{proposal.client}</div>
        <div style={{ fontSize: 11, color: status?.color, background: `${status?.color}20`, borderRadius: 100, padding: '2px 8px', fontWeight: 500 }}>
          {status?.label}
        </div>
      </div>

      <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 6 }}>{proposal.segment}</div>

      {proposal.services?.length > 0 && (
        <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8, lineHeight: 1.5 }}>
          {servicesShort(proposal.services)}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
        <div>
          {proposal.value && (
            <span style={{ fontWeight: 700, fontSize: 14, color: '#F0197A' }}>
              R$ {proposal.value}
            </span>
          )}
          {proposal.tipoProjeto && (
            <span style={{ fontSize: 11, color: '#64748b', marginLeft: 6 }}>
              {proposal.tipoProjeto === 'mensal' ? '/mês' : 'único'}
            </span>
          )}
        </div>
        <div style={{ fontSize: 11, color: '#475569' }}>{formatDate(proposal.createdAt)}</div>
      </div>

      <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
        <button
          onClick={() => onPreview(proposal)}
          style={{
            flex: 1, padding: '6px 0', borderRadius: 7, border: '1px solid rgba(255,255,255,0.1)',
            background: 'transparent', color: '#94a3b8', fontSize: 12, fontWeight: 500,
          }}
        >
          Info
        </button>
        {proposal.netlifyUrl ? (
          <a
            href={proposal.netlifyUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              flex: 1, padding: '6px 0', borderRadius: 7, border: '1px solid rgba(240,25,122,0.4)',
              background: 'rgba(240,25,122,0.1)', color: '#F0197A', fontSize: 12, fontWeight: 600,
              textDecoration: 'none', textAlign: 'center',
            }}
          >
            ↗ URL
          </a>
        ) : proposal.html ? (
          <button
            onClick={() => downloadHTML(proposal.html, `proposta-${proposal.client.replace(/\s+/g, '-').toLowerCase()}.html`)}
            style={{
              flex: 1, padding: '6px 0', borderRadius: 7, border: '1px solid rgba(240,25,122,0.4)',
              background: 'rgba(240,25,122,0.1)', color: '#F0197A', fontSize: 12, fontWeight: 600,
            }}
          >
            HTML
          </button>
        ) : (
          <button
            onClick={() => onEdit(proposal)}
            style={{
              flex: 1, padding: '6px 0', borderRadius: 7, border: '1px solid rgba(255,255,255,0.1)',
              background: 'transparent', color: '#64748b', fontSize: 12,
            }}
          >
            Editar
          </button>
        )}
      </div>
    </div>
  )
}

// ─── KanbanColumn ──────────────────────────────────────────────────────────────

function KanbanColumn({ status, proposals, onPreview, onEdit }) {
  const count = proposals.length

  return (
    <div style={{
      minWidth: 260,
      maxWidth: 300,
      flex: '0 0 260px',
      background: '#13131c',
      borderRadius: 14,
      padding: 16,
      border: '1px solid rgba(255,255,255,0.05)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 10, height: 10, borderRadius: 50%, background: status.color }} />
          <span style={{ fontWeight: 600, fontSize: 14 }}>{status.label}</span>
        </div>
        <span style={{ fontSize: 12, color: '#475569', background: '#1e1e2c', borderRadius: 100, padding: '2px 8px' }}>
          {count}
        </span>
      </div>
      <div style={{ minHeight: 40 }}>
        {proposals.map(p => (
          <ProposalCard key={p.id} proposal={p} onPreview={onPreview} onEdit={onEdit} />
        ))}
        {count === 0 && (
          <div style={{ color: '#334155', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>
            Nenhuma proposta
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Modal base ────────────────────────────────────────────────────────────────

function Modal({ onClose, children, width = 640 }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20,
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        background: '#16161f',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 18,
        width: '100%',
        maxWidth: width,
        maxHeight: '90vh',
        overflowY: 'auto',
        position: 'relative',
      }}>
        {children}
      </div>
    </div>
  )
}

// ─── ProposalForm ──────────────────────────────────────────────────────────────

function ProposalForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY_FORM)
  const [loading, setLoading] = useState(false)
  const [customPayment, setCustomPayment] = useState('')
  const [generatedHtml, setGeneratedHtml] = useState(null)
  const [aiContent, setAiContent] = useState(null)

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))
  const setDir = (key, val) => setForm(f => ({ ...f, direcionamentos: { ...f.direcionamentos, [key]: val } }))
  const toggleService = (id) => {
    setForm(f => ({
      ...f,
      services: f.services.includes(id) ? f.services.filter(s => s !== id) : [...f.services, id],
    }))
  }

  const setPayment = (opt) => {
    const current = form.formaPagamento
    if (current === opt) set('formaPagamento', '')
    else set('formaPagamento', opt)
  }

  async function handleGenerate() {
    if (!form.client || !form.segment) {
      alert('Preencha ao menos Nome do Cliente e Segmento.')
      return
    }
    setLoading(true)
    try {
      const result = await apiFetch('/api/generate-proposal', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      setAiContent(result)
      const html = buildProposalHTML(form, result)
      setGeneratedHtml(html)
    } catch (err) {
      alert('Erro ao gerar proposta: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    const proposalData = { ...form, html: generatedHtml || form.html || '' }
    await onSave(proposalData)
    onClose()
  }

  const fieldStyle = {
    width: '100%',
    background: '#0f0f14',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10,
    padding: '10px 14px',
    color: '#e2e8f0',
    fontSize: 14,
    transition: 'border-color 0.2s',
  }

  const labelStyle = { fontSize: 12, fontWeight: 500, color: '#94a3b8', marginBottom: 6, display: 'block' }

  const chipStyle = (active) => ({
    padding: '7px 14px',
    borderRadius: 100,
    border: `1px solid ${active ? '#F0197A' : 'rgba(255,255,255,0.1)'}`,
    background: active ? 'rgba(240,25,122,0.12)' : 'transparent',
    color: active ? '#F0197A' : '#94a3b8',
    fontSize: 13,
    fontWeight: active ? 600 : 400,
    cursor: 'pointer',
    transition: 'all 0.2s',
  })

  if (generatedHtml) {
    return (
      <div style={{ padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>✦ Proposta Gerada!</h2>
            <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>
              Baixe o HTML e arraste em{' '}
              <a href="https://app.netlify.com/drop" target="_blank" rel="noreferrer" style={{ color: '#F0197A' }}>
                app.netlify.com/drop
              </a>{' '}
              para publicar instantaneamente.
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 22 }}>✕</button>
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
          <button
            onClick={() => downloadHTML(generatedHtml, `proposta-${form.client.replace(/\s+/g, '-').toLowerCase()}.html`)}
            style={{
              flex: 1, padding: '12px 0', borderRadius: 10,
              background: '#F0197A', border: 'none', color: '#fff',
              fontWeight: 700, fontSize: 15,
            }}
          >
            ⬇ Baixar HTML
          </button>
          <button
            onClick={handleSave}
            style={{
              flex: 1, padding: '12px 0', borderRadius: 10,
              background: '#1e1e2c', border: '1px solid rgba(255,255,255,0.1)',
              color: '#e2e8f0', fontWeight: 600, fontSize: 14,
            }}
          >
            Salvar Proposta
          </button>
        </div>

        <label style={labelStyle}>Código HTML (para copiar manualmente)</label>
        <textarea
          value={generatedHtml}
          readOnly
          onClick={e => e.target.select()}
          style={{
            ...fieldStyle,
            height: 200,
            fontFamily: 'monospace',
            fontSize: 11,
            resize: 'vertical',
          }}
        />

        <button
          onClick={() => navigator.clipboard.writeText(generatedHtml)}
          style={{
            marginTop: 10, padding: '8px 18px', borderRadius: 8,
            background: '#1e1e2c', border: '1px solid rgba(255,255,255,0.1)',
            color: '#94a3b8', fontSize: 13,
          }}
        >
          📋 Copiar HTML
        </button>
      </div>
    )
  }

  return (
    <div>
      <div style={{
        padding: '24px 28px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <h2 style={{ fontSize: 20, fontWeight: 700 }}>
          {initial?.id ? 'Editar Proposta' : 'Nova Proposta'}
        </h2>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 22 }}>✕</button>
      </div>

      <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Cliente e Segmento */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={labelStyle}>Nome do Cliente *</label>
            <input style={fieldStyle} value={form.client} onChange={e => set('client', e.target.value)} placeholder="Ex: Clínica Vitale" />
          </div>
          <div>
            <label style={labelStyle}>Segmento / Negócio *</label>
            <input style={fieldStyle} value={form.segment} onChange={e => set('segment', e.target.value)} placeholder="Ex: Clínica Estética" />
          </div>
        </div>

        {/* Valor e Tipo */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label style={labelStyle}>Valor (R$)</label>
            <input style={fieldStyle} value={form.value} onChange={e => set('value', e.target.value)} placeholder="Ex: 5.500,00" />
          </div>
          <div>
            <label style={labelStyle}>Tipo de Projeto</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
              {[{ id: 'mensal', label: 'Fee Mensal' }, { id: 'unico', label: 'Projeto Único' }].map(t => (
                <button
                  key={t.id}
                  onClick={() => set('tipoProjeto', t.id)}
                  style={{
                    ...chipStyle(form.tipoProjeto === t.id),
                    flex: 1,
                    borderRadius: 10,
                    padding: '10px 0',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Prazo */}
        <div>
          <label style={labelStyle}>Prazo de Início / Entrega</label>
          <input style={fieldStyle} value={form.prazo} onChange={e => set('prazo', e.target.value)} placeholder="Ex: Imediato / 30 dias" />
        </div>

        {/* Forma de Pagamento */}
        <div>
          <label style={labelStyle}>Forma de Pagamento</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            {PAYMENT_OPTIONS.map(opt => (
              <button key={opt} onClick={() => setPayment(opt)} style={chipStyle(form.formaPagamento === opt)}>
                {opt}
              </button>
            ))}
          </div>
          <input
            style={fieldStyle}
            value={form.formaPagamento && !PAYMENT_OPTIONS.includes(form.formaPagamento) ? form.formaPagamento : customPayment}
            onChange={e => {
              setCustomPayment(e.target.value)
              set('formaPagamento', e.target.value)
            }}
            placeholder="Ou descreva outra forma..."
          />
        </div>

        {/* Campos mensais */}
        {form.tipoProjeto === 'mensal' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={labelStyle}>Contrato Mínimo</label>
              <input style={fieldStyle} value={form.contract} onChange={e => set('contract', e.target.value)} placeholder="Ex: 3 meses" />
            </div>
            <div>
              <label style={labelStyle}>Dia de Pagamento</label>
              <input style={fieldStyle} value={form.payDay} onChange={e => set('payDay', e.target.value)} placeholder="Ex: 10" type="number" min="1" max="31" />
            </div>
          </div>
        )}

        {/* Serviços */}
        <div>
          <label style={labelStyle}>Serviços</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {SERVICES.map(s => {
              const active = form.services.includes(s.id)
              return (
                <label key={s.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px',
                  background: active ? 'rgba(240,25,122,0.08)' : '#0f0f14',
                  border: `1px solid ${active ? 'rgba(240,25,122,0.3)' : 'rgba(255,255,255,0.08)'}`,
                  borderRadius: 10, cursor: 'pointer', transition: 'all 0.2s',
                }}>
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggleService(s.id)}
                    style={{ accentColor: '#F0197A', width: 16, height: 16 }}
                  />
                  <span style={{ fontSize: 14, color: active ? '#e2e8f0' : '#94a3b8' }}>{s.label}</span>
                </label>
              )
            })}
          </div>
        </div>

        {/* Escopo */}
        <div>
          <label style={labelStyle}>Escopo / Detalhes</label>
          <textarea
            style={{ ...fieldStyle, height: 100, resize: 'vertical' }}
            value={form.scope}
            onChange={e => set('scope', e.target.value)}
            placeholder="Descreva o que será feito, entregáveis, referências, etc."
          />
        </div>

        {/* Observações */}
        <div>
          <label style={labelStyle}>Observações</label>
          <textarea
            style={{ ...fieldStyle, height: 70, resize: 'vertical' }}
            value={form.obs}
            onChange={e => set('obs', e.target.value)}
            placeholder="Alguma observação adicional..."
          />
        </div>

        {/* Direcionamentos */}
        <div>
          <label style={{ ...labelStyle, marginBottom: 10 }}>Incluir seções na proposta</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[
              { key: 'intro_agencia', label: 'Apresentação da agência' },
              { key: 'feedbacks', label: 'Depoimentos de clientes' },
              { key: 'processo', label: 'Como trabalhamos' },
              { key: 'citacao', label: 'Citação inspiracional' },
            ].map(({ key, label }) => {
              const active = form.direcionamentos[key]
              return (
                <label key={key} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 14px',
                  background: active ? 'rgba(240,25,122,0.06)' : '#0f0f14',
                  border: `1px solid ${active ? 'rgba(240,25,122,0.25)' : 'rgba(255,255,255,0.08)'}`,
                  borderRadius: 10, cursor: 'pointer', transition: 'all 0.2s',
                  fontSize: 13, color: active ? '#e2e8f0' : '#64748b',
                }}>
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={e => setDir(key, e.target.checked)}
                    style={{ accentColor: '#F0197A', width: 15, height: 15 }}
                  />
                  {label}
                </label>
              )
            })}
          </div>
        </div>

        {/* Botão gerar */}
        <button
          onClick={handleGenerate}
          disabled={loading}
          style={{
            padding: '14px 0',
            borderRadius: 12,
            border: 'none',
            background: loading ? '#3d0d2a' : '#F0197A',
            color: '#fff',
            fontWeight: 700,
            fontSize: 16,
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'opacity 0.2s',
            marginTop: 4,
          }}
        >
          {loading ? '⏳ Gerando proposta...' : '✦ Gerar Proposta HTML'}
        </button>

        {initial?.id && (
          <button
            onClick={handleSave}
            style={{
              padding: '12px 0', borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'transparent', color: '#94a3b8',
              fontWeight: 500, fontSize: 14, marginTop: -8,
            }}
          >
            Salvar sem gerar
          </button>
        )}
      </div>
    </div>
  )
}

// ─── PreviewModal ──────────────────────────────────────────────────────────────

function PreviewModal({ proposal, onClose, onEdit, onDelete, onStatusChange }) {
  const status = STATUSES.find(s => s.id === proposal.status)
  const [netlifyUrl, setNetlifyUrl] = useState(proposal.netlifyUrl || '')
  const [savingUrl, setSavingUrl] = useState(false)

  async function handleSaveUrl() {
    setSavingUrl(true)
    try {
      await apiFetch(`/api/proposals/${proposal.id}`, {
        method: 'PUT',
        body: JSON.stringify({ netlifyUrl }),
      })
      onStatusChange({ ...proposal, netlifyUrl })
    } finally {
      setSavingUrl(false)
    }
  }

  return (
    <Modal onClose={onClose} width={580}>
      <div style={{ padding: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>{proposal.client}</h2>
            <p style={{ color: '#94a3b8', fontSize: 14, marginTop: 4 }}>{proposal.segment}</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 22 }}>✕</button>
        </div>

        {/* Serviços */}
        {proposal.services?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
            {proposal.services.map(id => {
              const s = SERVICES.find(s => s.id === id)
              return s ? (
                <span key={id} style={{
                  padding: '4px 10px', borderRadius: 100, fontSize: 12,
                  background: 'rgba(240,25,122,0.1)', border: '1px solid rgba(240,25,122,0.25)',
                  color: '#F0197A', fontWeight: 500,
                }}>{s.label}</span>
              ) : null
            })}
          </div>
        )}

        {/* Infos */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20,
        }}>
          {proposal.value && (
            <div style={{ background: '#0f0f14', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>VALOR</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#F0197A' }}>R$ {proposal.value}</div>
            </div>
          )}
          <div style={{ background: '#0f0f14', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>TIPO</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>
              {proposal.tipoProjeto === 'mensal' ? 'Fee Mensal' : 'Projeto Único'}
            </div>
          </div>
          <div style={{ background: '#0f0f14', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>CRIADA EM</div>
            <div style={{ fontSize: 14 }}>{formatDate(proposal.createdAt)}</div>
          </div>
          <div style={{ background: '#0f0f14', borderRadius: 10, padding: '12px 14px' }}>
            <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6 }}>STATUS</div>
            <select
              value={proposal.status}
              onChange={async e => {
                const updated = { ...proposal, status: e.target.value }
                await apiFetch(`/api/proposals/${proposal.id}`, {
                  method: 'PUT', body: JSON.stringify({ status: e.target.value }),
                })
                onStatusChange(updated)
              }}
              style={{
                background: '#1a1a24', border: '1px solid rgba(255,255,255,0.1)',
                color: status?.color || '#e2e8f0', borderRadius: 8, padding: '4px 8px',
                fontSize: 13, width: '100%',
              }}
            >
              {STATUSES.map(s => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* URL do Netlify */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, color: '#94a3b8', display: 'block', marginBottom: 6 }}>
            URL pública (Netlify Drop)
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={netlifyUrl}
              onChange={e => setNetlifyUrl(e.target.value)}
              placeholder="https://..."
              style={{
                flex: 1, background: '#0f0f14', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 9, padding: '9px 12px', color: '#e2e8f0', fontSize: 13,
              }}
            />
            <button
              onClick={handleSaveUrl}
              disabled={savingUrl}
              style={{
                padding: '9px 16px', borderRadius: 9,
                background: '#F0197A', border: 'none', color: '#fff',
                fontWeight: 600, fontSize: 13,
              }}
            >
              Salvar
            </button>
          </div>
        </div>

        {/* Ações */}
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button
            onClick={() => { onEdit(proposal); onClose() }}
            style={{
              flex: 1, padding: '10px 0', borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'transparent', color: '#94a3b8', fontSize: 14, fontWeight: 500,
            }}
          >
            Editar
          </button>
          {proposal.html && (
            <button
              onClick={() => navigator.clipboard.writeText(proposal.html)}
              style={{
                flex: 1, padding: '10px 0', borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'transparent', color: '#94a3b8', fontSize: 14,
              }}
            >
              📋 Copiar HTML
            </button>
          )}
          <button
            onClick={() => {
              if (confirm(`Excluir proposta de ${proposal.client}?`)) {
                onDelete(proposal.id)
                onClose()
              }
            }}
            style={{
              padding: '10px 16px', borderRadius: 10,
              border: '1px solid rgba(220,38,38,0.3)',
              background: 'rgba(220,38,38,0.08)', color: '#ef4444', fontSize: 14,
            }}
          >
            Excluir
          </button>
        </div>
      </div>
    </Modal>
  )
}

// ─── App principal ─────────────────────────────────────────────────────────────

export default function App() {
  const [proposals, setProposals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editingProposal, setEditingProposal] = useState(null)
  const [previewProposal, setPreviewProposal] = useState(null)

  // Injeta estilos globais
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = globalStyles
    document.head.appendChild(style)
    return () => document.head.removeChild(style)
  }, [])

  // Carrega propostas
  useEffect(() => {
    loadProposals()
  }, [])

  async function loadProposals() {
    setLoading(true)
    setError(null)
    try {
      const data = await apiFetch('/api/proposals')
      setProposals(data)
    } catch (err) {
      setError('Não foi possível carregar as propostas. Verifique a conexão.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(formData) {
    try {
      if (formData.id) {
        // Atualiza
        const updated = await apiFetch(`/api/proposals/${formData.id}`, {
          method: 'PUT',
          body: JSON.stringify(formData),
        })
        setProposals(ps => ps.map(p => p.id === updated.id ? updated : p))
      } else {
        // Cria
        const created = await apiFetch('/api/proposals', {
          method: 'POST',
          body: JSON.stringify(formData),
        })
        setProposals(ps => [created, ...ps])
      }
    } catch (err) {
      alert('Erro ao salvar proposta: ' + err.message)
    }
  }

  async function handleDelete(id) {
    try {
      await apiFetch(`/api/proposals/${id}`, { method: 'DELETE' })
      setProposals(ps => ps.filter(p => p.id !== id))
    } catch (err) {
      alert('Erro ao excluir: ' + err.message)
    }
  }

  function handleStatusChange(updated) {
    setProposals(ps => ps.map(p => p.id === updated.id ? updated : p))
    setPreviewProposal(updated)
  }

  function openNew() {
    setEditingProposal(null)
    setShowForm(true)
  }

  function openEdit(proposal) {
    setEditingProposal(proposal)
    setShowForm(true)
  }

  const proposalsByStatus = STATUSES.reduce((acc, s) => {
    acc[s.id] = proposals.filter(p => p.status === s.id)
    return acc
  }, {})

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f14' }}>

      {/* Header */}
      <header style={{
        padding: '0 32px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        position: 'sticky',
        top: 0,
        background: 'rgba(15,15,20,0.95)',
        backdropFilter: 'blur(10px)',
        zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.5px' }}>
            Astart <span style={{ color: '#F0197A' }}>Studio</span>
          </div>
          <div style={{ fontSize: 13, color: '#475569' }}>
            {loading ? 'carregando…' : `${proposals.length} ${proposals.length === 1 ? 'proposta' : 'propostas'}`}
          </div>
        </div>
        <button
          onClick={openNew}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '9px 20px', borderRadius: 10,
            background: '#F0197A', border: 'none',
            color: '#fff', fontWeight: 700, fontSize: 14,
            boxShadow: '0 0 20px rgba(240,25,122,0.35)',
          }}
        >
          + Nova Proposta
        </button>
      </header>

      {/* Banner de erro */}
      {error && (
        <div style={{
          background: 'rgba(220,38,38,0.1)', borderBottom: '1px solid rgba(220,38,38,0.2)',
          padding: '10px 32px', fontSize: 13, color: '#fca5a5',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>⚠ {error}</span>
          <button onClick={loadProposals} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: 13 }}>
            Tentar novamente
          </button>
        </div>
      )}

      {/* Kanban */}
      <div style={{
        display: 'flex',
        gap: 16,
        padding: '28px 32px',
        overflowX: 'auto',
        minHeight: 'calc(100vh - 64px)',
        alignItems: 'flex-start',
      }}>
        {STATUSES.map(status => (
          <KanbanColumn
            key={status.id}
            status={status}
            proposals={proposalsByStatus[status.id] || []}
            onPreview={setPreviewProposal}
            onEdit={openEdit}
          />
        ))}
      </div>

      {/* Modal Formulário */}
      {showForm && (
        <Modal onClose={() => setShowForm(false)} width={700}>
          <ProposalForm
            initial={editingProposal}
            onSave={handleSave}
            onClose={() => setShowForm(false)}
          />
        </Modal>
      )}

      {/* Modal Preview */}
      {previewProposal && (
        <PreviewModal
          proposal={previewProposal}
          onClose={() => setPreviewProposal(null)}
          onEdit={openEdit}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  )
}
