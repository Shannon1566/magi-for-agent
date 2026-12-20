export interface AgentInfo {
  agentName: string
}

export interface ConversationInfo {
  // Parent conversation, not a review run or an individual subagent.
  conversationId: string | null
}

export type NodeId = '01' | '02' | '03'
export type Status = 'idle' | 'running' | 'approved' | 'rejected' | 'error' | 'cancelled'

export interface NodeState {
  status: Status
  role: string
  logs: readonly string[]
  title?: string
  summary?: string
}

export interface ReviewSnapshot extends AgentInfo, ConversationInfo {
  status: Status
  nodes: Record<NodeId, NodeState>
}

// Deliver the current snapshot on subscription and replace it on each update.
export interface Trigger {
  subscribe(publish: (snapshot: ReviewSnapshot) => void): () => void
  // A passive observer has no controls.
  controls?: {
    scenarios: Record<string, string>
    scenario: string
    choose(value: string): void
    reset(): void
    toggle(): void
  }
}
