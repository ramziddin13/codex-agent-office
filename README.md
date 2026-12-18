# Agentlar ofisi

Codex vazifalarini kichik piksel ofisida kuzating. Agentlar ish boshlanganda kompyuter oldiga boradi, vazifa tugagach COWORK xonasiga qaytadi. Ular divanda uxlaydi, ba’zan qahva ichadi, o‘yin avtomatida o‘ynaydi yoki mushukni silaydi.

[ZIP yuklab olish](https://github.com/ramziddin13/codex-agent-office/archive/refs/heads/main.zip) · [English quick start](#english-quick-start)

![Demo rejimida uchta agent ish joyida, uchtasi dam olish xonasida](assets/preview.png)

## Windows 10 va 11 uchun ilova (x64)

[Windows uchun yuklab olish](https://github.com/ramziddin13/codex-agent-office/releases/latest) · O‘rnatuvchi raqamli imzosiz. Windows ogohlantirish ko‘rsatishi mumkin.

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

A local pixel-art office for up to six simultaneous Codex sessions, with an Uzbek interface. Install Node.js 22 or newer, extract the [ZIP](https://github.com/ramziddin13/codex-agent-office/archive/refs/heads/main.zip), then open a terminal in the extracted folder. No npm packages or API keys are required by the viewer.

- Run `node server.js --demo` for a simulated office without reading Codex files.
- Run `node server.js` for an empty office. Start a task in your local Codex app or CLI. Click **+ Agent qo‘shish** (add agent), enter a display name, choose a session by its latest task start time and click **Ulash** (connect). Click **Yangilash** to refresh the list.
- Each of the six desks remembers one session. Only the sessions you select appear in the office. Click a character and choose **Ofisdan ajratish** to free its desk without interrupting the task.
- Run `node server.js --watch` to open the office automatically when two sessions are active. Keep the process running. Use `--no-open` to disable browser launch.
- Press **Ctrl+C** to stop. Set `AGENT_OFFICE_PORT` to change the local port.

The server binds to loopback only. Live mode reads local logs for discovery and activity updates. The browser receives activity metadata, chosen labels and hashed references. Prompts, original agent names and raw session IDs are excluded. Keep your local `settings.json` private. The preview above was captured in demo mode.
