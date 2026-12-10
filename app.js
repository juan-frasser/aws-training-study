(() => {
const $app = document.getElementById("app");
const KEY = "dva03-progress-v1";
const LETTERS = "ABCDEFGH";
const PASS = 720;

// ───────── estado persistente (solo conveniencia local; la app funciona sin él) ─────────
let P = { q: {}, s: {} };
try { P = JSON.parse(localStorage.getItem(KEY)) || P; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} };

// ───────── utilidades ─────────
const Q = window.QUESTIONS, TASKS = window.TASKS, DOMAINS = window.DOMAINS, SCEN = window.SCENARIOS;
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const domOf = (q) => +q.t[0];
const taskOf = (id) => TASKS.find((t) => t.id === id);
const pct = (n, d) => (d ? Math.round((100 * n) / d) : 0);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let cleanup = null;

function record(id, ok) {
  const r = P.q[id] || { box: 0, seen: 0, ok: 0 };
  r.seen++; if (ok) r.ok++;
  r.box = ok ? Math.min(4, r.box + 1) : 0;
  P.q[id] = r; save();
}
const mastered = (q) => (P.q[q.id]?.box || 0) >= 2;
const wrongNow = (q) => P.q[q.id] && P.q[q.id].box === 0;
function stats(filter) {
  const qs = Q.filter(filter);
  const m = qs.filter(mastered).length;
  const seen = qs.filter((q) => P.q[q.id]).length;
  return { total: qs.length, m, seen, pct: pct(m, qs.length) };
}
// Prioridad del repaso: errores recientes > sin ver > cajas bajas
function smartPick(qs, n) {
  const score = (q) => { const r = P.q[q.id]; return (r ? (r.box === 0 ? 0 : r.box) : 0.5) + Math.random() * 0.8; };
  return qs.slice().sort((a, b) => score(a) - score(b)).slice(0, n);
}
const scaled = (p) => Math.round(100 + 900 * p); // estimación aproximada

// ───────── router ─────────
function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  const [r, a] = (location.hash.replace(/^#\/?/, "") || "").split("/");
  document.querySelectorAll("nav a").forEach((l) => l.classList.toggle("on", l.dataset.r === (r || "")));
  window.scrollTo(0, 0);
  ({ "": home, estudiar: study, practicar: practice, escenarios: scenarios, examen: exam, errores: errors }[r || ""] || home)(a);
}
window.addEventListener("hashchange", route);

// ───────── inicio ─────────
function home() {
  const all = stats(() => true);
  const focus = DOMAINS.map((d) => ({ d, gap: d.weight * (1 - stats((q) => domOf(q) === d.id).pct / 100) })).sort((a, b) => b.gap - a.gap)[0].d;
  $app.innerHTML = `
  <h1>AWS Certified Developer – Associate (DVA-C03)</h1>
  <p class="muted">Basado en la guía oficial de AWS: 4 dominios, 11 tareas. El examen tiene 65 preguntas (50 puntuadas), 130 min, aprobado con 720/1000. Aprende la teoría clave, practica con preguntas y consolida con escenarios reales.</p>
  <div class="card row" style="justify-content:space-between">
    <div><div class="muted small">Dominio de las preguntas</div><div class="big">${all.pct}%</div><div class="small muted">${all.m}/${all.total} dominadas · ${all.seen} vistas</div></div>
    <div style="flex:1;min-width:220px"><div class="small muted">Foco sugerido (peso × lo que te falta)</div><h3>${focus.id}. ${focus.name}</h3>
      <a class="btn primary" href="#/practicar/d${focus.id}">Practicar este dominio</a></div>
  </div>
  <div class="row">
    <a class="btn primary" href="#/practicar/smart">⚡ Repaso inteligente (15)</a>
    <a class="btn" href="#/examen">⏱ Examen simulado</a>
    <a class="btn" href="#/escenarios">🧩 Escenarios</a>
  </div>
  <h2>Dominios del examen</h2>
  <div class="grid">${DOMAINS.map((d) => { const s = stats((q) => domOf(q) === d.id); return `
    <div class="card dom" style="--c:${d.color}">
      <div class="row" style="justify-content:space-between"><h3>Dominio ${d.id}</h3><span class="pill">${d.weight}% del examen</span></div>
      <div>${d.name}</div>
      <div class="bar" style="margin:.6rem 0"><i style="width:${s.pct}%;background:${d.color}"></i></div>
      <div class="small muted">${s.m}/${s.total} dominadas · ${TASKS.filter((t) => t.d === d.id).length} tareas</div>
      <div class="row" style="margin-top:.6rem"><a class="btn" href="#/estudiar">Estudiar</a><a class="btn" href="#/practicar/d${d.id}">Practicar</a></div>
    </div>`; }).join("")}</div>
  <h2>Cómo estudiar (método sugerido)</h2>
  <ol>
   <li><b>Lee</b> la tarea en <a href="#/estudiar">Estudiar</a> (5 min): puntos clave, tablas comparativas y «trampas de examen».</li>
   <li><b>Practica</b> esa tarea y lee <i>todas</i> las explicaciones, también las de las que acertaste.</li>
   <li><b>Aplica</b> con un <a href="#/escenarios">escenario</a>: decisiones encadenadas como en un proyecto real.</li>
   <li><b>Repasa</b> a diario con el repaso inteligente (repetición espaciada: lo que fallas vuelve antes).</li>
   <li>Haz un <a href="#/examen">examen simulado</a> cuando domines ~80% del banco.</li>
  </ol>`;
}

// ───────── estudiar ─────────
function study(id) {
  if (!id) {
    $app.innerHTML = `<h1>Estudiar</h1><p class="muted">Una ficha por cada tarea oficial del examen.</p>` + DOMAINS.map((d) => `
      <h2 style="color:${d.color}">Dominio ${d.id} · ${d.name} <span class="pill">${d.weight}%</span></h2>
      <div class="grid">${TASKS.filter((t) => t.d === d.id).map((t) => { const s = stats((q) => q.t === t.id); return `
        <a class="card dom" style="--c:${d.color};text-decoration:none" href="#/estudiar/${t.id}">
          <div class="small muted">Tarea ${t.id}</div><h3>${t.title}</h3>
          <div class="bar" style="margin:.5rem 0"><i style="width:${s.pct}%;background:${d.color}"></i></div>
          <div class="small muted">${s.total} preguntas · ${s.pct}% dominado</div></a>`; }).join("")}</div>`).join("");
    return;
  }
  const i = TASKS.findIndex((t) => t.id === id); const t = TASKS[i];
  if (!t) return home();
  const d = DOMAINS[t.d - 1];
  const related = SCEN.filter((s) => s.tasks.includes(t.id));
  $app.innerHTML = `
  <div class="crumb"><a href="#/estudiar">← Estudiar</a> · Dominio ${d.id}: ${d.name}</div>
  <h1>${t.id} · ${t.title}</h1>
  <div class="row small muted">${t.skills.map((s) => `<span class="pill">${s}</span>`).join("")}</div>
  <h2>Puntos clave</h2>
  <ul class="pts">${t.points.map((p) => `<li>${p}</li>`).join("")}</ul>
  ${t.compare ? `<h2>Comparativa</h2><div style="overflow-x:auto"><table><tr>${t.compare.head.map((h) => `<th>${h}</th>`).join("")}</tr>${t.compare.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>` : ""}
  <h2>⚠ Trampas de examen</h2>${t.traps.map((x) => `<div class="trap">${x}</div>`).join("")}
  <div class="row" style="margin-top:1.4rem">
    <a class="btn primary" href="#/practicar/t${t.id}">Practicar esta tarea (${Q.filter((q) => q.t === t.id).length})</a>
    ${related.map((s) => `<a class="btn" href="#/escenarios/${s.id}">🧩 ${s.title}</a>`).join("")}
  </div>
  <div class="row" style="justify-content:space-between;margin-top:1.4rem">
    ${TASKS[i - 1] ? `<a class="btn" href="#/estudiar/${TASKS[i - 1].id}">← ${TASKS[i - 1].id}</a>` : "<span></span>"}
    ${TASKS[i + 1] ? `<a class="btn" href="#/estudiar/${TASKS[i + 1].id}">${TASKS[i + 1].id} →</a>` : ""}
  </div>`;
}

// ───────── practicar ─────────
function practice(arg) {
  if (arg) {
    let items, title = "Práctica";
    if (arg === "smart") { items = smartPick(Q, 15); title = "Repaso inteligente"; }
    else if (arg === "errors") { items = shuffle(Q.filter(wrongNow)); title = "Mis errores"; }
    else if (arg[0] === "d") { items = shuffle(Q.filter((q) => domOf(q) === +arg.slice(1))); title = `Dominio ${arg.slice(1)}`; }
    else if (arg[0] === "t") { items = shuffle(Q.filter((q) => q.t === arg.slice(1))); title = `Tarea ${arg.slice(1)}`; }
    items = (items || []).slice(0, +new URLSearchParams(location.search).get("n") || 20);
    if (!items.length) { $app.innerHTML = `<h1>${title}</h1><p>No hay preguntas para este filtro todavía.</p><a class="btn" href="#/practicar">Volver</a>`; return; }
    return runQuiz({ items: items.map((q) => ({ q })), title, mode: "instant", back: "#/practicar" });
  }
  $app.innerHTML = `<h1>Practicar</h1><p class="muted">Feedback inmediato con explicación. Las respuestas múltiples indican cuántas elegir.</p>
  <div class="card"><div class="row">
   <label>Alcance <select id="sc"><option value="smart">⚡ Repaso inteligente</option>
     ${DOMAINS.map((d) => `<option value="d${d.id}">Dominio ${d.id}: ${d.name}</option>`).join("")}
     ${TASKS.map((t) => `<option value="t${t.id}">Tarea ${t.id}: ${t.title}</option>`).join("")}
     <option value="errors">❌ Solo mis errores</option></select></label>
   <button class="btn primary" id="go">Empezar</button></div></div>
  <p class="small muted">Banco actual: ${Q.length} preguntas · ${SCEN.length} escenarios (${SCEN.reduce((n, s) => n + s.steps.length, 0)} decisiones).</p>`;
  document.getElementById("go").onclick = () => (location.hash = "#/practicar/" + document.getElementById("sc").value);
}

// ───────── motor de preguntas ─────────
// items: [{q:{q,o,a,e,id?}, ctx?}]  mode: "instant" | "exam"
function runQuiz({ items, title, mode, back, onFinish, minutes }) {
  items.forEach((it) => { it.perm = shuffle(it.q.o.map((_, i) => i)); it.sel = new Set(); it.checked = false; });
  let i = 0; const flags = new Set(); let endAt = minutes ? Date.now() + minutes * 60000 : 0; let timer;
  const isExam = mode === "exam";
  const fmt = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  if (isExam) {
    timer = setInterval(() => { const el = document.getElementById("tm"); if (el) el.textContent = fmt(endAt - Date.now()); if (Date.now() >= endAt) finish(); }, 1000);
    cleanup = () => clearInterval(timer);
  }

  function draw() {
    const it = items[i], q = it.q, multi = q.a.length > 1;
    $app.innerHTML = `
    <div class="prog"><div><b>${title}</b> <span class="muted">· ${i + 1}/${items.length}</span></div>
      ${isExam ? `<div class="timer" id="tm">${fmt(endAt - Date.now())}</div>` : `<a class="small" href="${back}">Salir</a>`}</div>
    <div class="bar"><i style="width:${(100 * (i + (it.checked ? 1 : 0))) / items.length}%;background:var(--accent)"></i></div>
    ${it.ctx ? `<div class="ctx">${it.ctx}</div>` : ""}
    <div class="card"><div class="small muted">${q.t ? `Tarea ${q.t} · ` : ""}${multi ? `Respuesta múltiple: elige ${q.a.length}` : "Elige una"}</div>
      <p style="font-size:1.05rem;margin:.4rem 0 .6rem">${esc(q.q)}</p>
      <div id="opts">${it.perm.map((oi, k) => `<button class="opt ${multi ? "multi" : ""}" data-o="${oi}"><span class="k">${LETTERS[k]}</span><span>${esc(q.o[oi])}</span></button>`).join("")}</div>
      <div id="fb"></div>
      <div class="row" style="margin-top:.8rem" id="ctl"></div></div>
    ${isExam ? `<div class="nav-grid">${items.map((x, n) => `<button data-n="${n}" class="${x.sel.size ? "done" : ""} ${n === i ? "cur" : ""} ${flags.has(n) ? "flag" : ""}">${n + 1}</button>`).join("")}</div>` : ""}`;
    const optEls = [...document.querySelectorAll(".opt")];
    const paint = () => optEls.forEach((el) => {
      const oi = +el.dataset.o; el.classList.toggle("sel", it.sel.has(oi) && !it.checked);
      if (it.checked) { const good = q.a.includes(oi); el.classList.toggle("ok", good); el.classList.toggle("bad", it.sel.has(oi) && !good); }
    });
    optEls.forEach((el) => (el.onclick = () => {
      if (it.checked) return; const oi = +el.dataset.o;
      if (multi) { it.sel.has(oi) ? it.sel.delete(oi) : it.sel.add(oi); } else { it.sel = new Set([oi]); }
      paint(); ctl();
    }));
    const ok = () => it.sel.size === q.a.length && q.a.every((x) => it.sel.has(x));
    function ctl() {
      const c = document.getElementById("ctl");
      if (isExam) {
        c.innerHTML = `<button class="btn" id="pv" ${i ? "" : "disabled"}>←</button><button class="btn" id="fl">${flags.has(i) ? "Quitar marca" : "⚑ Marcar"}</button>
          <button class="btn" id="nx" ${i < items.length - 1 ? "" : "disabled"}>→</button>
          <span style="flex:1"></span><button class="btn primary" id="fin">Finalizar (${items.filter((x) => !x.sel.size).length} sin responder)</button>`;
        document.getElementById("pv").onclick = () => { i--; draw(); };
        document.getElementById("nx").onclick = () => { i++; draw(); };
        document.getElementById("fl").onclick = () => { flags.has(i) ? flags.delete(i) : flags.add(i); draw(); };
        document.getElementById("fin").onclick = finish;
        document.querySelectorAll(".nav-grid button").forEach((b) => (b.onclick = () => { i = +b.dataset.n; draw(); }));
        return;
      }
      if (!it.checked) {
        c.innerHTML = `<button class="btn primary" id="ck" ${it.sel.size === q.a.length ? "" : "disabled"}>Comprobar</button>`;
        document.getElementById("ck").onclick = () => {
          it.checked = true; const good = ok(); it.good = good; if (q.id) record(q.id, good);
          paint();
          document.getElementById("fb").innerHTML = `<div class="fb ${good ? "ok" : "bad"}"><b>${good ? "✔ Correcto" : "✘ Incorrecto"}</b><br>${esc(q.e)}</div>`;
          c.innerHTML = `<button class="btn primary" id="nx">${i < items.length - 1 ? "Siguiente →" : "Ver resultado"}</button>`;
          document.getElementById("nx").onclick = () => (i < items.length - 1 ? (i++, draw()) : finish());
        };
      }
    }
    paint(); ctl();
  }

  function finish() {
    clearInterval(timer);
    items.forEach((it) => { it.good = it.q.a.length === it.sel.size && it.q.a.every((x) => it.sel.has(x)); if (isExam && it.q.id && it.sel.size) record(it.q.id, it.good); });
    const good = items.filter((it) => it.good).length;
    const res = { good, total: items.length, items };
    if (onFinish) return onFinish(res);
    const wrong = items.filter((it) => !it.good);
    $app.innerHTML = `<h1>${title}: resultado</h1>
      <div class="card"><div class="big">${good}/${items.length} <span class="muted" style="font-size:1rem">(${pct(good, items.length)}%)</span></div></div>
      ${wrong.length ? `<h2>Para repasar</h2>${wrong.map(reviewCard).join("")}` : "<p>¡Perfecto! 🎉</p>"}
      <div class="row"><a class="btn primary" href="${location.hash}" onclick="setTimeout(()=>location.reload(),0)">Repetir</a><a class="btn" href="${back}">Volver</a></div>`;
  }
  draw();
}
function reviewCard(it) {
  const q = it.q; const t = q.t && taskOf(q.t);
  return `<div class="card"><div class="small muted">${t ? `Tarea ${t.id} · ${t.title}` : ""}</div><p><b>${esc(q.q)}</b></p>
    <div class="small">✔ Correcta: ${q.a.map((x) => esc(q.o[x])).join(" · ")}</div>
    <div class="fb" style="margin-top:.5rem">${esc(q.e)}</div>${t ? `<p class="small"><a href="#/estudiar/${t.id}">Repasar la ficha de ${t.id} →</a></p>` : ""}</div>`;
}

// ───────── escenarios ─────────
function scenarios(id) {
  if (!id) {
    $app.innerHTML = `<h1>Escenarios</h1><p class="muted">Historias con decisiones encadenadas, como un proyecto real: cada respuesta cambia el siguiente problema. Es la mejor forma de interiorizar <i>por qué</i> se elige cada servicio.</p>
    <div class="grid">${SCEN.map((s) => { const r = P.s[s.id]; return `<a class="card" style="text-decoration:none" href="#/escenarios/${s.id}">
      <div class="row" style="justify-content:space-between"><span class="pill">${s.level}</span><span class="pill">Dominio ${s.d.join(" y ")}</span></div>
      <h3 style="margin-top:.5rem">${s.title}</h3><p class="small muted">${s.story}</p>
      <div class="small">${r ? `Mejor: ${r.best}/${r.total}` : "Sin completar"} · ${s.steps.length} decisiones</div></a>`; }).join("")}</div>`;
    return;
  }
  const s = SCEN.find((x) => x.id === id); if (!s) return scenarios();
  const items = s.steps.map((st) => ({ q: { q: st.q, o: st.o, a: st.a, e: st.e, t: null }, ctx: st.ctx }));
  $app.innerHTML = `<div class="crumb"><a href="#/escenarios">← Escenarios</a></div><h1>${s.title}</h1>
    <div class="card"><p>${s.story}</p><div class="small muted">Tareas: ${s.tasks.map((t) => `<a href="#/estudiar/${t}">${t}</a>`).join(", ")}</div>
    <button class="btn primary" id="st">Empezar</button></div>`;
  document.getElementById("st").onclick = () => runQuiz({
    items, title: s.title, mode: "instant", back: "#/escenarios",
    onFinish: ({ good, total }) => {
      const prev = P.s[s.id]; P.s[s.id] = { best: Math.max(good, prev?.best || 0), total }; save();
      $app.innerHTML = `<h1>${s.title}</h1><div class="card"><div class="big">${good}/${total}</div><p><b>Lección clave:</b> ${s.takeaway}</p></div>
        ${items.filter((x) => !x.good).map(reviewCard).join("")}
        <div class="row"><a class="btn primary" href="#/escenarios/${s.id}" onclick="setTimeout(()=>location.reload(),0)">Repetir</a><a class="btn" href="#/escenarios">Más escenarios</a></div>`;
    },
  });
}

// ───────── examen simulado ─────────
function exam() {
  const n = Math.min(50, Q.length);
  $app.innerHTML = `<h1>Examen simulado</h1><div class="card">
    <p>${n} preguntas con la distribución oficial por dominio (${DOMAINS.map((d) => `D${d.id} ${d.weight}%`).join(" · ")}), <b>sin feedback hasta el final</b>, con temporizador proporcional al examen real (130 min por 65 preguntas).</p>
    <p class="small muted">La nota escalada es solo una estimación orientativa: el examen real usa puntaje escalado compensatorio y 15 preguntas sin puntuar.</p>
    <button class="btn primary" id="go">Comenzar</button></div>`;
  document.getElementById("go").onclick = () => {
    let picked = [];
    DOMAINS.forEach((d) => { const pool = shuffle(Q.filter((q) => domOf(q) === d.id)); picked.push(...pool.slice(0, Math.round((n * d.weight) / 100))); });
    const rest = shuffle(Q.filter((q) => !picked.includes(q)));
    while (picked.length < n && rest.length) picked.push(rest.pop());
    picked = shuffle(picked).slice(0, n);
    runQuiz({
      items: picked.map((q) => ({ q })), title: "Examen", mode: "exam", minutes: Math.round((n * 130) / 65), back: "#/examen",
      onFinish: ({ items }) => {
        const by = DOMAINS.map((d) => { const xs = items.filter((it) => domOf(it.q) === d.id); const g = xs.filter((it) => it.good).length; return { d, g, n: xs.length }; });
        const total = items.filter((it) => it.good).length, p = total / items.length, sc = scaled(p);
        $app.innerHTML = `<h1>Resultado del examen</h1>
        <div class="card row" style="justify-content:space-between"><div><div class="muted small">Puntaje escalado (estimado)</div><div class="big" style="color:${sc >= PASS ? "var(--ok)" : "var(--bad)"}">${sc}</div>
          <div class="small">${sc >= PASS ? "Por encima" : "Por debajo"} del mínimo de ${PASS} · ${total}/${items.length} correctas</div></div></div>
        <h2>Por dominio</h2>${by.map(({ d, g, n: m }) => `<div class="card dom" style="--c:${d.color}"><div class="row" style="justify-content:space-between"><b>D${d.id} · ${d.name}</b><span>${g}/${m} (${pct(g, m)}%)</span></div><div class="bar" style="margin-top:.4rem"><i style="width:${pct(g, m)}%;background:${d.color}"></i></div></div>`).join("")}
        <h2>Revisión de errores y sin responder</h2>${items.filter((it) => !it.good).map(reviewCard).join("") || "<p>Sin errores 🎉</p>"}
        <div class="row"><a class="btn primary" href="#/examen">Nuevo examen</a><a class="btn" href="#/practicar/errors">Practicar mis errores</a></div>`;
      },
    });
  };
}

// ───────── errores / reinicio ─────────
function errors() {
  const w = Q.filter(wrongNow);
  $app.innerHTML = `<h1>Mis errores</h1>
  ${w.length ? `<a class="btn primary" href="#/practicar/errors">Practicar ${w.length} errores</a>` : `<p class="muted">Aún no tienes errores pendientes.</p>`}
  ${w.map((q) => `<div class="card"><div class="small muted">Tarea ${q.t} · fallos: ${P.q[q.id].seen - P.q[q.id].ok}</div><p>${esc(q.q)}</p><a class="small" href="#/estudiar/${q.t}">Ver ficha ${q.t}</a></div>`).join("")}
  <h2>Datos</h2><button class="btn" id="rs">Reiniciar progreso</button>`;
  const b = document.getElementById("rs");
  b.onclick = () => { if (b.dataset.s) { P = { q: {}, s: {} }; save(); errors(); } else { b.dataset.s = 1; b.textContent = "¿Seguro? Pulsa otra vez"; } };
}

route();
})();
