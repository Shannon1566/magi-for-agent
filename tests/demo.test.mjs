import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createDemoTrigger } from '../src/triggers/demo.ts'

test('三种场景分别结束，先完成的节点保持独立状态', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { subscribe, controls } = createDemoTrigger()
  let state
  const stop = subscribe(value => { state = value })
  assert.equal(state.status, 'idle')
  for (const scenario of ['approved', 'rejected', 'error']) {
    controls.choose(scenario)
    controls.toggle()
    t.mock.timers.tick(900)
    assert.equal(state.nodes['01'].status, 'approved')
    assert.equal(state.nodes['02'].status, 'running')
    assert.equal(state.status, 'running')
    for (let i = 0; i < 4; i++) t.mock.timers.tick(900)
    assert.equal(state.status, scenario)
    assert.equal(state.nodes['02'].status, scenario)
    assert.equal(state.nodes['03'].status, 'approved')
  }
  stop()
})

test('取消保留已完成结果，重置和退订停止更新', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { subscribe, controls } = createDemoTrigger()
  let state
  const stop = subscribe(value => { state = value })
  controls.toggle()
  t.mock.timers.tick(900)
  controls.toggle()
  t.mock.timers.tick(9000)
  assert.equal(state.status, 'cancelled')
  assert.equal(state.nodes['01'].status, 'approved')
  assert.equal(state.nodes['02'].status, 'cancelled')
  controls.toggle()
  controls.reset()
  t.mock.timers.tick(900)
  assert.equal(state.status, 'idle')
  stop()
  controls.toggle()
  assert.equal(state.status, 'idle')
})
