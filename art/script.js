// Gedicht hier anpassen: jede Strophe ist ein Array von Zeilen.
const POEM = {
  title: "Das Schiff",
  author: "",
  stanzas: [
    [
    "Ein Element - erlaubt mir den Streich",
    "Ein Zahnrad der Maschine",
    "Ein Kronenblatt, erhebet leicht, ",
    "fällt auf ein steinern Grund.",
    ], [
    "Der Faden flicht sich dicht im Tuch",
    "Kardiert ist schon die Wolle,",
    "Das Rad sich dreht und wollend Tritt",
    "Des Stiefels auf uns Sohle",
    ], [
    "Das Tuch gewebt, von neuer Hand",
    "Dem Schiffchen und dem Dampf",
    "Entsteht ein Segel - weiß wie Wolk'",
    "Bermudisch vom Gewandt.",
    ], [
    "Der Kronenhalt - er wird zum Mast,",
    "Die Blätter zum verdammen,",
    "An Astentsprung setzt er die Axt",
    "Mit einem Hieb beisammen.",
    ], [
    "Fregatt im Flug und wir ein Teil,",
    "Der Heuer unser - Wind",
    "Ein unser Weg, ein Weg gemein",
    "So gemein wie wie es sind"
    ]
  ],
};

const poemEl = document.getElementById("poem");
const progressEl = document.getElementById("progress-bar");

document.getElementById("poem-title").textContent = POEM.title;
const authorEl = document.getElementById("poem-author");
authorEl.textContent = POEM.author;
authorEl.hidden = !POEM.author;
document.title = POEM.title;

// ---------- Aufbau ----------

const verses = [];
const breaks = [];
let n = 0;

POEM.stanzas.forEach((stanza, s) => {
  if (s > 0) {
    const br = document.createElement("div");
    br.className = "stanza-break";
    br.setAttribute("aria-hidden", "true");
    br.textContent = "· · ·";
    poemEl.appendChild(br);
    breaks.push(br);
  }

  stanza.forEach((text) => {
    const verse = document.createElement("section");
    verse.className = "verse " + (n % 2 === 0 ? "left" : "right");

    const line = document.createElement("p");
    line.className = "line";

    text.split(" ").forEach((word, i, arr) => {
      const w = document.createElement("span");
      w.className = "word";
      w.style.setProperty("--i", i);
      w.textContent = word;
      line.appendChild(w);
      if (i < arr.length - 1) line.appendChild(document.createTextNode(" "));
    });

    verse.appendChild(line);
    poemEl.appendChild(verse);
    verses.push(verse);
    n++;
  });
});

// ---------- Scroll-Logik ----------

const center = (el) => {
  const r = el.getBoundingClientRect();
  return r.top + r.height / 2;
};

let ticking = false;

function update() {
  ticking = false;
  const vh = window.innerHeight;
  const mid = vh / 2;
  const revealAt = vh * 0.7;

  let active = -1;
  let best = Infinity;

  verses.forEach((v, i) => {
    const c = center(v);
    const visible = c < revealAt;
    v.classList.toggle("visible", visible);
    const d = Math.abs(c - mid);
    if (visible && d < best) {
      best = d;
      active = i;
    }
  });

  verses.forEach((v, i) => v.classList.toggle("active", i === active));
  breaks.forEach((b) => b.classList.toggle("visible", center(b) < revealAt));

  progressEl.style.width = active >= 0 ? ((active + 1) / verses.length) * 100 + "%" : "0";
}

function onScroll() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
update();

// ---------- Tastatur: Zeile für Zeile vortragen ----------

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollToCenter(el) {
  const top = window.scrollY + center(el) - window.innerHeight / 2;
  window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
}

function step(dir) {
  const mid = window.innerHeight / 2;
  const tolerance = 8;

  if (dir > 0) {
    const next = verses.find((v) => center(v) > mid + tolerance);
    if (next) scrollToCenter(next);
    else window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  } else {
    const prev = [...verses].reverse().find((v) => center(v) < mid - tolerance);
    if (prev) scrollToCenter(prev);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

window.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const forward = ["ArrowDown", "ArrowRight", "PageDown", " ", "Enter"];
  const back = ["ArrowUp", "ArrowLeft", "PageUp"];
  if (forward.includes(e.key) && !e.shiftKey) {
    e.preventDefault();
    step(1);
  } else if (back.includes(e.key) || (e.key === " " && e.shiftKey)) {
    e.preventDefault();
    step(-1);
  }
});
