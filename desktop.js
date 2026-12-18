const {app, BrowserWindow, Menu, Tray, Notification, screen, dialog} = require('electron');
const path = require('node:path');
const startOffice = require('./server');

const {providers,configure} = require('./hooks.cjs');
const mac = process.platform==='darwin';
const secret = require('node:crypto').randomBytes(32).toString('hex');
const demo = process.argv.includes('--demo');
const icon = path.join(__dirname, 'assets', mac?'office.png':'office.ico');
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

async function integration(id,enable) {
  const name = providers[id][0];
  const file = path.join(app.getPath('home'),'.'+id,'settings.json');
  const result = await dialog.showMessageBox(win,{
    type:'question',title:name,buttons:['Bekor qilish',enable?'Ulash':'Ajratish'],defaultId:0,cancelId:0,
    message: name + (enable ? ' hodisalari ulansinmi?' : ' hodisalari uzilsinmi?'),
    detail: file+' fayli yangilanadi. Mavjud faylning zaxira nusxasi saqlanadi. '+
      (enable?'Keyingi oynada ishonchli Node.js faylini tanlang. Hook barcha sessiyalarning xesh va vaqtlarini mahalliy saqlaydi.':'Ofis hooklari olib tashlanadi.')
  });
  if (result.response!==1) return;
  try {
    let node = process.execPath;
    if (enable) {
      const pick = await dialog.showOpenDialog(win,{title:mac?'Node.js (node)':'Node.js (node.exe)',
        defaultPath:mac?'/opt/homebrew/bin':'C:/Program Files/nodejs',properties:['openFile']});
      if (pick.canceled) return;
      node = pick.filePaths[0];
      if (path.basename(node).toLowerCase()!==(mac?'node':'node.exe')) throw Error('Node.js faylini tanlang.');
    }
    configure(app.getPath('home'),id,enable,node,path.join(app.isPackaged?path.join(process.resourcesPath,'app.asar.unpacked'):__dirname,'hooks.cjs'));
    dialog.showMessageBox(win,{message:name+' sozlamalari yangilandi. CLI’ni qayta oching.'});
  } catch {dialog.showErrorBox(name,'Sozlama saqlanmadi. CLI papkasi, fayl manzili va settings.json formatini tekshiring.');}
}

function menus() {
  const actions = [
    {label: normalBounds ? 'Katta oyna' : 'Mini rejim', accelerator:'CmdOrCtrl+M', click:toggleMini},
    {label:'Doim tepada', type:'checkbox', checked:pinned || !!normalBounds, enabled:!normalBounds,
      click:item => { pinned = item.checked; win.setAlwaysOnTop(pinned); menus(); }},
    {label:'Vazifa tugaganda xabar berish', type:'checkbox', checked:notify, enabled:!demo,
      click:item => { notify = item.checked; menus(); }},
    {label:'Tizim bilan ishga tushirish', type:'checkbox', enabled:app.isPackaged,
      checked:app.isPackaged && app.getLoginItemSettings().openAtLogin,
      click:item => { app.setLoginItemSettings({openAtLogin:item.checked}); menus(); }},
    {type:'separator'},
    {label:demo ? 'Jonli ofisga qaytish' : 'Demo rejimini ochish', click:() => {
      const args = process.argv.slice(1).filter(a => a !== '--demo');
      if (!demo) args.push('--demo');
      app.relaunch({args});
      app.quit();
    }},
    {label:'Yashirish', accelerator:'CmdOrCtrl+W', click:() => win.hide()},
    {label:'Chiqish', accelerator:'CmdOrCtrl+Q', click:() => app.quit()}
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {label:'Ofis', submenu:actions},
    {label:'AI ulash',enabled:!demo,submenu:Object.entries(providers).map(([id,[label]])=>({
      label,submenu:[{label:'Ulash',click:()=>integration(id,true)},{label:'Ajratish',click:()=>integration(id,false)}]
    }))},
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
  win.webContents.session.webRequest.onBeforeSendHeaders((details,done)=>{
    if (!details.url.startsWith(url+'/')) return done({cancel:true});
    details.requestHeaders['X-Office-Secret']=secret;
    done({requestHeaders:details.requestHeaders});
  });
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',e=>e.preventDefault());
  win.webContents.session.setPermissionRequestHandler((_,__,respond)=>respond(false));
  win.on('close',e=>{ if (!quitting) { e.preventDefault(); win.hide(); } });
  const trayIcon = mac ? require('electron').nativeImage.createFromPath(icon).resize({width:18,height:18}) : icon;
  tray = new Tray(trayIcon);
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
  app.on('activate',show);
  app.setAppUserModelId('uz.agentoffice.desktop');
  app.on('second-instance',show);
  app.on('before-quit',()=>{ quitting=true; stop?.(); tray?.destroy(); });
  app.whenReady().then(()=>{
    stop = startOffice({secret,directory:app.getPath('userData'),onState,ready});
  });
}
