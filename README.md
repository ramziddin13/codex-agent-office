# Agentlar ofisi

Codex, Claude Code, Qwen Code va Gemini CLI vazifalarini kichik piksel ofisida kuzating. Agentlar ish boshlanganda kompyuter oldiga boradi, vazifa tugagach COWORK xonasiga qaytadi. Ular divanda uxlaydi, ba’zan qahva ichadi, o‘yin avtomatida o‘ynaydi yoki mushukni silaydi.

## Terminal orqali o‘rnatish

**Eng yangi versiya [Agent Office 2.0 Beta 1](https://github.com/ramziddin13/codex-agent-office/releases/tag/v2.0.0-beta.1)** · [Windows PowerShell](#windows-powershell) · [Mac Terminal](#mac-terminal)

| Tizim | To‘g‘ridan to‘g‘ri yuklash |
| --- | --- |
| Windows 10/11 x64 | [EXE o‘rnatuvchi](https://github.com/ramziddin13/codex-agent-office/releases/download/v2.0.0-beta.1/AgentOffice-Setup-2.0.0-beta.1.exe) |
| Mac Apple Silicon (M seriyasi) | [ARM64 disk tasviri](https://github.com/ramziddin13/codex-agent-office/releases/download/v2.0.0-beta.1/AgentOffice-2.0.0-beta.1-arm64.dmg) |
| Mac Intel | [x64 disk tasviri](https://github.com/ramziddin13/codex-agent-office/releases/download/v2.0.0-beta.1/AgentOffice-2.0.0-beta.1-x64.dmg) |

Avval Agent Office ochiq bo‘lsa, **Ofis → Chiqish** orqali yoping. Tizimingizga mos kod blokini to‘liq ko‘chiring va terminalga joylab **Enter** bosing. Administrator yoki `sudo` kerak emas.

**Xavfsizlik.** Buyruqlar aynan 2.0 Beta 1 faylini yuklaydi va SHA-256 qiymati mos kelmasa to‘xtaydi. Windows paketi Authenticode imzosiz. Mac ilovasida mahalliy imzo bor, Apple Developer ID va notarizatsiya yo‘q. Tizim bloklasa, himoyani o‘chirmang. [Brauzer versiyasidan](https://github.com/ramziddin13/codex-agent-office#brauzerda-ishga-tushirish) foydalanishingiz mumkin.

### Windows PowerShell

**Start → PowerShell** oynasini oching. Kod EXE faylini vaqtinchalik papkaga yuklaydi, tekshiradi va joriy foydalanuvchi uchun o‘rnatuvchini ishga tushiradi. O‘rnatilgach, Start menyusidan **Agent Office** ni toping.

```powershell
& {
  $ErrorActionPreference = 'Stop'
  $url = 'https://github.com/ramziddin13/codex-agent-office/releases/download/v2.0.0-beta.1/AgentOffice-Setup-2.0.0-beta.1.exe'
  $sha = 'cd2a3247514e6b2c300c74253f8736bcc3c184b5b56660554b7cba3b13747e6d'
  $exe = Join-Path $env:TEMP ("AgentOffice-" + [guid]::NewGuid() + ".exe")
  curl.exe -fL --proto '=https' --proto-redir '=https' -o $exe $url
  if ($LASTEXITCODE -ne 0) { throw 'Yuklab olishda xato' }
  if ((Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash -ne $sha) {
    throw 'SHA-256 mos kelmadi. Faylni ochmang.'
  }
  Set-Content -LiteralPath $exe -Stream Zone.Identifier -Value "[ZoneTransfer]`r`nZoneId=3" -Encoding Ascii
  Start-Process -FilePath $exe -Wait
}
```

### Mac Terminal

**⌘ + Space** bosib, **Terminal** ni oching. Kod Mac protsessorini aniqlaydi, mos DMG faylini tekshiradi va ilovani `~/Applications` papkasiga nusxalab ochadi. Bu usul birinchi o‘rnatish uchun. Yangilashda yuqoridagi mos DMG havolasini oching va Finder orqali ilovani avvalgi nusxa turgan papkaga ko‘chiring.

```bash
(
  set -eu
  base='https://github.com/ramziddin13/codex-agent-office/releases/download/v2.0.0-beta.1'
  if [ "$(sysctl -n hw.optional.arm64 2>/dev/null || echo 0)" = 1 ]; then
    arch=arm64
    sha=a3d64fa3afd0c96628e31430077ad4399bf5f42c93c16544bb0f15e70538260f
  else
    arch=x64
    sha=649947eead021f4e02c0f81c63c271daa93ca51209e974044754ecd8af30ef6d
  fi
  dest="$HOME/Applications/Agent Office.app"
  if [ -e "$dest" ] || [ -L "$dest" ] || [ -e "/Applications/Agent Office.app" ]; then
    echo "Agent Office mavjud. Yangilash uchun Finder orqali DMG faylini oching."
    exit 1
  fi
  tmp=$(mktemp -d)
  cd "$tmp"
  curl -fL --proto '=https' --proto-redir '=https' -o office.dmg "$base/AgentOffice-2.0.0-beta.1-$arch.dmg"
  printf '%s  office.dmg\n' "$sha" | shasum -a 256 -c -
  mkdir mount
  hdiutil attach -readonly -nobrowse -mountpoint "$tmp/mount" office.dmg
  trap 'hdiutil detach "$tmp/mount"' EXIT
  codesign --verify --deep --strict "$tmp/mount/Agent Office.app"
  mkdir -p "$HOME/Applications"
  ditto "$tmp/mount/Agent Office.app" "$dest"
  open "$dest"
)
```

**Birinchi ishga tushirish.** Oltita bo‘sh stol ochiladi. Sinash uchun **Ofis → Demo rejimini ochish** ni tanlang. Codex’da vazifa boshlagan bo‘lsangiz, **+ Agent qo‘shish** orqali sessiyani ulang. Claude Code, Qwen Code yoki Gemini CLI uchun avval **AI ulash** menyusini oching. Bu uchta ulanish uchun Node.js 22+ kerak.

[Manba kodini ZIP shaklida yuklash](https://github.com/ramziddin13/codex-agent-office/archive/refs/heads/main.zip) · [English quick start](#english-quick-start)

![Demo rejimida uchta agent ish joyida, uchtasi dam olish xonasida](assets/preview.png)

## Agent Office 2.0 beta · Windows va macOS

[Sinov versiyasi](https://github.com/ramziddin13/codex-agent-office/releases/tag/v2.0.0-beta.1) uchun Windows x64 (.exe), Apple Silicon (arm64.dmg) yoki Intel Mac (x64.dmg) faylini tanlang. macOS menyusida Ctrl o‘rniga Command ishlatiladi. Windows paketi joriy foydalanuvchi uchun mo‘ljallangan.

**Imzo va tekshiruv.** Windows paketi Authenticode bilan imzolanmagan. Mac ilovasida mahalliy ad hoc imzo bor, Apple Developer ID va notarizatsiya yo‘q. Tizim bloklasa, himoyani o‘chirmang. Quyidagi brauzer versiyasidan foydalaning. GitHub CLI bilan yuklangan faylning kelib chiqishini tekshirish mumkin. FAYL o‘rniga haqiqiy yo‘lni yozing.

    gh attestation verify FAYL --repo ramziddin13/codex-agent-office

### Claude Code, Qwen Code va Gemini CLI

1. Kerakli CLI dasturini sozlab, bir marta oching. Ixtiyoriy ulanish uchun Node.js 22+ kerak. Codex ulanishiga bu qadam kerak emas.
2. Jonli rejimda **AI ulash → dastur nomi → Ulash** tugmasini bosing. Tasdiqlaganingizdan so‘ng ishonchli Node.js faylini tanlang. Windows uchun node.exe, macOS uchun node kerak. Ilovani doimiy joyiga ko‘chirib bo‘lgach ulang.
3. CLI’ni qayta oching, hook ruxsatlarini tekshiring va vazifa bering. **+ Agent qo‘shish → AI manbasi → Mahalliy sessiya → Ulash** orqali stol tanlang.
4. Ulanishni bekor qilish uchun **AI ulash → dastur nomi → Ajratish** tugmasini bosing. Ilovani o‘chirishdan avval ham shu amalni bajaring. Stolni bo‘shatishning o‘zi hooklarni o‘chirmaydi.

Terminalda loyiha papkasidan `node hooks.cjs enable claude` buyrug‘i ham ishlaydi. Boshqa nomlar `qwen` va `gemini`. Uzish uchun enable o‘rniga disable yozing. Bu usulda loyiha papkasini ko‘chirmang.

Ulanish foydalanuvchining .claude, .qwen yoki .gemini papkasidagi settings.json fayliga buyruq qo‘shadi. Mavjud sozlamalardan yonida .bak nusxasi qoladi. U maxfiy bo‘lishi mumkin. Faqat oddiy JSON qo‘llanadi. Hook faolligida barcha tegishli sessiyalar hodisalari mahalliy qayta ishlanadi. Hook kirishidagi suhbat matni diskka yozilmaydi. ~/.agent-office/events ichida manba, sessiya xeshi va vaqtlar qoladi. Ikki soatdan eski yozuvlar ko‘rsatilmaydi. Uzilgandan keyin saqlangan metama’lumotlarni qo‘lda o‘chirishingiz mumkin.

Dasturchilar uchun `npm test` sinovlarni ishga tushiradi. macOS da `npm run dist:mac` ikkala arxitektura uchun paket yig‘adi.

## Windows 10 va 11 uchun 1.0 versiyasi (x64)

[Eski 1.0 versiyasini yuklash](https://github.com/ramziddin13/codex-agent-office/releases/tag/v1.0.0) · O‘rnatuvchi raqamli imzosiz. Windows ogohlantirish ko‘rsatishi mumkin.

`AgentOffice-Setup-1.0.0.exe` faylini ishga tushiring. Ilovaga Node.js alohida o‘rnatilmaydi. **Ofis** menyusidan demo rejimiga o‘tish yoki jonli ofisga qaytish mumkin.

| Tugma | Amal |
|---|---|
| Ctrl+M | Ofisni ekran burchagida kichik, doim tepada turadigan oynaga aylantirish yoki katta oynaga qaytarish |
| Ctrl+W yoki × | Oynani yashirish. Qayta ochish uchun Windows soati yonidagi ofis belgisini bosing |
| Ctrl+Q | Ilovadan butunlay chiqish |

**Ofis** menyusida Windows bilan birga ishga tushirishni yoqish, oynani boshqa oynalar ustida saqlash va vazifa tugaganda bildirishnomalarni boshqarish mumkin. Jonli rejimda stollar dastlab bo‘sh. Ilova ulanishlarni o‘zining foydalanuvchi papkasida saqlaydi. Brauzer versiyasidagi ulanishlar avtomatik ko‘chirilmaydi.

Windows uchun koddan yig‘ish uchun Node.js 22.12+ bilan `npm ci`, keyin `npm run dist` buyrug‘ini bajaring. O‘rnatuvchi `dist/` papkasiga yoziladi. Dasturlash paytida `npm start` yoki `npm run demo` orqali tekshiring.

## Brauzerda ishga tushirish

[Node.js](https://nodejs.org/) 22 yoki undan yangisini o‘rnating. ZIP faylini alohida papkaga oching. Qo‘shimcha paket kerak emas.

| Rejim | Windows | Terminal orqali |
| --- | --- | --- |
| Codex’siz sinab ko‘rish | `demo.cmd` | `node server.js --demo` |
| O‘z Codex sessiyalaringizni kuzatish | `start.cmd` | `node server.js` |

Demo rejimida har 11 soniyada ishlayotgan agentlar tarkibi o‘zgaradi. Demo Codex fayllarini o‘qimaydi.

Ikkala rejimda ham agentlar COWORK xonasida navbat bilan qahva ichadi, o‘ynaydi yoki mushukni silaydi. Bir agent mashg‘ulotini tugatgach, keyingisi kamida 45 soniya kutadi. Yangi vazifa kelsa, agent darhol ish stoliga yo‘l oladi.

Oyna ochilmasa, brauzerda [demo](http://127.0.0.1:47861/) yoki [jonli ofis](http://127.0.0.1:47860/) manziliga kiring. Serverni to‘xtatish uchun terminalda **Ctrl+C** bosing.

## O‘z agentingizni ulash

Jonli ofis birinchi marta **oltita bo‘sh stol** bilan ochiladi. Agentlar avtomatik qo‘shilmaydi.

1. Shu kompyuterda Codex’ni oching va vazifa bering.
2. Ofisda **+ Agent qo‘shish** tugmasini yoki bo‘sh stolni bosing.
3. Agentga nom bering. Mahalliy sessiyani oxirgi vazifa boshlangan vaqtga qarab tanlang. Ro‘yxat bo‘sh bo‘lsa, **Yangilash** tugmasini bosing.
4. **Ulash** tugmasini bosing. Endi aynan shu suhbatdagi vazifalar agentni harakatga keltiradi.

Har bir stolga bittadan sessiya ulanadi. Agent kartasidagi **Ofisdan ajratish** tugmasi stolni bo‘shatadi. Codex’dagi vazifa davom etadi. Yangi suhbat uchun boshqa bo‘sh stolni tanlang yoki eskisini ajrating.

## Boshqaruv

- Agent yoki uning kartasini bosib, ish davomiyligini ko‘ring.
- Karnay tugmasi bilan ovozli bildirishnomalarni yoqing.
- `node server.js --watch` buyrug‘i bilan fon kuzatuvini boshlang. Terminalni ochiq qoldiring. Dastlab oyna ikki agent birga ishlaganda ochiladi. Sozlamalarda bu chegarani o‘zgartirish mumkin.
- `--no-open` parametrini qo‘shsangiz, ilova brauzerni avtomatik ochmaydi.

## Maxfiylik

Jonli rejim shu kompyuterdagi `CODEX_HOME/sessions` papkasini kuzatadi. `CODEX_HOME` belgilanmagan bo‘lsa, foydalanuvchining `~/.codex/sessions` papkasi ishlatiladi. Ofis vazifa bermaydi va agentlarni ishga tushirmaydi.

Server faqat `127.0.0.1` manzilida ishlaydi. U mahalliy jurnallardan sessiyalarni topadi. Brauzerga holat, vaqt, manba turi, siz tanlagan nom va sessiyaning qisqartirilgan xeshi uzatiladi. Asl sessiya identifikatori, Codex’dagi agent nomi va suhbat matni brauzerga yuborilmaydi.

Stolga biriktirilgan nomlar, xeshlar va oyna sozlamalari mahalliy `settings.json` faylida saqlanadi. Bu faylni boshqalarga bermang. Git uni e’tiborsiz qoldiradi.

Codex jurnal formati o‘zgarsa, ayrim holatlar ko‘rinmasligi mumkin. Bir soat yangi hodisa kelmagan sessiya faol ro‘yxatdan chiqadi.

## English quick start

A local pixel-art office for up to six sessions across Codex, Claude Code, Qwen Code and Gemini CLI, with an Uzbek interface. Install Node.js 22 or newer, extract the [ZIP](https://github.com/ramziddin13/codex-agent-office/archive/refs/heads/main.zip), then open a terminal in the extracted folder. No npm packages or API keys are required by the viewer.

- Run `node server.js --demo` for a simulated office without reading Codex files.
- Run `node server.js` for an empty office. Start a task in your local Codex app or CLI. Click **+ Agent qo‘shish** (add agent), enter a display name, choose a session by its latest task start time and click **Ulash** (connect). Click **Yangilash** to refresh the list.
- Each of the six desks remembers one session. Only the sessions you select appear in the office. Click a character and choose **Ofisdan ajratish** to free its desk without interrupting the task.
- Run `node server.js --watch` to open the office automatically when two sessions are active. Keep the process running. Use `--no-open` to disable browser launch.
- Press **Ctrl+C** to stop. Set `AGENT_OFFICE_PORT` to change the local port.

The server binds to loopback only. Live mode reads local logs for discovery and activity updates. The browser receives activity metadata, chosen labels and hashed references. Prompts, original agent names and raw session IDs are excluded. Keep your local `settings.json` private. The preview above was captured in demo mode.
