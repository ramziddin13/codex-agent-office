const {app, BrowserWindow, Menu, Tray, Notification, screen, dialog} = require('electron');
const path = require('node:path');
const startOffice = require('./server');

const demo = process.argv.includes('--demo');
const icon = path.join(__dirname, 'assets', 'office.ico');
let win, tray, stop, normalBounds, previous = [];
let quitting = false, pinned = false, notify = true;

function show() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function toggleMini() {
  show();
  if (win.isFullScreen()) win.setFullScreen(false);
  if (win.isMaximized()) win.unmaximize();
  if (!normalBounds) {
    normalBounds = win.getBounds();
    const area = screen.getDisplayMatching(normalBounds).workArea;
    win.setMinimumSize(320, 180);
    win.setContentSize(480, 239);
    const [w,h] = win.getSize();
    win.setPosition(area.x + area.width - w - 16, area.y + area.height - h - 16);
    win.setResizable(false);
  } else {
    win.setResizable(true);
    win.setMinimumSize(700, 510);
    win.setBounds(normalBounds);
    normalBounds = null;
  }
  win.setAlwaysOnTop(pinned || !!normalBounds);
  menus();
}

function menus() {
  const actions = [
    {label: normalBounds ? 'Katta oyna' : 'Mini rejim', accelerator:'Ctrl+M', click:toggleMini},
    {label:'Doim tepada', type:'checkbox', checked:pinned || !!normalBounds, enabled:!normalBounds,
      click:item => { pinned = item.checked; win.setAlwaysOnTop(pinned); menus(); }},
    {label:'Vazifa tugaganda xabar berish', type:'checkbox', checked:notify, enabled:!demo,
      click:item => { notify = item.checked; menus(); }},
    {label:'Windows bilan ishga tushirish', type:'checkbox', enabled:app.isPackaged,
      checked:app.isPackaged && app.getLoginItemSettings().openAtLogin,
      click:item => { app.setLoginItemSettings({openAtLogin:item.checked}); menus(); }},
    {type:'separator'},
    {label:demo ? 'Jonli ofisga qaytish' : 'Demo rejimini ochish', click:() => {
      const args = process.argv.slice(1).filter(a => a !== '--demo');
      if (!demo) args.push('--demo');
      app.relaunch({args});
      app.quit();
    }},
    {label:'Yashirish', accelerator:'Ctrl+W', click:() => win.hide()},
    {label:'Chiqish', accelerator:'Ctrl+Q', click:() => app.quit()}
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {label:'Ofis', submenu:actions},
    {label:actions[0].label,click:toggleMini}
  ]));
  tray.setContextMenu(Menu.buildFromTemplate([{label:'Ofisni ochish',click:show},...actions]));
}

function onState(state, reached) {
  const finished = state.seats.filter((s,i) => s && s.key === previous[i]?.key &&
    previous[i].busy && !s.busy && s.end);
  previous = state.seats;
  if (reached && win && !win.isVisible()) show();
  if (notify && finished.length && Notification.isSupported()) {
    const message = new Notification({title:'Vazifa tugadi', body:finished.map(s=>s.name).join(', '), icon});
    message.on('click',show);
    message.show();
  }
}

function ready(url) {
  const {width,height} = screen.getPrimaryDisplay().workAreaSize;
  win = new BrowserWindow({
    width:Math.min(width,1280), height:Math.min(height,870), minWidth:700, minHeight:510,
    show:false, icon, backgroundColor:'#101322',
    webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}
  });
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',e=>e.preventDefault());
  win.webContents.session.setPermissionRequestHandler((_,__,respond)=>respond(false));
  win.on('close',e=>{ if (!quitting) { e.preventDefault(); win.hide(); } });
  tray = new Tray(icon);
  tray.setToolTip('Agent Office');
  tray.on('click',show);
  menus();
  win.once('ready-to-show',show);
  win.loadURL(url+'/').catch(error=>{
    dialog.showErrorBox('Agent Office',error.message);
    app.quit();
  });
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.setAppUserModelId('uz.agentoffice.desktop');
  app.on('second-instance',show);
  app.on('before-quit',()=>{ quitting=true; stop?.(); tray?.destroy(); });
  app.whenReady().then(()=>{
    stop = startOffice({directory:app.getPath('userData'),onState,ready});
  });
}
