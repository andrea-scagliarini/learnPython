const { app, BrowserWindow, ipcMain, safeStorage } = require('electron')
const path = require('path')

/* Le richieste a Home Assistant passano dal processo principale: niente problemi di CORS. */
ipcMain.handle('ha:request', async (_event, { baseUrl, token, method = 'GET', path: apiPath, body }) => {
  let base
  try {
    base = new URL(baseUrl)
  } catch {
    return { ok: false, status: 0, text: 'URL non valido' }
  }
  if (!['http:', 'https:'].includes(base.protocol) || typeof apiPath !== 'string' || !apiPath.startsWith('/api/')) {
    return { ok: false, status: 0, text: 'Richiesta non consentita' }
  }
  try {
    const res = await fetch(new URL(apiPath, base), {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    })
    return { ok: res.ok, status: res.status, text: await res.text() }
  } catch (e) {
    return { ok: false, status: 0, text: String(e && e.message ? e.message : e) }
  }
})

/* Il token viene cifrato con le credenziali dell'utente Windows (DPAPI). */
ipcMain.handle('secret:encrypt', (_event, text) => {
  if (typeof text !== 'string' || !safeStorage.isEncryptionAvailable()) return null
  return safeStorage.encryptString(text).toString('base64')
})
ipcMain.handle('secret:decrypt', (_event, data) => {
  try {
    return safeStorage.decryptString(Buffer.from(String(data), 'base64'))
  } catch {
    return null
  }
})

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    title: 'CasaSmart',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  })
  const url = process.env.ELECTRON_START_URL
  if (url) win.loadURL(url)
  else win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
}

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && createWindow())
})
app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit())
