import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { isTauri } from '@tauri-apps/api/core'
import { getCurrentWindow, LogicalSize } from '@tauri-apps/api/window'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './style.css'

const win = isTauri() ? getCurrentWindow() : null
if (!win) document.body.className = 'preview'

const nodes = [
  { id: '02', name: 'RISK', role: '并发与异常路径', file: 'src/queue.ts:42', x: 240, y: 77, angle: 0, end: 6 },
  { id: '03', name: 'DESIGN', role: '接口与兼容性', file: 'src/api.ts:16', x: 144, y: 246, angle: -30, end: 4 },
  { id: '01', name: 'LOGIC', role: '逻辑与边界条件', file: 'src/index.ts:28', x: 336, y: 246, angle: 30, end: 2 },
]
const labels = { idle: '待機', running: '審議中', approved: '承認', rejected: '否決', error: '通信異常', cancelled: '中止' }
type State = keyof typeof labels
const scenarios = { rejected: '发现缺陷', approved: '全部通过', error: '通信异常' }
type Scenario = keyof typeof scenarios

function App() {
  const [step, setStep] = useState(0)
  const [cancelled, cancel] = useState(false)
  const [scenario, choose] = useState<Scenario>('rejected')
  const [selected, select] = useState<number | null>(null)
  const [menu, showMenu] = useState(false)
  const [mini, compact] = useState(false)
  const running = step > 0 && step < 6 && !cancelled
  const global: State = cancelled ? 'cancelled' : running ? 'running' : step ? scenario : 'idle'
  const states: State[] = nodes.map(n => step >= n.end ? (n.end===6 ? scenario : 'approved') : global)
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setStep(s => s+1), 900)
    return () => clearTimeout(timer)
  }, [running, step])
  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if(e.key==='Escape') { select(null); showMenu(false) } }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])

  async function resize(small: boolean) {
    await win?.setSize(new LogicalSize(small ? 288 : 480, small ? 210 : 350))
    compact(small)
  }
  const index = selected ?? 0
  const node = nodes[index]
  const state = states[index]
  function toggleRun() {
    if (running) cancel(true)
    else { cancel(false); setStep(1) }
  }
  return <main className={mini ? 'mini' : ''}
    onContextMenu={e => { e.preventDefault(); select(null); showMenu(!menu) }}
    onMouseDown={e => {
      if (e.button===0 && !(e.target as Element).closest('button,article,aside')) void win?.startDragging()
    }}>
    <div className="ring"/>
    <h1>提訴</h1><h1 className="decision">決議</h1>
    <div className="meta">
      <strong>CODE : 132</strong>
      <br/>FILE:MAGI_SYS<br/>MODE:DEMO<br/>模拟审查
    </div>
    <button className={'start '+global} onClick={toggleRun} aria-live="polite"
      title={running ? '取消模拟' : '开始模拟'}>{labels[global]}</button>
    <button className="core" title="打开菜单 · 右键" onClick={() => showMenu(true)}>MAGI</button>
    {nodes.map((n,i) =>
      <button key={n.id} className={'node '+states[i]+(n.angle ? ' lower' : '')} title={n.role+' · '+labels[states[i]]+' · 查看详情'}
        onClick={async () => { if(mini) await resize(false); select(i) }}
        style={{ left:n.x, top:n.y, transform:`translate(-50%,-50%) rotate(${n.angle}deg)` }}>
        <span style={{transform:`rotate(${-3*n.angle}deg)`}}>
          <strong>{Number(n.id)}</strong>{n.name}
          <b>{labels[states[i]]}</b>
        </span>
      </button>)}
    {menu && <aside>
      <button onClick={() => showMenu(false)}>← 返回</button>
      <h2>MAGI / 模拟审查</h2>
      <select aria-label="模拟场景" disabled={running} value={scenario} onChange={e => {
        choose(e.target.value as Scenario); cancel(false); setStep(0)
      }}>
        {Object.entries(scenarios).map(([id,title]) => <option key={id} value={id}>{title}</option>)}
      </select>
      <button disabled={!step} onClick={() => {cancel(false); setStep(0)}}>重置</button>
      <button onClick={() => { toggleRun(); showMenu(false) }}>
        {running ? '取消审查' : '开始模拟'}
      </button>
      <button onClick={async () => { await resize(!mini); showMenu(false) }}>{mini ? '展开' : '缩小'}</button>
      {win && <button onClick={() => win.close()}>关闭窗口</button>}
    </aside>}
    {selected!==null && <article className={state}>
      <button autoFocus onClick={() => select(null)}>← 返回</button>
      <h2>{node.id} / {node.name}　{labels[state]}</h2>
      <p>{node.role} · 模拟日志</p>
      {!step ? '等待启动' : <div>01　已载入模拟快照 DEMO-01<br/>02　检查 {node.file}<br/>03　{labels[state]}</div>}
      <hr/>
      {state==='rejected' && <><b>P1　取消后仍写入队列</b><p>{node.file} 在 await 返回后直接入队。等待期间若任务被取消，旧结果仍会写入。建议在写入前再次检查取消标志。</p></>}
      {state==='approved' && '本节点未发现阻断问题。'}
      {state==='error' && '模拟连接超时，未获得审查结论。'}
      {state==='cancelled' && '审查已中止，未获得结论。'}
    </article>}
  </main>
}

createRoot(document.getElementById('root')!).render(<App/>)
