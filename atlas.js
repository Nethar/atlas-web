// Atlas vědění – hledání ve všech svazcích (názvy stránek a hesla rejstříku), bez serveru.
(function () {
  const vstup = document.querySelector(".hledat input");
  if (!vstup) return;
  const box = document.querySelector(".vysledky");
  const R = vstup.dataset.r || "";
  let data = null, vybrany = -1;
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  async function nacti() {
    if (data) return data;
    try { data = await (await fetch(R + "hledani.json")).json(); } catch (e) { data = []; }
    data.forEach(z => { z._n = norm(z.n); z._r = z.r.map(norm); });
    return data;
  }
  function esc(s) { return s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  async function hledej() {
    const q = norm(vstup.value.trim());
    if (q.length < 2) { box.classList.remove("ano"); return; }
    const d = await nacti();
    const slova = q.split(/\s+/);
    const vys = [];
    for (const z of d) {
      let skore = 0, heslo = "";
      if (slova.every(w => z._n.includes(w))) skore = z._n.startsWith(q) ? 3 : 2;
      else {
        const i = z._r.findIndex(r => slova.every(w => r.includes(w)));
        if (i >= 0) { skore = z._r[i].startsWith(q) ? 1.5 : 1; heslo = z.r[i]; }
      }
      if (skore) vys.push([skore, z, heslo]);
    }
    vys.sort((a, b) => b[0] - a[0]);
    vybrany = -1;
    box.innerHTML = vys.length
      ? vys.slice(0, 30).map(([, z, h]) => `<a href="${R}${z.u}">${z.c ? z.c + " " : ""}${esc(z.n)}<small>Svazek ${z.s}${h ? " · heslo „" + esc(h) + "“" : ""}</small></a>`).join("")
      : '<div class="nic">Nic nenalezeno.</div>';
    box.classList.add("ano");
  }
  vstup.addEventListener("input", hledej);
  vstup.addEventListener("focus", hledej);
  vstup.addEventListener("keydown", e => {
    const a = [...box.querySelectorAll("a")];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      vybrany = Math.max(0, Math.min(a.length - 1, vybrany + (e.key === "ArrowDown" ? 1 : -1)));
      a.forEach((x, i) => x.classList.toggle("vyb", i === vybrany));
    } else if (e.key === "Enter" && a.length) {
      location.href = a[Math.max(0, vybrany)].href;
    } else if (e.key === "Escape") { box.classList.remove("ano"); vstup.blur(); }
  });
  document.addEventListener("click", e => { if (!e.target.closest(".hledat")) box.classList.remove("ano"); });
  // „Kde jsme“: aktuální záložku každého řádku posunout doprostřed (na mobilu se řádky posouvají)
  document.querySelectorAll(".kde .rada").forEach(r => {
    const a = r.querySelector("a.akt");
    if (a) r.scrollLeft = a.offsetLeft - r.offsetLeft - (r.clientWidth - a.offsetWidth) / 2;
  });
  // aktuální položku v bočním obsahu posunout do viditelné části
  const akt = document.querySelector(".strom li.akt");
  if (akt) akt.scrollIntoView({ block: "center" });
  document.querySelectorAll(".strom a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("otevreno")));
})();
