import { getStore } from '@netlify/blobs'

const STORE_NAME = 'astart-proposals'

function getProposalsStore(context) {
  return getStore({
    name: STORE_NAME,
    consistency: 'strong',
    ...(context?.env?.NETLIFY_SITE_ID ? {} : {}),
  })
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export default async function handler(req, context) {
  const url = new URL(req.url)
  // Extract id from path: /api/proposals/:id  or  /.netlify/functions/proposals/:id
  const pathParts = url.pathname.split('/').filter(Boolean)
  const id = pathParts[pathParts.length - 1] !== 'proposals' &&
    pathParts[pathParts.length - 1] !== 'proposals.js'
    ? pathParts[pathParts.length - 1]
    : null

  const store = getProposalsStore(context)

  // GET /api/proposals — list all
  if (req.method === 'GET' && !id) {
    try {
      const { blobs } = await store.list()
      const proposals = await Promise.all(
        blobs.map(async (blob) => {
          const data = await store.get(blob.key, { type: 'json' })
          return data
        }),
      )
      const sorted = proposals
        .filter(Boolean)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

      return new Response(JSON.stringify(sorted), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    } catch (err) {
      console.error('Error listing proposals:', err)
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }
  }

  // POST /api/proposals — create
  if (req.method === 'POST') {
    try {
      const body = await req.json()
      const now = new Date().toISOString()
      const newProposal = {
        ...body,
        id: generateId(),
        status: body.status || 'rascunho',
        createdAt: now,
        updatedAt: now,
      }
      await store.setJSON(newProposal.id, newProposal)
      return new Response(JSON.stringify(newProposal), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      })
    } catch (err) {
      console.error('Error creating proposal:', err)
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }
  }

  // PUT /api/proposals/:id — update
  if (req.method === 'PUT' && id) {
    try {
      const existing = await store.get(id, { type: 'json' })
      if (!existing) {
        return new Response(JSON.stringify({ error: 'Not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      const body = await req.json()
      const updated = {
        ...existing,
        ...body,
        id,
        updatedAt: new Date().toISOString(),
      }
      await store.setJSON(id, updated)
      return new Response(JSON.stringify(updated), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    } catch (err) {
      console.error('Error updating proposal:', err)
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }
  }

  // DELETE /api/proposals/:id — remove
  if (req.method === 'DELETE' && id) {
    try {
      await store.delete(id)
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    } catch (err) {
      console.error('Error deleting proposal:', err)
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }
  }

  return new Response('Not Found', { status: 404 })
}
