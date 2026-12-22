# Agentlar ofisi

Bitta stolga bitta AI modelini ulang. Agent Office’da oltitagacha modelga alohida matnli vazifa bera olasiz yoki bir modelning turli suhbatlardagi ishini kuzatasiz. Agent ish boshlaganda stoliga boradi va oxirgi vazifa tugagach COWORK xonasiga qaytadi.

[Model ulash](#oz-agentingizni-ulash) · [Brauzerda ishlatish](#brauzerda-ishga-tushirish) · [English](#english-quick-start)

## Terminal orqali o‘rnatish

**[Agent Office 2.1.0 · Windows](https://github.com/ramziddin13/codex-agent-office/releases/tag/v2.1.0-win)** · [Windows PowerShell](#windows-powershell) · [Mac Terminal](#mac-terminal)

| Tizim | To‘g‘ridan to‘g‘ri yuklash |
| --- | --- |
| Windows 10/11 x64 | [2.1.0 EXE o‘rnatuvchi](https://github.com/ramziddin13/codex-agent-office/releases/download/v2.1.0-win/AgentOffice-Setup-2.1.0.exe) |
| Mac Apple Silicon (M seriyasi) | [2.0 Beta 1 ARM64 disk tasviri](https://github.com/ramziddin13/codex-agent-office/releases/download/v2.0.0-beta.1/AgentOffice-2.0.0-beta.1-arm64.dmg) |
| Mac Intel | [2.0 Beta 1 x64 disk tasviri](https://github.com/ramziddin13/codex-agent-office/releases/download/v2.0.0-beta.1/AgentOffice-2.0.0-beta.1-x64.dmg) |

**Mac uchun 2.1.0** funksiyalaridan foydalanish uchun [brauzer versiyasini](#brauzerda-ishga-tushirish) tanlang. Yuqoridagi Mac paketlari faqat sessiyalarni kuzatadi.

Avval Agent Office ochiq bo‘lsa, **Ofis → Chiqish** orqali yoping. Tizimingizga mos kod blokini to‘liq ko‘chiring va terminalga joylab **Enter** bosing. Administrator yoki `sudo` kerak emas.

Buyruqlar SHA-256 qiymati mos kelmasa to‘xtaydi. Windows paketi Authenticode imzosiz. Mac ilovasida mahalliy imzo bor, Apple Developer ID va notarizatsiya yo‘q. Tizim bloklasa, himoyani o‘chirmang. [Brauzer versiyasidan](#brauzerda-ishga-tushirish) foydalanishingiz mumkin.

### Windows PowerShell

**Start → PowerShell** oynasini oching. Kod EXE faylini vaqtinchalik papkaga yuklaydi, tekshiradi va joriy foydalanuvchi uchun o‘rnatuvchini ishga tushiradi. O‘rnatilgach, Start menyusidan **Agent Office** ni toping.

```powershell
& {
  $ErrorActionPreference = 'Stop'
  $url = 'https://github.com/ramziddin13/codex-agent-office/releases/download/v2.1.0-win/AgentOffice-Setup-2.1.0.exe'
  $sha = '222bdd03538f67593ea170ae86818c53558828a083cea8cc01f18d38fd9e450a'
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

**Birinchi ishga tushirish.** Agent kartasini ochish uchun **+ Agent qo‘shish** tugmasini bosing. Sinab ko‘rish uchun **Ofis → Demo rejimini ochish** ni tanlang. Oldingi versiyadagi alohida chat o‘rniga modelni ulash uchun avval kartadagi **Ofisdan ajratish** ni bosing.

[Manba kodini ZIP shaklida yuklash](https://github.com/ramziddin13/codex-agent-office/archive/refs/heads/main.zip) · [English quick start](#english-quick-start)

![Demo rejimida uchta agent ish joyida, uchtasi dam olish xonasida](assets/preview.png)

## Windows va macOS

macOS menyusida Ctrl o‘rniga Command ishlatiladi. Windows paketi joriy foydalanuvchi uchun mo‘ljallangan.

**Imzo va tekshiruv.** Windows paketi Authenticode bilan imzolanmagan. Mac ilovasida mahalliy ad hoc imzo bor, Apple Developer ID va notarizatsiya yo‘q. Tizim bloklasa, himoyani o‘chirmang. Quyidagi brauzer versiyasidan foydalaning. GitHub CLI bilan yuklangan faylning kelib chiqishini tekshirish mumkin. FAYL o‘rniga haqiqiy yo‘lni yozing.

    gh attestation verify FAYL --repo ramziddin13/codex-agent-office

### Claude Code, Qwen Code va Gemini CLI

1. Kerakli CLI dasturini sozlab, bir marta oching. Ixtiyoriy ulanish uchun Node.js 22+ kerak. Codex ulanishiga bu qadam kerak emas.
2. Jonli rejimda **AI ulash → dastur nomi → Ulash** tugmasini bosing. Tasdiqlaganingizdan so‘ng ishonchli Node.js faylini tanlang. Windows uchun node.exe, macOS uchun node kerak. Ilovani doimiy joyiga ko‘chirib bo‘lgach ulang.
3. CLI’ni qayta oching, hook ruxsatlarini tekshiring va vazifa bering. **+ Agent qo‘shish → Kuzatish → Yangilash** orqali modelni tanlang. CLI hodisasida model nomi bo‘lmasa, quyidagi qo‘lda hodisa uzatish usulini ishlating.

4. Ulanishni bekor qilish uchun **AI ulash → dastur nomi → Ajratish** tugmasini bosing. Ilovani o‘chirishdan avval ham shu amalni bajaring. Stolni bo‘shatishning o‘zi hooklarni o‘chirmaydi.

Terminalda loyiha papkasidan `node hooks.cjs enable claude` buyrug‘i ham ishlaydi. Boshqa nomlar `qwen` va `gemini`. Uzish uchun enable o‘rniga disable yozing. Bu usulda loyiha papkasini ko‘chirmang.

Ulanish foydalanuvchining .claude, .qwen yoki .gemini papkasidagi settings.json fayliga buyruq qo‘shadi. Mavjud sozlamalardan yonida .bak nusxasi qoladi. U maxfiy bo‘lishi mumkin. Faqat oddiy JSON qo‘llanadi. Hook faolligida barcha tegishli sessiyalar hodisalari mahalliy qayta ishlanadi. Hook kirishidagi suhbat matni diskka yozilmaydi. ~/.agent-office/events ichida manba, model nomi, sessiya xeshi va vaqtlar qoladi. Ikki soatdan eski yozuvlar ko‘rsatilmaydi. Uzilgandan keyin saqlangan metama’lumotlarni qo‘lda o‘chirishingiz mumkin.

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
| Model ulash yoki kuzatish | `start.cmd` | `node server.js` |

Demo rejimida har 11 soniyada ishlayotgan agentlar tarkibi o‘zgaradi. Demo Codex fayllarini o‘qimaydi.

Ikkala rejimda ham agentlar COWORK xonasida navbat bilan qahva ichadi, o‘ynaydi yoki mushukni silaydi. Bir agent mashg‘ulotini tugatgach, keyingisi kamida 45 soniya kutadi. Yangi vazifa kelsa, agent darhol ish stoliga yo‘l oladi.

Oyna ochilmasa, brauzerda [demo](http://127.0.0.1:47861/) yoki [jonli ofis](http://127.0.0.1:47860/) manziliga kiring. Serverni to‘xtatish uchun terminalda **Ctrl+C** bosing.

## O‘z agentingizni ulash

Jonli ofis birinchi marta **oltita bo‘sh stol** bilan ochiladi. Agentlar avtomatik qo‘shilmaydi.

### Ofisdan vazifa yuborish

1. **+ Agent qo‘shish → Modelga ulash** oynasida agentga nom bering.
2. OpenAI, Claude, Gemini, OpenRouter, DeepSeek, Groq, Qwen, Ollama yoki LM Studio’ni tanlang. Boshqa xizmat uchun **Boshqa API** orqali OpenAI formatiga mos asosiy manzilni yozing. Masalan, LM Studio uchun `http://127.0.0.1:1234/v1`. Model serverini avval ishga tushiring.
3. Xizmat talab qilsa, o‘zingizning API kalitingizni kiriting. **Modellarni olish** tugmasini bosing yoki model identifikatorini aniq yozing. Ro‘yxatdagi matnli modelni tanlab **Ulash** ni bosing.
4. Agent kartasini oching. Manzilni tekshirib, vazifani yozing va **Yuborish** ni bosing. Javob shu oynada chiqadi. Har bir vazifa mustaqil. Modelning javobi buyruq sifatida bajarilmaydi.

Ofis model ro‘yxati uchun `GET /models`, matn yuborish uchun `POST /chat/completions` chaqiradi. Ro‘yxat majburiy emas. Faqat boshqa protokolni qabul qiladigan, rasm, audio yoki embedding modellariga alohida adapter talab qilinadi. [Ollama](https://docs.ollama.com/api/openai-compatibility), [Gemini](https://ai.google.dev/gemini-api/docs/openai), [Claude](https://platform.claude.com/docs/en/api/openai-sdk) va [LM Studio](https://lmstudio.ai/docs/developer/openai-compat) moslik hujjatlarini ko‘ring.

### Konsoldagi modelni kuzatish

**+ Agent qo‘shish → Kuzatish** orqali jurnalda aniqlangan modelni tanlang yoki nomini yozing. Shu kompyuterda aynan bir xil nom bilan qayd etilgan barcha vazifalar bitta stolda ko‘rsatiladi. Yangi suhbat uchun qayta ulash shart emas. Bu rejim yangi API so‘rovini yubormaydi.

Codex mahalliy jurnalidan modelni avtomatik aniqlaydi. Boshqa CLI’larda model nomi hook orqali kelishi kerak. O‘zingiz yozgan skript, mahalliy AI yoki model nomini bermaydigan CLI uchun quyidagi buyruqlarni loyiha papkasida ish boshlanishi va tugashida chaqiring. Har bir parallel ishga alohida belgi bering. Ish xato bilan tugasa ham `stop` buyrug‘ini chaqiring.

~~~sh
node hooks.cjs start my-model job-1
# Bu yerda o‘zingizning AI vazifangiz bajariladi.
node hooks.cjs stop my-model job-1
~~~

Agent kartasidagi **Ofisdan ajratish** tanlovni o‘chiradi. Konsoldagi ishga ta’sir qilmaydi.

## Boshqaruv

- Agent yoki uning kartasini bosib, ish davomiyligini ko‘ring.
- Karnay tugmasi bilan ovozli bildirishnomalarni yoqing.
- `node server.js --watch` buyrug‘i bilan fon kuzatuvini boshlang. Terminalni ochiq qoldiring. Dastlab oyna ikki agent birga ishlaganda ochiladi. Sozlamalarda bu chegarani o‘zgartirish mumkin.
- `--no-open` parametrini qo‘shsangiz, ilova brauzerni avtomatik ochmaydi.

## Maxfiylik

**Kuzatish.** Ilova `CODEX_HOME/sessions` yoki `~/.codex/sessions` papkasini va ixtiyoriy CLI hodisalarini o‘qiydi. Ofis konsoldagi suhbat matnini provayderga yubormaydi. CLI hodisa fayllarida vaqt, model va sessiya xeshi saqlanadi. Bir soat yangilanmagan faollik eskirgan deb hisoblanadi.

**Modelga ulash.** Ishonchli API manzilini tanlang. Tashqi manzil uchun HTTPS, shu kompyuterda ishlayotgan server uchun HTTP ham mumkin. Kalit model ro‘yxati va vazifa so‘ralganda ko‘rsatilgan xizmatga yuboriladi. Matn faqat vazifa yuborganingizda uzatiladi. Provayder to‘lov olishi va so‘rovni o‘z qoidalariga ko‘ra saqlashi mumkin. Kutishni to‘xtatish provayderdagi hisoblashni bekor qilishiga kafolat yo‘q.

**Mahalliy saqlash.** Server faqat `127.0.0.1` da ishlaydi. Agent Office kalit, topshiriq va javoblarni sozlamalarga yozmaydi. Ular oyna xotirasida turadi va ilova qayta ochilganda kalitni qayta kiritasiz. `settings.json` ichida agent nomi, model, API manzili, xesh va oyna sozlamalari saqlanadi. Uni ulashmang va API manziliga kalit qo‘shmang.

## English quick start

Agent Office 2.1.0 links up to six desks to text models. Download the Windows app above or run `node server.js` with Node.js 22+ from the extracted [source ZIP](https://github.com/ramziddin13/codex-agent-office/archive/refs/heads/main.zip). On macOS, use the source ZIP for 2.1.0 features. No npm install is needed for browser mode. Try `node server.js --demo` for a simulation.

- **+ Agent qo‘shish → Modelga ulash** connects a model. Pick a provider or enter a trusted OpenAI-compatible base URL. Enter an API key if needed. Choose **Modellarni olish** to list models or type the exact model ID. Select **Ulash**, open the desk and press **Yuborish** to send an independent text task. Requests can incur provider charges.
- **Kuzatish** monitors activity across conversations by exact model ID. Codex logs are detected locally. Other CLIs must supply the model ID through hooks. Custom scripts can emit `node hooks.cjs start MODEL JOB` and `node hooks.cjs stop MODEL JOB`.
- Keys and task text are kept out of settings. Keys are sent to the selected provider for model listing and execution. Keep local settings private. Stop the browser server with Ctrl+C.
