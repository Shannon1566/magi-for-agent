import type { NodeState, ReviewSnapshot, Status, Trigger } from '../contract'

const scenarios = { rejected: '发现缺陷', approved: '全部通过', error: '通信异常' }
type Scenario = keyof typeof scenarios

function snapshot(step: number, cancelled: boolean, outcome: Scenario): ReviewSnapshot {
  const status: Status = cancelled ? 'cancelled' : !step ? 'idle' : step < 6 ? 'running' : outcome
  function node(end: number, role: string, file: string): NodeState {
    const result = step >= end && end < 6 ? 'approved' : status
    const detail: NodeState = {
      role, status: result,
      logs: step ? ['已载入模拟快照', '检查 ' + file] : [],
    }
    switch (result) {
      case 'rejected':
        detail.title = 'P1　取消后仍写入队列'
        detail.summary = file + ' 在 await 返回后直接入队。等待期间若任务被取消，旧结果仍会写入。建议在写入前再次检查取消标志。'
        break
      case 'approved': detail.summary = '本节点未发现阻断问题。'; break
      case 'error': detail.summary = '模拟连接超时，未获得审查结论。'; break
      case 'cancelled': detail.summary = '审查已中止，未获得结论。'; break
    }
    return detail
  }
  return {
    agentName: 'Codex', conversationId: null, status,
    nodes: {
      '01': node(2, '逻辑与边界条件', 'src/index.ts:28'),
      '02': node(6, '并发与异常路径', 'src/queue.ts:42'),
      '03': node(4, '接口与兼容性', 'src/api.ts:16'),
    },
  }
}

export function createDemoTrigger(): Trigger {
  let scenario: Scenario = 'rejected'
  let step = 0
  let current = snapshot(step, false, scenario)
  const listeners = new Set<(value: ReviewSnapshot) => void>()
  let timer: ReturnType<typeof setTimeout> | undefined

  function schedule() {
    clearTimeout(timer)
    if (listeners.size && current.status === 'running') {
      timer = setTimeout(() => update(step + 1), 900)
    }
  }
  function update(next: number, cancelled = false) {
    step = next
    current = snapshot(step, cancelled, scenario)
    schedule()
    listeners.forEach(publish => publish(current))
  }
  return {
    subscribe(publish) {
      listeners.add(publish)
      if (listeners.size === 1) schedule()
      publish(current)
      return () => {
        listeners.delete(publish)
        if (!listeners.size) clearTimeout(timer)
      }
    },
    controls: {
      scenarios,
      get scenario() { return scenario },
      choose(value) {
        if (current.status === 'running' || !Object.hasOwn(scenarios, value)) return
        scenario = value as Scenario
        update(0)
      },
      reset() { update(0) },
      toggle() {
        if (current.status === 'running') update(step, true)
        else update(1)
      },
    },
  }
}
