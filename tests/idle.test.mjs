import assert from 'node:assert/strict'
import test from 'node:test'
import { idleSnapshot } from '../src/triggers/idle.ts'

test('未连接时没有会话、运行日志或判定结果', () => {
  assert.equal(idleSnapshot.agentName, '—')
  assert.equal(idleSnapshot.conversationId, null)
  assert.equal(idleSnapshot.status, 'idle')
  assert.deepEqual(Object.keys(idleSnapshot.nodes).sort(), ['01', '02', '03'])
  for (const node of Object.values(idleSnapshot.nodes)) {
    assert.equal(node.status, 'idle')
    assert.deepEqual(node.logs, [])
    assert.equal(node.summary, undefined)
  }
})
