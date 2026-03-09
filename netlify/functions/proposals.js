import { getStore } from '@netlify/blobs'

const STORE_NAME = 'astart-proposals'

function getProposalsStore(context) {
  return getStore({
    name: STORE_NAME,
    consistency: 'strong',
    ...( context?.env?.NETLIFY_BLOBS_CONTEXT
      ? {}
      : {}
    ),
  })
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export default async function handler(req, context) {
  const url = new URL(req.url)
  const pathParts = url.pathname.replace(/^\/api\/proposals\/?/, '').split('/').filter(Boolean)
  const id = pathParts[0] || null

  const store = getProposalsStore(context)

  const corsHeaders = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  }

  try {
    // GET /api/proposals — lista todas
    if (req.method === 'GET' && !id) {
      const { blobs } = await store.list()
      const proposals = await Promise.all(
        blobs.map(async (blob) => {
          const data = await store.get(blob.key, { type: 'json' })
          return data
        })
      )
      const sorted = proposals
        .filter(Boolean)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      return new Response(JSON.stringify(sorted), { status: 200, headers: corsHeaders })
    }

    // GET /api/proposals/:id — busca uma
    if (req.method === 'GET' && id) {
      const proposal = await store.get(id, { type: 'json' })
      if (!proposal) {
        return new Response(JSON.stringify({ error: 'Não encontrado' }), { status: 404, headers: corsHeaders })
      }
      return new Response(JSON.stringify(proposal), { status: 200, headers: corsHeaders })
    }

    // POST /api/proposals — cria nova
    if (req.method === 'POST') {
      const body = await req.json()
      const now = new Date().toISOString()
      const proposal = {
        ...body,
        id: generateId(),
        status: body.status || 'rascunho',
        createdAt: now,
        updatedAt: now,
      }
      await store.setJSON(proposal.id, proposal)
      return new Response(JSON.stringify(proposal), { status: 201, headers: corsHeaders })
    }

    // PUT /api/proposals/:id — atualiza
    if (req.method === 'PUT' && id) {
      const existing = await store.get(id, { type: 'json' })
      if (!existing) {
        return new Response(JSON.stringify({ error: 'Não encontrado' }), { status: 404, headers: corsHeaders })
      }
      const body = await req.json()
      const updated = {
        ...existing,
        ...body,
        id,
        updatedAt: new Date().toISOString(),
      }
      await store.setJSON(id, updated)
      return new Response(JSON.stringify(updated), { status: 200, headers: corsHeaders })
    }

    // DELETE /api/proposals/:id — remove
    if (req.method === 'DELETE' && id) {
      await store.delete(id)
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: corsHeaders })
    }

    return new Response(JSON.stringify({ error: 'Rota não encontrada' }), { status: 404, headers: corsHeaders })
  } catch (err) {
    console.error('Erro no proposals handler:', err)
    return new Response(
      JSON.stringify({ error: err.message || 'Erro interno' }),
      { status: 500, headers: corsHeaders }
    )
  }
}
