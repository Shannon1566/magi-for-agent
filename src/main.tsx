import { createRoot } from 'react-dom/client'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import { Panel } from './ui/Panel'
import { idleSnapshot } from './triggers/idle'

const root = createRoot(document.getElementById('root')!)
root.render(<Panel snapshot={idleSnapshot}/>)

if (import.meta.hot) import.meta.hot.dispose(() => root.unmount())
