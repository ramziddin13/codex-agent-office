# Agentlar ofisi

Codex vazifalarini kichik piksel ofisida kuzating. Robotlar ish boshlanganda kompyuter oldiga boradi, vazifa tugagach COWORK xonasiga qaytadi.

[ZIP yuklab olish](https://github.com/ramziddin13/codex-agent-office/archive/refs/heads/main.zip) · [English quick start](#english-quick-start)

![Demo rejimida uchta robot ish joyida, uchtasi dam olish xonasida](assets/preview.png)

## Ishga tushirish

[Node.js](https://nodejs.org/) 22 yoki undan yangisini o‘rnating. ZIP faylini alohida papkaga oching. Qo‘shimcha paket kerak emas.

| Rejim | Windows | Terminal orqali |
| --- | --- | --- |
| Codex’siz sinab ko‘rish | `demo.cmd` | `node server.js --demo` |
| O‘z Codex sessiyalaringizni kuzatish | `start.cmd` | `node server.js` |

Demo rejimida robotlar har 11 soniyada joy almashadi. Demo Codex fayllarini o‘qimaydi. Jonli rejimda Codex’ni odatdagidek ishlating. Har bir faol sessiya yoki yordamchi agent bitta robot bilan ko‘rsatiladi. Oltitadan oshsa, qolganlari alohida sanaladi.

Oyna ochilmasa, brauzerda [demo](http://127.0.0.1:47861/) yoki [jonli ofis](http://127.0.0.1:47860/) manziliga kiring. Serverni to‘xtatish uchun terminalda **Ctrl+C** bosing.

## Boshqaruv

- Robot yoki uning kartasini bosib, ish davomiyligini ko‘ring.
- Karnay tugmasi bilan ovozli bildirishnomalarni yoqing.
- `node server.js --watch` buyrug‘i bilan fon kuzatuvini boshlang. Terminalni ochiq qoldiring. Dastlab oyna ikki agent birga ishlaganda ochiladi. Sozlamalarda bu chegarani o‘zgartirish mumkin.
- `--no-open` parametrini qo‘shsangiz, ilova brauzerni avtomatik ochmaydi.

## Maxfiylik

Jonli rejim shu kompyuterdagi `CODEX_HOME/sessions` papkasini kuzatadi. `CODEX_HOME` belgilanmagan bo‘lsa, foydalanuvchining `~/.codex/sessions` papkasi ishlatiladi. Ofis vazifa bermaydi va agentlarni ishga tushirmaydi.

Brauzerga robot holati, manba turi, vaqtlar va hisoblagichlar uzatiladi. Agent nomlari, sessiya identifikatorlari va suhbat matni uzatilmaydi. Server faqat `127.0.0.1` manzilida ishlaydi. Oyna sozlamasi mahalliy `settings.json` faylida saqlanadi.

Codex jurnal formati o‘zgarsa, ayrim holatlar ko‘rinmasligi mumkin. Bir soat yangi hodisa kelmagan sessiya faol ro‘yxatdan chiqadi.

## English quick start

A local pixel-art office for up to six simultaneous Codex sessions, with an Uzbek interface. Install Node.js 22 or newer, extract the [ZIP](https://github.com/ramziddin13/codex-agent-office/archive/refs/heads/main.zip), then open a terminal in the extracted folder. No npm packages or API keys are required by the viewer.

- Run `node server.js --demo` for a simulated office without reading Codex files.
- Run `node server.js` to watch your own local Codex session logs. The viewer displays numbered robots and activity times. It never sends commands to agents.
- Run `node server.js --watch` to open the office automatically when two sessions are active. Keep the process running. Use `--no-open` to disable browser launch.
- Press **Ctrl+C** to stop. Set `AGENT_OFFICE_PORT` to change the local port.

The server binds to loopback only. Live mode reads local session logs and streams status metadata to the browser. Prompts, agent names and session IDs are excluded. The preview above was captured in demo mode.
