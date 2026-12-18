const root = document.documentElement;

// ترقيم العناصر عشان تظهر واحدة ورا التانية
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.setProperty("--i", i);
});

/* =========================
   شاشة القفل: الساعة والتاريخ الحقيقيين
   ========================= */
const now = new Date();
document.querySelector(".js-time").textContent =
  now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?(AM|PM)$/, "");
document.querySelector(".js-date").textContent =
  now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
document.querySelector(".js-swipe").textContent =
  window.matchMedia("(hover: hover)").matches ? "click anywhere to open" : "swipe up to open";

/* =========================
   اللودر: الهوك، وبعده الإشعارات بتنزل
   ========================= */
const loader = document.querySelector(".loader");

function finish() {
  if (!root.classList.contains("is-loading")) return;
  try { sessionStorage.setItem("sm-intro", "1"); } catch (e) {}
  loader.classList.add("is-done");
  root.classList.remove("is-loading");   // الصفحة تبدأ تظهر
}

if (root.classList.contains("is-loading")) {
  const notes = [...document.querySelectorAll(".note")];
  const timers = [];
  let started = false;

  loader.classList.add("is-hooking");

  // الإشعارات: كل واحد بينزل بعد اللي قبله
  function startNotes(delay) {
    if (started) return;
    started = true;
    timers.forEach(clearTimeout);
    timers.push(setTimeout(() => loader.classList.remove("is-hooking"), delay));
    notes.forEach((note, i) => {
      timers.push(setTimeout(() => {
        note.classList.add("is-in");
      }, delay + 700 + i * 550));
    });
    // بعد آخر إشعار بلحظة صغيرة، الشاشة تطلع لفوق
    timers.push(setTimeout(finish, delay + 700 + (notes.length - 1) * 550 + 650));
  }

  // الهوك بيتكتب حرف حرف بنعومة، والكلام اللي بين [ ] بيتكتب بالبينك، و | معناها سطر جديد
  // الجملة كلها بتتحط مرة واحدة (مخفية) عشان السطور ما تتحركش وهي بتتكتب
  const hookEl = document.querySelector(".js-hook");
  const parts = hookEl.dataset.text.split(/(\[.*?\]|\s*\|\s*)/).filter(Boolean);
  const SPEED = 38;   // المسافة بين كل حرف والتاني (مللي ثانية)
  let delay = 400;
  parts.forEach((part) => {
    if (part.trim() === "|") { hookEl.appendChild(document.createElement("br")); delay += 200; return; }
    const pink = part.startsWith("[");
    const wrap = document.createElement(pink ? "em" : "span");
    (pink ? part.slice(1, -1) : part).split(/(\s+)/).forEach((word) => {
      if (/^\s+$/.test(word)) { wrap.append(word); delay += SPEED; return; }
      const w = document.createElement("span");
      w.style.whiteSpace = "nowrap";   // الكلمة ما تتقسمش على سطرين
      for (const ch of word) {
        const c = document.createElement("span");
        c.className = "ch";
        c.textContent = ch;
        c.style.setProperty("--d", delay + "ms");
        w.appendChild(c);
        delay += SPEED;
      }
      wrap.appendChild(w);
    });
    hookEl.appendChild(wrap);
  });

  // بعد ما الكتابة تخلص بثانية ونص، الإشعارات تبدأ
  timers.push(setTimeout(() => startNotes(0), delay + 1700));

  // أي ضغطة: تخطي الانترو
  function onTap() {
    timers.forEach(clearTimeout);
    finish();
  }

  loader.addEventListener("click", onTap);
  window.addEventListener("keydown", onTap);
  let startY = null;
  loader.addEventListener("touchstart", (e) => { startY = e.touches[0].clientY; }, { passive: true });
  loader.addEventListener("touchmove", (e) => {
    if (startY !== null && startY - e.touches[0].clientY > 40) onTap();
  }, { passive: true });
}
