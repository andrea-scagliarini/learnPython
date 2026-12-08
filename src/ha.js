import { useCallback, useEffect, useRef, useState } from 'react'

const MODI_ALLARME = {
  disarmed: 'disinserito',
  armed_home: 'notte', armed_night: 'notte',
  armed_away: 'inserito', armed_vacation: 'inserito', armed_custom_bypass: 'inserito',
  arming: 'inserito', pending: 'inserito', triggered: 'inserito',
}

const SENSOR_CLASS = {
  door: 'porta', garage_door: 'porta', window: 'finestra', opening: 'finestra',
  motion: 'movimento', occupancy: 'movimento', presence: 'movimento',
}

/* Richiesta REST a Home Assistant: da Electron passa dal processo principale, dal browser è un fetch diretto. */
export async function haRequest(cfg, method, path, body) {
  const baseUrl = cfg.url.trim().replace(/\/+$/, '')
  if (window.haBridge) return window.haBridge.request({ baseUrl, token: cfg.token.trim(), method, path, body })
  try {
    const res = await fetch(baseUrl + path, {
      method,
      headers: { Authorization: `Bearer ${cfg.token.trim()}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { ok: res.ok, status: res.status, text: await res.text() }
  } catch (e) {
    return { ok: false, status: 0, text: String(e.message || e) }
  }
}

function erroreLeggibile(r) {
  if (r.status === 401) return 'Token non valido o scaduto.'
  if (r.status === 0) return 'Impossibile raggiungere Home Assistant. Controlla l’indirizzo e che sia acceso.'
  return `Home Assistant ha risposto con errore ${r.status}.`
}

/* Converte le entità di Home Assistant nel modello dispositivi/sensori dell'app. */
export function mapStates(states, areas) {
  const devices = []
  const sensori = []
  let alarm = null
  for (const s of states) {
    const id = s.entity_id
    const domain = id.split('.')[0]
    const a = s.attributes || {}
    const base = { id, nome: a.friendly_name || id, stanza: areas[id] || 'Casa' }
    if (domain === 'light') {
      devices.push({ ...base, tipo: 'luce', on: s.state === 'on', valore: a.brightness != null ? Math.max(5, Math.round(a.brightness / 2.55)) : 100 })
    } else if (domain === 'switch') {
      devices.push({ ...base, tipo: 'presa', on: s.state === 'on', valore: 0 })
    } else if (domain === 'climate') {
      devices.push({ ...base, tipo: 'termostato', on: s.state !== 'off' && s.state !== 'unavailable', valore: a.temperature ?? 20, temp: a.current_temperature ?? a.temperature ?? 20 })
    } else if (domain === 'cover') {
      const on = s.state === 'open' || s.state === 'opening'
      devices.push({ ...base, tipo: 'tapparella', on, valore: a.current_position ?? (on ? 100 : 0) })
    } else if (domain === 'lock') {
      devices.push({ ...base, tipo: 'serratura', on: s.state === 'locked', valore: 0 })
    } else if (domain === 'alarm_control_panel' && !alarm) {
      alarm = {
        id,
        mode: MODI_ALLARME[s.state] || 'disinserito',
        triggered: s.state === 'triggered',
        codeFormat: a.code_format || null,
        features: a.supported_features || 0,
      }
    } else if (domain === 'binary_sensor' && SENSOR_CLASS[a.device_class]) {
      sensori.push({ ...base, tipo: SENSOR_CLASS[a.device_class], aperto: s.state === 'on' })
    }
  }
  devices.sort((x, y) => x.stanza.localeCompare(y.stanza) || x.nome.localeCompare(y.nome))
  return { devices, sensori, alarm }
}

async function applicaPatch(cfg, d, patch) {
  const call = (domain, service, data = {}) =>
    haRequest(cfg, 'POST', `/api/services/${domain}/${service}`, { entity_id: d.id, ...data })
  const risultati = []
  switch (d.tipo) {
    case 'luce':
      if (patch.on === false) risultati.push(await call('light', 'turn_off'))
      else if (patch.on === true || patch.valore !== undefined)
        risultati.push(await call('light', 'turn_on', patch.valore !== undefined ? { brightness_pct: patch.valore } : {}))
      break
    case 'presa':
      risultati.push(await call('switch', patch.on ? 'turn_on' : 'turn_off'))
      break
    case 'termostato':
      if (patch.on !== undefined) risultati.push(await call('climate', patch.on ? 'turn_on' : 'turn_off'))
      if (patch.valore !== undefined) risultati.push(await call('climate', 'set_temperature', { temperature: patch.valore }))
      break
    case 'tapparella':
      if (patch.valore !== undefined && patch.on !== false) risultati.push(await call('cover', 'set_cover_position', { position: patch.valore }))
      else if (patch.on !== undefined) risultati.push(await call('cover', patch.on ? 'open_cover' : 'close_cover'))
      break
    case 'serratura':
      risultati.push(await call('lock', patch.on ? 'lock' : 'unlock'))
      break
  }
  return risultati.find((r) => !r.ok) || null
}

const TEMPLATE_AREE =
  '{% set ns = namespace(m={}) %}{% for s in states %}{% set a = area_name(s.entity_id) %}{% if a %}{% set ns.m = dict(ns.m, **{s.entity_id: a}) %}{% endif %}{% endfor %}{{ ns.m | tojson }}'

export function useHomeAssistant(cfg) {
  const attivo = Boolean(cfg.enabled && cfg.url.trim() && cfg.token.trim())
  const [states, setStates] = useState([])
  const [areas, setAreas] = useState({})
  const [error, setError] = useState('')
  const [live, setLive] = useState(false)
  const liveRef = useRef(false)
  const { url, token } = cfg

  const poll = useCallback(async () => {
    const r = await haRequest({ url, token }, 'GET', '/api/states')
    if (!r.ok) {
      setError(erroreLeggibile(r))
      return
    }
    try {
      setStates(JSON.parse(r.text))
      setError('')
    } catch {
      setError('Risposta non valida: l’indirizzo è davvero quello di Home Assistant?')
    }
  }, [url, token])

  /* Lettura via REST all'avvio, poi ogni 5 secondi solo se il tempo reale non è attivo; aree una volta sola. */
  useEffect(() => {
    if (!attivo) return undefined
    const t0 = setTimeout(poll, 0)
    const iv = setInterval(() => { if (!liveRef.current) poll() }, 5000)
    haRequest({ url, token }, 'POST', '/api/template', { template: TEMPLATE_AREE }).then((r) => {
      if (!r.ok) return
      try { setAreas(JSON.parse(r.text)) } catch { /* aree non disponibili */ }
    })
    return () => { clearTimeout(t0); clearInterval(iv) }
  }, [attivo, poll, url, token])

  /* Aggiornamenti in tempo reale via WebSocket (evento state_changed). */
  useEffect(() => {
    if (!attivo) return undefined
    const wsUrl = url.trim().replace(/\/+$/, '').replace(/^http/, 'ws') + '/api/websocket'
    let sock = null
    let chiuso = false
    let retry = null
    let flush = null
    let buf = new Map()

    const applica = () => {
      flush = null
      const m = buf
      buf = new Map()
      setStates((prev) => {
        const idx = new Map(prev.map((x) => [x.entity_id, x]))
        m.forEach((v, k) => { if (v) idx.set(k, v); else idx.delete(k) })
        return [...idx.values()]
      })
    }

    const connetti = () => {
      let ws
      try { ws = new WebSocket(wsUrl) } catch { retry = setTimeout(connetti, 5000); return }
      sock = ws
      ws.onmessage = (ev) => {
        let m
        try { m = JSON.parse(ev.data) } catch { return }
        if (m.type === 'auth_required') {
          ws.send(JSON.stringify({ type: 'auth', access_token: token.trim() }))
        } else if (m.type === 'auth_ok') {
          ws.send(JSON.stringify({ id: 1, type: 'subscribe_events', event_type: 'state_changed' }))
          ws.send(JSON.stringify({ id: 2, type: 'get_states' }))
        } else if (m.type === 'auth_invalid') {
          chiuso = true
          setError('Token non valido o scaduto.')
          ws.close()
        } else if (m.type === 'result' && m.id === 2 && m.success) {
          setStates(m.result)
          liveRef.current = true
          setLive(true)
          setError('')
        } else if (m.type === 'event' && m.event?.data?.entity_id) {
          buf.set(m.event.data.entity_id, m.event.data.new_state)
          if (!flush) flush = setTimeout(applica, 400)
        }
      }
      ws.onclose = () => {
        liveRef.current = false
        setLive(false)
        if (!chiuso) retry = setTimeout(connetti, 5000)
      }
      ws.onerror = () => {}
    }
    connetti()

    return () => {
      chiuso = true
      liveRef.current = false
      clearTimeout(retry)
      clearTimeout(flush)
      if (sock) sock.close()
    }
  }, [attivo, url, token])

  const apply = useCallback(async (d, patch) => {
    const fallita = await applicaPatch({ url, token }, d, patch)
    if (fallita) setError(erroreLeggibile(fallita))
    if (!liveRef.current) await poll()
  }, [url, token, poll])

  const { devices, sensori, alarm } = attivo ? mapStates(states, areas) : { devices: [], sensori: [], alarm: null }
  const status = !attivo ? 'off' : error ? 'error' : states.length ? 'ok' : 'connecting'

  /* Comanda la centrale allarme di Home Assistant. Restituisce un messaggio d'errore o null. */
  const setAlarm = async (modo, codice) => {
    if (!alarm) return 'Nessuna centrale allarme in Home Assistant.'
    const f = alarm.features
    let service = 'alarm_arm_away'
    if (modo === 'disinserito') service = 'alarm_disarm'
    else if (modo === 'notte') service = f & 4 ? 'alarm_arm_night' : 'alarm_arm_home'
    else service = f & 2 ? 'alarm_arm_away' : 'alarm_arm_home'
    const r = await haRequest({ url, token }, 'POST', `/api/services/alarm_control_panel/${service}`, {
      entity_id: alarm.id,
      ...(codice ? { code: codice } : {}),
    })
    if (!liveRef.current) await poll()
    if (r.ok) return null
    return r.status === 0 || r.status === 401 ? erroreLeggibile(r) : 'Comando rifiutato: controlla il codice dell’allarme.'
  }

  return { status, error, devices, sensori, alarm, live, connected: status === 'ok', apply, setAlarm, count: states.length }
}

/* ---------- configurazione con token cifrato (Electron safeStorage) ---------- */
const KEY = 'ha_cfg'
const TKEY = 'ha_token_enc'
const leggi = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} }
}
const scrivi = (c) => {
  try { localStorage.setItem(KEY, JSON.stringify(c)) } catch { /* quota */ }
}

export const tokenCifrato = () => Boolean(window.haBridge?.encrypt)

export function useHaConfig() {
  const [cfg, setCfg] = useState(() => {
    const c = leggi()
    return { url: c.url || '', enabled: Boolean(c.enabled), token: window.haBridge?.encrypt ? '' : c.token || '' }
  })

  useEffect(() => {
    const b = window.haBridge
    if (!b?.encrypt) return undefined
    let vivo = true
    ;(async () => {
      const c = leggi()
      const enc = localStorage.getItem(TKEY)
      let tok = ''
      if (enc) {
        tok = (await b.decrypt(enc)) || ''
      } else if (c.token) {
        /* migrazione: il token era salvato in chiaro */
        tok = c.token
        const e = await b.encrypt(tok)
        if (e) {
          localStorage.setItem(TKEY, e)
          delete c.token
          scrivi(c)
        }
      }
      if (vivo && tok) setCfg((x) => ({ ...x, token: tok }))
    })()
    return () => { vivo = false }
  }, [])

  const save = useCallback(async (next) => {
    setCfg(next)
    const toStore = { url: next.url, enabled: next.enabled }
    const b = window.haBridge
    if (b?.encrypt && next.token) {
      const e = await b.encrypt(next.token)
      if (e) {
        localStorage.setItem(TKEY, e)
        localStorage.removeItem('ha_token_plain')
      } else {
        toStore.token = next.token /* cifratura non disponibile su questo sistema */
      }
    } else if (!b?.encrypt) {
      toStore.token = next.token
    }
    scrivi(toStore)
  }, [])

  return { cfg, save }
}
