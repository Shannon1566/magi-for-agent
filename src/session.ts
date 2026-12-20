export interface AgentInfo {
  agentName: string
}

export interface ConversationInfo {
  // Parent conversation, not a review run or an individual subagent.
  conversationId: string | null
}

export const demoSession: AgentInfo & ConversationInfo = {
  agentName: 'Codex',
  conversationId: null,
}
