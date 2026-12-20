import { createRoot } from 'react-dom/client'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import { Panel } from './ui/Panel'
import { createDemoTrigger } from './triggers/demo'

const root = createRoot(document.getElementById('root')!)
const trigger = createDemoTrigger()
const unsubscribe = trigger.subscribe(snapshot => {
  root.render(<Panel snapshot={snapshot} controls={trigger.controls}/>)
})

if (import.meta.hot) import.meta.hot.dispose(() => {
  unsubscribe()
  root.unmount()
})
