#!/usr/bin/env node
// Valida el contenido de data/*.js sin dependencias: node scripts/validate.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
global.window = {};
for (const f of ["lessons", "questions", "scenarios"]) eval(fs.readFileSync(path.join(root, "data", f + ".js"), "utf8"));
const { QUESTIONS: Q, TASKS: T, DOMAINS: D, SCENARIOS: S } = window;

const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const taskIds = new Set(T.map((t) => t.id));

function checkQuestion(x, where, { needT }) {
  if (typeof x.q !== "string" || !x.q.trim()) err(where, "falta `q`");
  if (!Array.isArray(x.o) || x.o.length < 4 || x.o.length > 6) err(where, "`o` debe tener entre 4 y 6 opciones");
  else {
    if (new Set(x.o).size !== x.o.length) err(where, "opciones duplicadas");
    if (!Array.isArray(x.a) || !x.a.length || !x.a.every((i) => Number.isInteger(i) && i >= 0 && i < x.o.length)) err(where, "`a` tiene índices inválidos");
    else if (x.a.length >= x.o.length) err(where, "no pueden ser correctas todas las opciones");
  }
  if (typeof x.e !== "string" || x.e.trim().length < 20) err(where, "`e` (explicación) obligatoria, mínimo 20 caracteres");
  if (needT && !taskIds.has(x.t)) err(where, `tarea \`${x.t}\` no existe en lessons.js`);
}

const ids = new Set();
Q.forEach((q) => {
  const w = `question ${q.id}`;
  if (!/^q\d{3,}$/.test(q.id || "")) err(w, "`id` debe tener forma q123");
  if (ids.has(q.id)) err(w, "id duplicado");
  ids.add(q.id);
  checkQuestion(q, w, { needT: true });
});
S.forEach((s) => {
  if (!/^s\d+$/.test(s.id)) err(`scenario ${s.id}`, "`id` debe tener forma s1");
  if (!s.title || !s.story || !s.takeaway) err(`scenario ${s.id}`, "faltan title/story/takeaway");
  (s.tasks || []).forEach((t) => !taskIds.has(t) && err(`scenario ${s.id}`, `tarea ${t} no existe`));
  if (!s.steps || s.steps.length < 3) err(`scenario ${s.id}`, "mínimo 3 pasos");
  (s.steps || []).forEach((st, i) => { checkQuestion(st, `scenario ${s.id} paso ${i + 1}`, { needT: false }); if (!st.ctx) err(`scenario ${s.id} paso ${i + 1}`, "falta `ctx`"); });
});
T.forEach((t) => {
  if (!D.some((d) => d.id === t.d)) err(`task ${t.id}`, "dominio inexistente");
  if (!t.points?.length || !t.traps?.length) err(`task ${t.id}`, "faltan points o traps");
});

const per = T.map((t) => `${t.id}:${Q.filter((q) => q.t === t.id).length}`).join(" ");
console.log(`Preguntas: ${Q.length} · Escenarios: ${S.length} · Tareas: ${T.length}\nPor tarea → ${per}`);
if (errors.length) { console.error(`\n✘ ${errors.length} error(es):\n` + errors.map((e) => " - " + e).join("\n")); process.exit(1); }
console.log("✔ Datos válidos");
