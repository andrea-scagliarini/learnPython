import { useCallback, useEffect, useRef, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import './App.css'
import './domo.css'
import { tokenCifrato, useHaConfig, useHomeAssistant } from './ha.js'

/* ---------- utilità ---------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
const ora = (d = new Date()) => d.toTimeString().slice(0, 5)
const giorno = (d = new Date()) => d.toISOString().slice(0, 10)

function useStored(key, initial) {
  const [v, setV] = useState(() => {
    try {
      const s = localStorage.getItem(key)
      return s ? JSON.parse(s) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      // ignora errori di quota
    }
  }, [key, v])
  return [v, setV]
}

/* ---------- dati iniziali ---------- */
const TIPI = {
  luce: { label: 'Luce', on: 'Accesa', off: 'Spenta' },
  presa: { label: 'Presa smart', on: 'Attiva', off: 'Spenta' },
  termostato: { label: 'Termostato', on: 'Attivo', off: 'Spento' },
  tapparella: { label: 'Tapparella', on: 'Aperta', off: 'Chiusa' },
  serratura: { label: 'Serratura', on: 'Chiusa', off: 'Aperta' },
}

const DEVICES_INIT = [
  { id: 'd1', nome: 'Luce principale', stanza: 'Soggiorno', tipo: 'luce', on: true, valore: 70 },
  { id: 'd2', nome: 'Presa TV', stanza: 'Soggiorno', tipo: 'presa', on: true, valore: 100 },
  { id: 'd3', nome: 'Termostato', stanza: 'Soggiorno', tipo: 'termostato', on: true, valore: 21, temp: 20.4 },
  { id: 'd4', nome: 'Tapparella', stanza: 'Soggiorno', tipo: 'tapparella', on: true, valore: 100 },
  { id: 'd5', nome: 'Luce cucina', stanza: 'Cucina', tipo: 'luce', on: false, valore: 100 },
  { id: 'd6', nome: 'Luce comodino', stanza: 'Camera', tipo: 'luce', on: false, valore: 40 },
  { id: 'd7', nome: 'Termostato', stanza: 'Camera', tipo: 'termostato', on: true, valore: 19, temp: 18.6 },
  { id: 'd8', nome: 'Tapparella', stanza: 'Camera', tipo: 'tapparella', on: false, valore: 0 },
  { id: 'd9', nome: 'Luce ingresso', stanza: 'Ingresso', tipo: 'luce', on: false, valore: 100 },
  { id: 'd10', nome: 'Porta d’ingresso', stanza: 'Ingresso', tipo: 'serratura', on: true, valore: 0 },
]

const SENSORI_INIT = [
  { id: 's1', nome: 'Porta d’ingresso', tipo: 'porta', aperto: false },
  { id: 's2', nome: 'Finestra soggiorno', tipo: 'finestra', aperto: false },
  { id: 's3', nome: 'Finestra camera', tipo: 'finestra', aperto: false },
  { id: 's4', nome: 'Movimento soggiorno', tipo: 'movimento', aperto: false },
]

/* Una scena è un elenco di regole applicate ai dispositivi (per tipo ed eventualmente stanza). */
const SCENE = [
  {
    id: 'buongiorno', nome: 'Buongiorno', desc: 'Apre le tapparelle e scalda la casa', allarme: 'disinserito',
    azioni: [
      { tipo: 'tapparella', on: true, valore: 100 },
      { tipo: 'luce', on: false },
      { tipo: 'termostato', on: true, valore: 21 },
    ],
  },
  {
    id: 'notte', nome: 'Buonanotte', desc: 'Luci spente, serrature chiuse, allarme notte', allarme: 'notte',
    azioni: [
      { tipo: 'luce', on: false },
      { tipo: 'tapparella', on: false, valore: 0 },
      { tipo: 'serratura', on: true },
      { tipo: 'termostato', on: true, valore: 18 },
    ],
  },
  {
    id: 'fuori', nome: 'Fuori casa', desc: 'Spegne tutto e inserisce l’allarme', allarme: 'inserito',
    azioni: [
      { tipo: 'luce', on: false },
      { tipo: 'presa', on: false },
      { tipo: 'termostato', on: false },
      { tipo: 'serratura', on: true },
    ],
  },
  {
    id: 'cinema', nome: 'Cinema', desc: 'Luci soffuse e tapparelle chiuse in soggiorno', allarme: null,
    azioni: [
      { tipo: 'luce', stanza: 'Soggiorno', on: true, valore: 20 },
      { tipo: 'tapparella', stanza: 'Soggiorno', on: false, valore: 0 },
      { tipo: 'presa', stanza: 'Soggiorno', on: true },
    ],
  },
]

const AUTO_INIT = [
  { id: 'a1', ora: '07:00', scena: 'buongiorno', attiva: true, last: '' },
  { id: 'a2', ora: '23:00', scena: 'notte', attiva: true, last: '' },
]

const ALLARME = {
  disinserito: { label: 'Disinserito', cls: 'ok' },
  notte: { label: 'Notte', cls: 'soon' },
  inserito: { label: 'Inserito', cls: 'late' },
}

const watt = (d) => {
  if (!d.on) return 0
  if (d.tipo === 'luce') return Math.round((12 * d.valore) / 100)
  if (d.tipo === 'presa') return d.valore
  if (d.tipo === 'termostato') return d.temp < d.valore ? 1200 : 0
  return 0
}

function applicaScena(devices, scena) {
  return devices.map((d) => {
    const a = scena.azioni.find((x) => x.tipo === d.tipo && (!x.stanza || x.stanza === d.stanza))
    if (!a) return d
    const n = { ...d, on: a.on }
    if (a.valore !== undefined) n.valore = a.valore
    return n
  })
}

/* ---------- icone ---------- */
const Svg = ({ size = 16, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
)
const IconHome = ({ size = 18 }) => (
  <Svg size={size}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" /><path d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6" /></Svg>
)
const IconDashboard = ({ size = 16 }) => (
  <Svg size={size}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></Svg>
)
const IconBulb = ({ size = 16 }) => (
  <Svg size={size}><path d="M9 18h6" /><path d="M10 21h4" /><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3Z" /></Svg>
)
const IconThermo = ({ size = 16 }) => (
  <Svg size={size}><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0Z" /></Svg>
)
const IconBolt = ({ size = 16 }) => (
  <Svg size={size}><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" /></Svg>
)
const IconShield = ({ size = 16 }) => (
  <Svg size={size}><path d="M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6l-8-3Z" /></Svg>
)
const IconClock = ({ size = 16 }) => (
  <Svg size={size}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>
)
const IconPlay = ({ size = 16 }) => (
  <Svg size={size}><path d="M7 4v16l13-8L7 4Z" /></Svg>
)
const IconPlus = ({ size = 16 }) => (
  <Svg size={size}><path d="M12 5v14M5 12h14" /></Svg>
)
const IconTrash = ({ size = 15 }) => (
  <Svg size={size}><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M6 6l1 14h10l1-14" /></Svg>
)
const IconSun = ({ size = 17 }) => (
  <Svg size={size}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Svg>
)
const IconMoon = ({ size = 17 }) => (
  <Svg size={size}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></Svg>
)
const IconAlert = ({ size = 18 }) => (
  <Svg size={size}><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4M12 17.5v.01" /></Svg>
)

const ICON_TIPO = {
  luce: IconBulb, presa: IconBolt, termostato: IconThermo, tapparella: IconDashboard, serratura: IconShield,
}

function Interruttore({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={'switch' + (on ? ' on' : '')} onClick={() => onChange(!on)}>
      <span />
    </button>
  )
}

/* ---------- carta dispositivo ---------- */
function DeviceCard({ d, onChange, onRemove }) {
  const Icon = ICON_TIPO[d.tipo]
  const t = TIPI[d.tipo]
  const set = (patch) => onChange(d.id, patch)
  return (
    <div className={'device-card' + (d.on ? ' on' : '')}>
      <div className="device-top">
        <span className="device-icon"><Icon size={18} /></span>
        <Interruttore on={d.on} onChange={(on) => set({ on })} label={d.nome} />
      </div>
      <div className="device-name">{d.nome}</div>
      <div className="device-state">
        {d.on ? t.on : t.off}
        {d.tipo === 'luce' && d.on && ` · ${d.valore}%`}
        {d.tipo === 'termostato' && ` · ${d.temp.toFixed(1)}°C`}
        {d.tipo === 'tapparella' && d.on && ` · ${d.valore}%`}
        {d.tipo === 'presa' && d.on && d.valore > 0 && ` · ${d.valore} W`}
      </div>
      {(d.tipo === 'luce' || (d.tipo === 'tapparella' && d.on)) && (
        <input
          type="range" min="5" max="100" step="5" className="slider"
          value={Math.max(5, d.valore)} aria-label="Regola livello"
          onChange={(e) => set({ valore: Number(e.target.value) })}
        />
      )}
      {d.tipo === 'termostato' && (
        <div className="thermo-ctl">
          <button type="button" className="btn-secondary" onClick={() => set({ valore: Math.max(10, d.valore - 0.5) })} aria-label="Diminuisci">−</button>
          <strong>{d.valore.toFixed(1)}°</strong>
          <button type="button" className="btn-secondary" onClick={() => set({ valore: Math.min(30, d.valore + 0.5) })} aria-label="Aumenta">+</button>
        </div>
      )}
      {onRemove && (
        <button className="btn-ghost-danger device-del" onClick={() => onRemove(d.id)} title="Rimuovi dispositivo" aria-label="Rimuovi dispositivo">
          <IconTrash />
        </button>
      )}
    </div>
  )
}

/* ---------- Panoramica ---------- */
function PowerTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{label}</div>
      <div className="custom-tooltip-row"><span>Consumo</span><strong>{payload[0].value} W</strong></div>
    </div>
  )
}

