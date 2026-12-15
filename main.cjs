const { app, BrowserWindow, shell } = require('electron')
const path = require('path')
const isDev = !app.isPackaged
function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 920, minWidth: 900, minHeight: 620,
    backgroundColor: '#090d1c',
    title: 'Galaxy Chat',
    icon: path.join(__dirname, '../public/icon-512.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  })
  if (isDev) win.loadURL('http://localhost:5173')
  else win.loadFile(path.join(__dirname, '../dist/index.html'))
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' } })
}
app.whenReady().then(() => { createWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() }) })
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
