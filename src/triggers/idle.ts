import type { NodeState, ReviewSnapshot } from '../contract'

function idleNode(): NodeState {
  return { status: 'idle', role: '', logs: [] }
}

export const idleSnapshot: ReviewSnapshot = {
  agentName: '—',
  conversationId: null,
  status: 'idle',
  nodes: { '01': idleNode(), '02': idleNode(), '03': idleNode() },
}
