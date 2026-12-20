import type { ReviewSnapshot, Status, Trigger } from '../contract'
import './style.css'
import { useEffect, useState } from 'react'
import { isTauri } from '@tauri-apps/api/core'
import { getCurrentWindow, LogicalSize } from '@tauri-apps/api/window'

const win = isTauri() ? getCurrentWindow() : null
if (!win) document.body.className = 'preview'

const nodes = [
  { id: '02', name: 'BALTHASAR', x: 240, y: 77, angle: 0 },
  { id: '03', name: 'CASPER', x: 144, y: 246, angle: -30 },
  { id: '01', name: 'MELCHIOR', x: 336, y: 246, angle: 30 },
] as const
const labels: Record<Status, string> = { idle: '待機', running: '審議中', approved: '承認', rejected: '否決', error: '通信異常', cancelled: '中止' }

export function Panel({ snapshot, controls }: { snapshot: ReviewSnapshot; controls?: Trigger['controls'] }) {
  const { agentName, conversationId, status: global } = snapshot
  const running = global === 'running'
  const states = nodes.map(n => snapshot.nodes[n.id].status)
  const id = conversationId?.trim() || '—'
  const shortId = id.length > 10 ? id.slice(0, 4) + '…' + id.slice(-4) : id
  const [display, setDisplay] = useState(() => localStorage.getItem('display') || 'crt')
  const [selected, select] = useState<number | null>(null)
  const [menu, showMenu] = useState(false)
  const [mini, compact] = useState(false)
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
  const detail = snapshot.nodes[node.id]
  return <main className={mini ? 'mini' : ''}
    onContextMenu={e => { e.preventDefault(); select(null); showMenu(!menu) }}
    onMouseDown={e => {
      if (e.button===0 && !(e.target as Element).closest('button,article,aside')) void win?.startDragging()
    }}>
    <svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}>
      <filter id="signal" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={display==='vhs' ? .86 : .58} result="soft"/>
        <feOffset dx={display==='vhs' ? 1.65 : .72}/>
        <feColorMatrix values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
        <feColorMatrix in="soft" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"/>
        <feBlend in2="red" mode="screen" result="color"/>
        <feGaussianBlur stdDeviation="3"/>
        <feComposite in2="color" operator="arithmetic" k2=".16" k3=".94"/>
      </filter>
    </svg>
    <div className={'screen '+display}>
      <div className="ring"/>
      <h1><span>提訴</span></h1><h1 className="decision"><span>決議</span></h1>
      <div className="meta">
        <strong title={agentName}>AGENT: {agentName}</strong>
        <div title={id} aria-label={'对话编号 ' + id}>ID: {shortId}</div>
      </div>
      <button className={'start '+global} onClick={controls?.toggle} disabled={!controls} aria-live="polite"
        title={!controls ? '监听模式' : running ? '取消模拟' : '开始模拟'}>{labels[global]}</button>
      <button className="core" title="打开菜单 · 右键" onClick={() => showMenu(true)}>MAGI</button>
      {nodes.map((n,i) =>
        <button key={n.id} className={'node '+states[i]+(n.angle ? ' lower' : '')} title={snapshot.nodes[n.id].role+' · '+labels[states[i]]+' · 查看详情'}
          onClick={async () => { if(mini) await resize(false); select(i) }}
          style={{ left:n.x, top:n.y, transform:`translate(-50%,-50%) rotate(${n.angle}deg)` }}>
          <span style={{transform:`rotate(${-3*n.angle}deg)`}}>
            <strong>{Number(n.id)}</strong>{n.name}
            <b>{labels[states[i]]}</b>
          </span>
        </button>)}
    </div>
    {menu && <aside>
      <button onClick={() => showMenu(false)}>← 返回</button>
      <h2>MAGI REVIEW</h2>
      {controls && <>
        <select aria-label="模拟场景" disabled={running} value={controls.scenario}
          onChange={e => controls.choose(e.target.value)}>
          {Object.entries(controls.scenarios).map(([id,title]) => <option key={id} value={id}>{title}</option>)}
        </select>
        <button disabled={global==='idle'} onClick={controls.reset}>重置</button>
        <button onClick={() => { controls.toggle(); showMenu(false) }}>
          {running ? '取消审查' : '开始模拟'}
        </button>
      </>}
      <button onClick={async () => { await resize(!mini); showMenu(false) }}>{mini ? '展开' : '缩小'}</button>
      <select aria-label="画质" value={display} onChange={e => {
        setDisplay(e.target.value)
        localStorage.setItem('display', e.target.value)
        showMenu(false)
      }}>
        <option value="off">OFF · 原画质</option>
        <option value="crt">CRT · 显像管</option>
        <option value="vhs">VHS · 录像带</option>
      </select>
      {win && <button onClick={() => win.close()}>关闭窗口</button>}
    </aside>}
    {selected!==null && <article className={state}>
      <button autoFocus onClick={() => select(null)}>← 返回</button>
      <h2>{node.id} / {node.name}　{labels[state]}</h2>
      <p>{detail.role} · {controls ? '模拟日志' : '运行日志'}</p>
      {state==='idle' ? '等待启动' : [...detail.logs, labels[state]].map((line,i) =>
        <div key={i}>{String(i+1).padStart(2,'0')}　{line}</div>)}
      <hr/>
      {detail.title && <b>{detail.title}</b>}
      {detail.summary && <p>{detail.summary}</p>}
    </article>}
  </main>
}