function Dashboard({ devices, sensori, allarme, scattato, log, onScena, onNavigate }) {
  const accesi = devices.filter((d) => d.on && d.tipo !== 'serratura' && d.tipo !== 'tapparella').length
  const termo = devices.filter((d) => d.tipo === 'termostato')
  const tMedia = termo.length ? termo.reduce((a, d) => a + d.temp, 0) / termo.length : null
  const totW = 150 + devices.reduce((a, d) => a + watt(d), 0)
  const aperti = sensori.filter((s) => s.aperto).length

  const [serie, setSerie] = useState([])
  const wRef = useRef(totW)
  useEffect(() => { wRef.current = totW }, [totW])
  useEffect(() => {
    const punto = () => setSerie((s) => [...s, { t: new Date().toLocaleTimeString('it-IT'), w: wRef.current }].slice(-30))
    const first = setTimeout(punto, 0)
    const iv = setInterval(punto, 4000)
    return () => { clearTimeout(first); clearInterval(iv) }
  }, [])

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-title">Casa in tempo reale</h2>
          <p className="page-subtitle">Stato dei dispositivi, clima, consumi e sicurezza.</p>
        </div>
      </div>

      {scattato && (
        <div className="alarm-banner" role="alert">
          <IconAlert /> Allarme: rilevata apertura con impianto {ALLARME[allarme].label.toLowerCase()}. Controlla i sensori.
          <button className="btn-secondary" onClick={() => onNavigate('sicurezza')}>Vai alla sicurezza</button>
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top"><span className="kpi-label">Dispositivi attivi</span><span className="kpi-icon amber"><IconBulb size={17} /></span></div>
          <div className="kpi-value">{accesi}</div>
          <div className="kpi-meta"><span>luci e prese su {devices.filter((d) => d.tipo === 'luce' || d.tipo === 'presa' || d.tipo === 'termostato').length}</span></div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top"><span className="kpi-label">Temperatura media</span><span className="kpi-icon blue"><IconThermo size={17} /></span></div>
          <div className="kpi-value">{tMedia === null ? '—' : tMedia.toFixed(1) + '°C'}</div>
          <div className="kpi-meta"><span>{termo.length} termostati</span></div>
        </div>
        <div className="kpi-card featured">
          <div className="kpi-top"><span className="kpi-label">Consumo stimato</span><span className="kpi-icon"><IconBolt size={17} /></span></div>
          <div className="kpi-value">{totW} W</div>
          <div className="kpi-meta"><span>stima in base ai dispositivi accesi</span></div>
        </div>
        <div className={'kpi-card' + (scattato ? ' alert' : '')}>
          <div className="kpi-top"><span className="kpi-label">Sicurezza</span><span className={'kpi-icon ' + (scattato ? 'danger' : 'emerald')}><IconShield size={17} /></span></div>
          <div className="kpi-value">{ALLARME[allarme].label}</div>
          <div className="kpi-meta"><span>{aperti} {aperti === 1 ? 'sensore aperto' : 'sensori aperti'}</span></div>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head"><div className="panel-title-group"><h3>Scene rapide</h3><span className="panel-subtitle">Un tocco per cambiare l’atmosfera della casa</span></div></div>
        <div className="scene-grid">
          {SCENE.map((s) => (
            <button key={s.id} className="scene-btn" onClick={() => onScena(s)}>
              <span className="scene-name"><IconPlay size={14} /> {s.nome}</span>
              <span className="scene-desc">{s.desc}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head"><div className="panel-title-group"><h3>Consumo istantaneo</h3><span className="panel-subtitle">Ultime rilevazioni (stima simulata)</span></div></div>
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={serie}>
              <defs>
                <linearGradient id="gw" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="t" hide />
              <YAxis stroke="var(--chart-axis)" tickLine={false} axisLine={false} width={44} unit=" W" />
              <Tooltip content={<PowerTooltip />} />
              <Area type="monotone" dataKey="w" stroke="#2563eb" strokeWidth={2} fill="url(#gw)" isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </section>
        <section className="panel">
          <div className="panel-head"><div className="panel-title-group"><h3>Ultimi eventi</h3><span className="panel-subtitle">Registro attività</span></div></div>
          {log.length === 0 ? <p className="page-subtitle">Nessun evento.</p> : (
            <ul className="log-list">
              {log.slice(0, 7).map((l) => (<li key={l.id}><span className="date-text">{l.ts}</span><span>{l.msg}</span></li>))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}

/* ---------- Dispositivi ---------- */
function Dispositivi({ devices, setDevices, aggiorna, rimuovi, addLog, remoto }) {
  const [f, setF] = useState({ nome: '', stanza: '', tipo: 'luce' })
  const stanze = [...new Set(devices.map((d) => d.stanza))]

  const aggiungi = (e) => {
    e.preventDefault()
    const nome = f.nome.trim(), stanza = f.stanza.trim()
    if (!nome || !stanza) return
    const base = { id: uid(), nome, stanza, tipo: f.tipo, on: false, valore: f.tipo === 'termostato' ? 20 : f.tipo === 'presa' ? 100 : f.tipo === 'tapparella' ? 0 : 100 }
    if (f.tipo === 'termostato') base.temp = 19
    if (f.tipo === 'serratura') base.on = true
    setDevices([...devices, base])
    addLog(`Aggiunto dispositivo “${nome}” in ${stanza}`)
    setF({ nome: '', stanza: f.stanza, tipo: f.tipo })
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-title">Dispositivi per stanza</h2>
          <p className="page-subtitle">Accendi, regola e aggiungi i dispositivi della casa.</p>
        </div>
      </div>

      {remoto && <div className="ha-note">Stai vedendo i dispositivi di Home Assistant. Per aggiungerne o rimuoverli usa Home Assistant.</div>}
      {!remoto && <form className="panel form-stack" onSubmit={aggiungi}>
        <div className="panel-title-group"><h3>Nuovo dispositivo</h3></div>
        <div className="form-row">
          <label className="field grow">Nome<input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} placeholder="es. Lampada scrivania" required /></label>
          <label className="field">Stanza<input list="stanze" value={f.stanza} onChange={(e) => setF({ ...f, stanza: e.target.value })} placeholder="es. Studio" required /></label>
          <datalist id="stanze">{stanze.map((s) => <option key={s} value={s} />)}</datalist>
          <label className="field">Tipo
            <select value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })}>
              {Object.entries(TIPI).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </label>
          <button className="btn-primary" type="submit"><IconPlus /> Aggiungi</button>
        </div>
      </form>}

      {devices.length === 0 && <p className="page-subtitle">Nessun dispositivo. Aggiungine uno qui sopra.</p>}
      {stanze.map((s) => (
        <section key={s} className="panel">
          <div className="panel-head"><div className="panel-title-group"><h3>{s}</h3><span className="panel-subtitle">{devices.filter((d) => d.stanza === s).length} dispositivi</span></div></div>
          <div className="device-grid">
            {devices.filter((d) => d.stanza === s).map((d) => (<DeviceCard key={d.id} d={d} onChange={aggiorna} onRemove={remoto ? undefined : rimuovi} />))}
          </div>
        </section>
      ))}
    </>
  )
}

/* ---------- Clima ---------- */
function Clima({ devices, aggiorna }) {
  const termo = devices.filter((d) => d.tipo === 'termostato')
  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-title">Clima</h2>
          <p className="page-subtitle">Temperatura attuale e obiettivo per ogni stanza.</p>
        </div>
      </div>
      {termo.length === 0 ? <p className="page-subtitle">Nessun termostato configurato. Aggiungilo dalla sezione Dispositivi.</p> : (
        <div className="device-grid wide">
          {termo.map((d) => (
            <div key={d.id} className={'device-card thermo' + (d.on ? ' on' : '')}>
              <div className="device-top"><span className="device-name">{d.stanza}</span><Interruttore on={d.on} onChange={(on) => aggiorna(d.id, { on })} label={'Termostato ' + d.stanza} /></div>
              <div className="thermo-big">{d.temp.toFixed(1)}<small>°C</small></div>
              <div className="device-state">
                {!d.on ? 'Spento' : d.temp < d.valore ? `In riscaldamento verso ${d.valore.toFixed(1)}°C` : `Temperatura raggiunta (${d.valore.toFixed(1)}°C)`}
              </div>
              <div className="thermo-ctl">
                <button type="button" className="btn-secondary" onClick={() => aggiorna(d.id, { valore: Math.max(10, d.valore - 0.5) })}>−</button>
                <strong>{d.valore.toFixed(1)}°</strong>
                <button type="button" className="btn-secondary" onClick={() => aggiorna(d.id, { valore: Math.min(30, d.valore + 0.5) })}>+</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* ---------- Sicurezza ---------- */
function Sicurezza({ sensori, toggleSensore, allarme, setAllarme, scattato, log, remoto, alarmHa }) {
  const [codice, setCodice] = useState('')
  const [errAllarme, setErrAllarme] = useState('')
  const imposta = async (k) => {
    const err = await setAllarme(k, codice)
    setErrAllarme(err || '')
    if (!err) setCodice('')
  }
  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-title">Sicurezza</h2>
          <p className="page-subtitle">Allarme, sensori di porte e finestre, registro eventi.</p>
        </div>
      </div>

      {scattato && <div className="alarm-banner" role="alert"><IconAlert /> Allarme attivo: un sensore è aperto con impianto {ALLARME[allarme].label.toLowerCase()}.</div>}

      <section className="panel">
        <div className="panel-head"><div className="panel-title-group"><h3>Stato impianto</h3><span className="panel-subtitle">{alarmHa ? 'Centrale allarme di Home Assistant' : '“Notte” controlla solo porte e finestre, “Inserito” anche il movimento'}</span></div></div>
        {alarmHa?.codeFormat && (
          <label className="field" style={{ maxWidth: 240, marginBottom: 12 }}>Codice allarme
            <input type="password" autoComplete="off" inputMode={alarmHa.codeFormat === 'number' ? 'numeric' : 'text'} value={codice} onChange={(e) => setCodice(e.target.value)} placeholder="Richiesto per i comandi" />
          </label>
        )}
        <div className="segmented">
          {Object.entries(ALLARME).map(([k, v]) => (
            <button key={k} className={allarme === k ? 'active' : ''} onClick={() => imposta(k)}>{v.label}</button>
          ))}
        </div>
        {errAllarme && <div className="alarm-banner" role="alert" style={{ marginTop: 12 }}><IconAlert /> {errAllarme}</div>}
      </section>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head"><div className="panel-title-group"><h3>Sensori</h3><span className="panel-subtitle">{remoto ? 'Sensori letti da Home Assistant' : 'Clicca per simulare apertura o rilevamento'}</span></div></div>
          <ul className="log-list sensori">
            {sensori.length === 0 && <li>Nessun sensore di porte, finestre o movimento trovato.</li>}
            {sensori.map((s) => (
              <li key={s.id}>
                <span>{s.nome}</span>
                <button className={'status-pill ' + (s.aperto ? 'late' : 'ok')} disabled={remoto} onClick={() => toggleSensore(s.id)}>
                  {s.tipo === 'movimento' ? (s.aperto ? 'Movimento' : 'Nessun movimento') : s.aperto ? 'Aperto' : 'Chiuso'}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel">
          <div className="panel-head"><div className="panel-title-group"><h3>Registro eventi</h3></div></div>
          {log.length === 0 ? <p className="page-subtitle">Nessun evento.</p> : (
            <ul className="log-list">
              {log.slice(0, 15).map((l) => (<li key={l.id}><span className="date-text">{l.ts}</span><span>{l.msg}</span></li>))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}

/* ---------- Automazioni ---------- */
function Automazioni({ automazioni, setAutomazioni, onScena }) {
  const [f, setF] = useState({ ora: '08:00', scena: SCENE[0].id })
  const aggiungi = (e) => {
    e.preventDefault()
    setAutomazioni([...automazioni, { id: uid(), ora: f.ora, scena: f.scena, attiva: true, last: '' }])
  }
  const ordinate = [...automazioni].sort((a, b) => a.ora.localeCompare(b.ora))
  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-title">Scene e automazioni</h2>
          <p className="page-subtitle">Le automazioni orarie scattano mentre l’app è aperta.</p>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head"><div className="panel-title-group"><h3>Scene</h3></div></div>
        <div className="scene-grid">
          {SCENE.map((s) => (
            <button key={s.id} className="scene-btn" onClick={() => onScena(s)}>
              <span className="scene-name"><IconPlay size={14} /> {s.nome}</span>
              <span className="scene-desc">{s.desc}</span>
            </button>
          ))}
        </div>
      </section>

      <form className="panel form-stack" onSubmit={aggiungi}>
        <div className="panel-title-group"><h3>Nuova automazione oraria</h3></div>
        <div className="form-row">
          <label className="field">Ora<input type="time" value={f.ora} onChange={(e) => setF({ ...f, ora: e.target.value })} required /></label>
          <label className="field grow">Scena
            <select value={f.scena} onChange={(e) => setF({ ...f, scena: e.target.value })}>
              {SCENE.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
            </select>
          </label>
          <button className="btn-primary" type="submit"><IconPlus /> Aggiungi</button>
        </div>
      </form>

      <section className="panel">
        <div className="panel-head"><div className="panel-title-group"><h3>Automazioni attive</h3></div></div>
        {ordinate.length === 0 ? <p className="page-subtitle">Nessuna automazione.</p> : (
          <ul className="deadline-list">
            {ordinate.map((a) => (
              <li key={a.id} className={'deadline-item' + (a.attiva ? '' : ' done')}>
                <div className="deadline-main"><IconClock /><span className="deadline-title">Alle {a.ora} → {SCENE.find((s) => s.id === a.scena)?.nome}</span></div>
                <div className="deadline-right">
                  <Interruttore on={a.attiva} onChange={(attiva) => setAutomazioni(automazioni.map((x) => (x.id === a.id ? { ...x, attiva } : x)))} label="Attiva automazione" />
                  <button className="btn-ghost-danger" onClick={() => setAutomazioni(automazioni.filter((x) => x.id !== a.id))} aria-label="Elimina automazione"><IconTrash /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

/* ---------- Home Assistant ---------- */
function HomeAssistant({ cfg, save, ha }) {
  const [f, setF] = useState({ url: cfg.url, token: cfg.token })
  const connetti = (e) => {
    e.preventDefault()
    save({ url: f.url.trim().replace(/\/+$/, ''), token: f.token.trim() || cfg.token, enabled: true })
    setF({ ...f, token: '' })
  }
  const stato = {
    off: { label: 'Non collegato', cls: 'neutral' },
    connecting: { label: 'Connessione…', cls: 'soon' },
    ok: { label: 'Collegato', cls: 'ok' },
    error: { label: 'Errore', cls: 'late' },
  }[ha.status]
  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-title">Home Assistant</h2>
          <p className="page-subtitle">Controlla i dispositivi reali della tua casa dall’app.</p>
        </div>
        <span className={'status-pill ' + stato.cls}>{stato.label}</span>
      </div>

      <form className="panel form-stack" onSubmit={connetti}>
        <div className="panel-title-group"><h3>Collegamento</h3><span className="panel-subtitle">Indirizzo del tuo Home Assistant e token di accesso</span></div>
        <label className="field">Indirizzo
          <input value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="http://homeassistant.local:8123" required />
        </label>
        <label className="field">Token di accesso di lunga durata
          <input type="password" autoComplete="off" value={f.token} onChange={(e) => setF({ ...f, token: e.target.value })} placeholder={cfg.token ? 'Token salvato: lascia vuoto per mantenerlo' : 'Incolla qui il token'} required={!cfg.token} />
        </label>
        <div className="form-row">
          <button className="btn-primary" type="submit">{cfg.enabled ? 'Aggiorna e riconnetti' : 'Connetti'}</button>
          {cfg.enabled && <button type="button" className="btn-secondary" onClick={() => save({ ...cfg, enabled: false })}>Disconnetti</button>}
        </div>
        {ha.error && <div className="alarm-banner" role="alert"><IconAlert /> {ha.error}</div>}
        {ha.status === 'ok' && <p className="page-subtitle">Collegato ({ha.live ? 'aggiornamenti in tempo reale' : 'aggiornamento ogni 5 secondi'}): {ha.count} entità lette, di cui {ha.devices.length} dispositivi e {ha.sensori.length} sensori mostrati nell’app.{ha.alarm ? ' Centrale allarme trovata.' : ''}</p>}
      </form>

      <section className="panel">
        <div className="panel-title-group"><h3>Come ottenere il token</h3></div>
        <ol className="ha-steps">
          <li>Apri Home Assistant e clicca sul tuo nome in basso a sinistra (Profilo).</li>
          <li>Vai nella scheda <b>Sicurezza</b>, in fondo a “Token di accesso di lunga durata”.</li>
          <li>Premi <b>Crea token</b>, dagli un nome (es. CasaSmart) e copialo qui sopra.</li>
        </ol>
        <p className="page-subtitle">Sono supportati luci, interruttori, termostati, tapparelle, serrature e sensori binari di porte, finestre e movimento. {tokenCifrato() ? 'Il token è cifrato con il tuo account Windows e salvato solo in questo computer.' : 'Attenzione: nel browser il token è salvato in chiaro; nell’app installata viene cifrato.'}</p>
      </section>
    </>
  )
}

/* ---------- App ---------- */
export default function App() {
  const [tab, setTab] = useState('dash')
  const [theme, setTheme] = useStored('gc_theme', 'light')
  const [devices, setDevices] = useStored('dm_devices', DEVICES_INIT)
  const [sensori, setSensori] = useStored('dm_sensori', SENSORI_INIT)
  const [allarme, setAllarme] = useStored('dm_allarme', 'disinserito')
  const [automazioni, setAutomazioni] = useStored('dm_auto', AUTO_INIT)
  const [log, setLog] = useStored('dm_log', [])
  const { cfg: haCfg, save: salvaHa } = useHaConfig()
  const ha = useHomeAssistant(haCfg)
  const remoto = ha.connected
  const devs = remoto ? ha.devices : devices
  const sens = remoto ? ha.sensori : sensori

  useEffect(() => { document.documentElement.setAttribute('data-theme', theme) }, [theme])

  const addLog = useCallback((msg) => {
    setLog((l) => [{ id: uid(), ts: new Date().toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }), msg }, ...l].slice(0, 60))
  }, [setLog])

  const aggiorna = (id, patch) => {
    if (remoto) {
      const d = ha.devices.find((x) => x.id === id)
      if (d) ha.apply(d, patch)
      return
    }
    setDevices((ds) => ds.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  }
  const rimuovi = (id) => setDevices((ds) => ds.filter((d) => d.id !== id))

  const onScena = useCallback((scena, auto = false) => {
    if (remoto) {
      const prossimi = applicaScena(ha.devices, scena)
      prossimi.forEach((n, i) => {
        const o = ha.devices[i]
        const patch = {}
        if (n.on !== o.on) patch.on = n.on
        if (n.valore !== o.valore && ['luce', 'tapparella', 'termostato'].includes(n.tipo)) patch.valore = n.valore
        if (Object.keys(patch).length) ha.apply(o, patch)
      })
    } else {
      setDevices((ds) => applicaScena(ds, scena))
    }
    if (scena.allarme) {
      if (remoto && ha.alarm) {
        if (!ha.alarm.codeFormat) ha.setAlarm(scena.allarme)
        else addLog('Allarme non modificato: la centrale richiede il codice')
      } else {
        setAllarme(scena.allarme)
      }
    }
    addLog(`${auto ? 'Automazione: ' : ''}scena “${scena.nome}” attivata`)
  }, [remoto, ha, setDevices, setAllarme, addLog])

  const toggleSensore = (id) => {
    const s = sensori.find((x) => x.id === id)
    setSensori(sensori.map((x) => (x.id === id ? { ...x, aperto: !x.aperto } : x)))
    addLog(`${s.nome}: ${s.tipo === 'movimento' ? (s.aperto ? 'nessun movimento' : 'movimento rilevato') : s.aperto ? 'chiuso' : 'aperto'}`)
  }

  const allarmeEff = remoto && ha.alarm ? ha.alarm.mode : allarme
  const scattato = remoto && ha.alarm
    ? ha.alarm.triggered
    : allarmeEff !== 'disinserito' && sens.some((s) => s.aperto && (allarmeEff === 'inserito' || s.tipo !== 'movimento'))

  const cambiaAllarme = async (a, codice) => {
    if (remoto && ha.alarm) {
      const err = await ha.setAlarm(a, codice)
      addLog(err ? `Allarme: comando non riuscito (${ALLARME[a].label})` : `Allarme: ${ALLARME[a].label}`)
      return err
    }
    setAllarme(a)
    addLog(`Allarme: ${ALLARME[a].label}`)
    return null
  }

  /* simulazione temperatura */
  useEffect(() => {
    const iv = setInterval(() => {
      setDevices((ds) => ds.map((d) => {
        if (d.tipo !== 'termostato') return d
        const t = d.on && d.temp < d.valore ? d.temp + 0.1 : d.temp > 16 ? d.temp - 0.03 : d.temp
        return { ...d, temp: Math.round(t * 100) / 100 }
      }))
    }, 6000)
    return () => clearInterval(iv)
  }, [setDevices])

  /* esecuzione automazioni orarie */
  useEffect(() => {
    const controlla = () => {
      const adesso = ora(), chiave = giorno() + ' ' + adesso
      const da = automazioni.filter((a) => a.attiva && a.ora === adesso && a.last !== chiave)
      if (!da.length) return
      setAutomazioni((as) => as.map((a) => (da.some((x) => x.id === a.id) ? { ...a, last: chiave } : a)))
      da.forEach((a) => { const s = SCENE.find((x) => x.id === a.scena); if (s) onScena(s, true) })
    }
    controlla()
    const iv = setInterval(controlla, 15000)
    return () => clearInterval(iv)
  }, [automazioni, setAutomazioni, onScena])

  const tabs = [
    { key: 'dash', label: 'Panoramica', icon: <IconDashboard /> },
    { key: 'dispositivi', label: 'Dispositivi', icon: <IconBulb />, badge: devices.length || null },
    { key: 'clima', label: 'Clima', icon: <IconThermo /> },
    { key: 'sicurezza', label: 'Sicurezza', icon: <IconShield />, badge: scattato ? '!' : null, danger: scattato },
    { key: 'ha', label: 'Home Assistant', icon: <IconBolt />, badge: remoto ? '●' : null },
    { key: 'auto', label: 'Automazioni', icon: <IconClock />, badge: automazioni.filter((a) => a.attiva).length || null },
  ]

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark"><IconHome size={20} /></div>
            <div className="brand-text"><h1>CasaSmart</h1><span>{remoto ? 'Home Assistant collegato' : 'Gestione domotica'}</span></div>
          </div>
          <div className="topbar-controls">
            <nav className="nav-pills" aria-label="Navigazione principale">
              {tabs.map((t) => (
                <button key={t.key} className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
                  {t.icon}<span>{t.label}</span>
                  {t.badge ? <span className={'nav-badge' + (t.danger ? ' danger' : '')}>{t.badge}</span> : null}
                </button>
              ))}
            </nav>
            <button className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title={theme === 'dark' ? 'Tema chiaro' : 'Tema scuro'} aria-label="Cambia tema">
              {theme === 'dark' ? <IconSun /> : <IconMoon />}
            </button>
          </div>
        </div>
      </header>

      <main className="app-main" key={tab}>
        {tab === 'dash' && <Dashboard devices={devs} sensori={sens} allarme={allarmeEff} scattato={scattato} log={log} onScena={onScena} onNavigate={setTab} />}
        {tab === 'dispositivi' && <Dispositivi devices={devs} setDevices={setDevices} aggiorna={aggiorna} rimuovi={rimuovi} addLog={addLog} remoto={remoto} />}
        {tab === 'clima' && <Clima devices={devs} aggiorna={aggiorna} />}
        {tab === 'sicurezza' && <Sicurezza remoto={remoto} alarmHa={remoto ? ha.alarm : null} sensori={sens} toggleSensore={toggleSensore} allarme={allarmeEff} setAllarme={cambiaAllarme} scattato={scattato} log={log} />}
        {tab === 'ha' && <HomeAssistant cfg={haCfg} save={salvaHa} ha={ha} />}
        {tab === 'auto' && <Automazioni automazioni={automazioni} setAutomazioni={setAutomazioni} onScena={onScena} />}
      </main>
    </div>
  )
}
