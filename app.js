// Interfaz de la página. El modelo está en modelo.js; lo que se trae en vivo, en en_linea.js.
(function () {
  "use strict";
  const M = window.Modelo;
  const D = M.D;
  const H = window.NFL_HIST || null;
  const EL = window.EnLinea || null;
  M.recalcular();

  // ---------------- Utilidades ----------------
  // Recarga la página mostrando la pantalla de carga
  const recargarPagina = (texto, ms) => { if (window.Carga) Carga.mostrar(texto || "Cargando…"); setTimeout(() => location.reload(), ms || 0); };
  const $ = (s, el) => (el || document).querySelector(s);
  const f1 = (x) => (x === null || x === undefined || isNaN(x) ? "–" : (Math.round(x * 10) / 10).toFixed(1));
  const f2 = (x) => (x === null || x === undefined || isNaN(x) ? "–" : (Math.round(x * 100) / 100).toFixed(2));
  const f0 = (x) => (x === null || x === undefined || isNaN(x) ? "–" : Math.round(x).toString());
  const pct = (x) => (x === null || x === undefined || isNaN(x) ? "–" : Math.round(x * 100) + "%");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };
  const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  // Las horas vienen en hora del Este de EE.UU.; se muestran en la hora local del dispositivo.
  function fechaCorta(g) {
    if (!g.hora) { const d = new Date(g.fecha + "T12:00:00"); return DIAS[d.getDay()] + " " + d.getDate() + "/" + (d.getMonth() + 1); }
    const d = EL ? EL.inicioUTC(g) : new Date(g.fecha + "T" + g.hora + ":00-04:00");
    return DIAS[d.getDay()] + " " + d.getDate() + "/" + (d.getMonth() + 1) + " " + d.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" });
  }
  const SEM = M.semanaProy;
  const ULTIMA = Math.min(M.ULTIMA_FANTASY, M.SEMANAS);
  const PLAYOFFS = M.cfg.playoffs;
  const nombrePos = (p) => (p === "DST" ? "D/ST" : p);
  // Íconos de línea (mismo trazo en todos los teléfonos, en lugar de emojis)
  const ICONOS = {
    equipo: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    calendario: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    trade: '<path d="m8 3-4 4 4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
    mercado: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    trofeo: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    tarea: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    duda: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
    noticias: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z"/>',
    salud: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    barras: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
    diana: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    buscar: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    gema: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6M2 9h20"/>',
    mas: '<circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>',
    menos: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>',
    estrella: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    sube: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    baja: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
    das: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    recibes: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    ajuste: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  };
  const ico = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n] || ""}</svg>`;
  // Botón (?) con una explicación que se abre al tocarlo
  const ayuda = (texto) => `<button class="q" type="button" data-ayuda="${esc(texto)}" aria-label="Qué significa">?</button>`;
  const titulo = (t, explicacion, extra) => `<div class="tit"><h3>${t}${explicacion ? " " + ayuda(explicacion) : ""}</h3>${extra || ""}</div>`;

  // Colores y logos de los equipos (logos de ESPN; si no cargan, un círculo con el color del equipo)
  const COLOR_EQ = { ARI: "#97233F", ATL: "#A71930", BAL: "#241773", BUF: "#00338D", CAR: "#0085CA", CHI: "#0B162A", CIN: "#FB4F14", CLE: "#311D00",
    DAL: "#003594", DEN: "#FB4F14", DET: "#0076B6", GB: "#203731", HOU: "#03202F", IND: "#002C5F", JAX: "#006778", KC: "#E31837",
    LA: "#003594", LAC: "#0080C6", LV: "#000000", MIA: "#008E97", MIN: "#4F2683", NE: "#002244", NO: "#9F8958", NYG: "#0B2265",
    NYJ: "#125740", PHI: "#004C54", PIT: "#D6A000", SEA: "#002244", SF: "#AA0000", TB: "#D50A0A", TEN: "#0C2340", WAS: "#5A1414" };
  const colorEq = (t) => COLOR_EQ[t] || "#5d6673";
  const SIN_IMG = !!window.claude; // en claude.ai no se cargan imágenes externas
  function logo(t, cls) {
    if (!t || !COLOR_EQ[t]) return "";
    const ab = ({ LA: "lar", WAS: "wsh" }[t] || t).toLowerCase();
    if (SIN_IMG) return `<span class="logo-eq sin ${cls || ""}" style="--c:${colorEq(t)}" title="${esc(M.EQUIPOS[t] || t)}"><b>${t}</b></span>`;
    return `<span class="logo-eq ${cls || ""}" style="--c:${colorEq(t)}" title="${esc(M.EQUIPOS[t] || t)}"><img src="https://a.espncdn.com/i/teamlogos/nfl/500/${ab}.png" alt="${t}" loading="lazy" onerror="this.parentNode.classList.add('sin');this.remove()"><b>${t}</b></span>`;
  }
  function avatar(j, grande) {
    const cls = grande ? "foto-grande" : "";
    if (j.pos === "DST") return `<span class="avatar avatar-dst ${cls}" style="--c:${colorEq(j.t)}">${logo(j.t)}</span>`;
    if (j.foto && !SIN_IMG) return `<img class="${cls} foto" style="--c:${colorEq(j.t)}" src="${esc(j.foto)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;avatar ${cls}&quot; style=&quot;--c:${colorEq(j.t)}&quot;>${esc(j.t)}</span>'">`;
    return `<span class="avatar ${cls}" style="--c:${colorEq(j.t)}">${esc(j.t)}</span>`;
  }
  function jugHTML(j, extra) {
    return `<div class="jug">${avatar(j)}<div style="min-width:0"><div class="nm">${esc(j.n)}</div>
      <div class="mt"><span class="pos ${j.pos}">${nombrePos(j.pos)}</span> ${logo(j.t, "chico")}${esc(j.t)}${extra ? " · " + extra : ""}</div></div></div>`;
  }
  // Botón con foto para elegir a un jugador rápido
  // Botones de jugadores agrupados por posición: una fila por posición que se desliza de lado en el teléfono
  const chipsPorPos = (ids, attrs) => {
    const orden = ["QB", "RB", "WR", "TE", "K", "DST"], g = {};
    ids.forEach((id) => { const p = M.porId[id].pos; (g[p] = g[p] || []).push(id); });
    return `<div class="chips-pos">${orden.concat(Object.keys(g).filter((p) => !orden.includes(p))).filter((p) => g[p]).map((p) =>
      `<div class="chips-fila"><span class="pos ${p}">${nombrePos(p)}</span><div class="chips chips-j">${g[p].map((id) => chipJ(id, attrs(id))).join("")}</div></div>`).join("")}</div>`;
  };
  const chipJ = (id, attrs) => { const j = M.porId[id]; return `<button type="button" class="chip-j" ${attrs}>${avatar(j)}<span>${esc(j.n)}</span><span class="pos ${j.pos}">${nombrePos(j.pos)}</span></button>`; };
  // Rival de un jugador en un partido y qué tan fácil es para su posición (semáforo)
  function rivalHTML(j, pr) {
    if (!pr || pr.bye) return `<span class="tag gris">BYE</span>`;
    const g = pr.g;
    if (!g) return esc(pr.rival || "");
    const op = g.home === j.t ? g.away : g.home;
    const d = ["QB", "RB", "WR", "TE"].includes(j.pos) ? (M.dvp().equipos[op] || {})[j.pos] : null;
    const sem = !d ? "" : d.rank <= 8 ? `<i class="sem verde" title="Rival fácil para ${j.pos}: ${d.rank}º que más puntos permite"></i>` : d.rank >= 25 ? `<i class="sem rojo" title="Rival difícil para ${j.pos}: ${d.rank}º que más puntos permite"></i>` : `<i class="sem amar" title="Rival normal para ${j.pos} (${d.rank}º)"></i>`;
    return `<span class="rival">${g.home === j.t ? "vs" : "@"} ${logo(op, "chico")}${op}${sem}</span>`;
  }
  // Medidor semicircular (0 a 1), para probabilidades
  function medidor(p, etiqueta) {
    const a = Math.PI * (1 - Math.max(0, Math.min(1, p)));
    const x = 60 + 48 * Math.cos(a), y = 58 - 48 * Math.sin(a);
    const color = p >= 0.6 ? "var(--acento)" : p >= 0.4 ? "var(--amarillo)" : "var(--rojo)";
    return `<svg class="medidor" viewBox="0 0 120 70" role="img" aria-label="${pct(p)}">
      <path d="M12 58 A48 48 0 0 1 108 58" class="m-fondo"/>
      ${p > 0.005 ? `<path d="M12 58 A48 48 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" style="stroke:${color}" class="m-valor"/>` : ""}
      <text x="60" y="52" text-anchor="middle" class="m-num" style="fill:${color}">${pct(p)}</text>
      <text x="60" y="67" text-anchor="middle" class="m-lbl">${esc(etiqueta || "")}</text></svg>`;
  }
  function estadoTag(pr) {
    if (!pr || !pr.disp) return "";
    if (pr.bye) return `<span class="tag gris">BYE</span>`;
    const d = pr.disp;
    let html = "";
    if (d.nota) html = `<span class="tag ${d.f === 0 ? "rojo" : d.f < 1 ? "amar" : "gris"}">${esc(d.nota)}</span>`;
    if (d.f > 0 && pr.companeros) html += ` ${companerosTag(pr.companeros)}`;
    return html;
  }
  // Efecto de las bajas de sus compañeros (más volumen, o menos si falta su QB)
  function companerosTag(nota) {
    const sube = /^\+|Sería titular/.test(nota), baja = /no juega/.test(nota);
    const txt = /Sería titular/.test(nota) ? "⭐ Sería titular" : sube && baja ? "↕ Bajas en su equipo" : sube ? "↑ Más balones por bajas" : "↓ Sin su QB titular";
    return `<span class="tag ${sube && !baja ? "verde" : baja && !sube ? "amar" : "azul"}" title="${esc(nota)}">${txt}</span>`;
  }
  function linea(s, pos) { // línea de estadísticas proyectadas
    if (!s) return "";
    if (pos === "DST") return `${f1(s.sk)} sacks · ${f1(s.int + s.fr)} pérdidas · ${f0(s.pa)} pts permitidos`;
    const p = [];
    if (pos === "QB") {
      p.push(`${f0(s.pyd)} yd pase`, `${f1(s.ptd)} TD`, `${f1(s.int)} INT`);
      if (s.ryd > 8) p.push(`${f0(s.ryd)} yd carrera`);
    } else if (pos === "RB") {
      p.push(`${f1(s.car)} acarreos`, `${f0(s.ryd)} yd`, `${f1(s.rec)} rec`, `${f0(s.recyd)} yd rec`, `${f1(s.rtd + s.rectd)} TD`);
    } else {
      p.push(`${f1(s.rec)} rec`, `${f0(s.recyd)} yd`, `${f1(s.rectd)} TD`);
      if (s.ryd > 5) p.push(`${f0(s.ryd)} yd carrera`);
    }
    return p.join(" · ");
  }
  function semanaSelect(id, valor, desde) {
    let o = "";
    for (let w = desde || 1; w <= M.SEMANAS; w++) o += `<option value="${w}" ${w === valor ? "selected" : ""}>Semana ${w}${PLAYOFFS.includes(w) ? " (playoffs)" : ""}</option>`;
    return `<select id="${id}">${o}</select>`;
  }
  // Gráfica de barras con rango (bigote de semana mala a semana buena), playoffs sombreados y eje
  function graficaSVG(datos, alto) { // datos: [{x, y, lo?, hi?, tipo, titulo, playoff?, nota?}]
    const W = Math.max(300, Math.min(640, (window.innerWidth || 640) - 70)), Hh = alto || 170, padL = 30, padB = 22, padT = 14;
    const max = Math.max(5, ...datos.map((d) => Math.max(d.y, d.hi || 0)));
    const paso = max > 120 ? 40 : max > 60 ? 20 : max > 25 ? 10 : 5;
    const top = Math.ceil(max / paso) * paso;
    const bw = (W - padL - 4) / datos.length;
    const Y = (v) => Hh - padB - ((Hh - padB - padT) * Math.max(0, v)) / top;
    let s = `<svg class="grafica" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" role="img" style="height:${Hh}px">`;
    for (let v = 0; v <= top; v += paso) s += `<line x1="${padL}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" class="eje"/><text x="${padL - 4}" y="${Y(v) + 3}" text-anchor="end">${v}</text>`;
    datos.forEach((d, i) => {
      const x0 = padL + i * bw;
      if (d.playoff) s += `<rect x="${x0}" y="${padT - 6}" width="${bw}" height="${Hh - padB - padT + 6}" class="zona-po"/>`;
      const x = x0 + bw * 0.18, w = bw * 0.64, y = Y(d.y);
      const clase = d.tipo === "real" ? "b-real" : d.tipo === "bye" ? "b-bye" : "b-proy";
      s += `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(0, Hh - padB - y)}" rx="3" class="${clase}"><title>${esc(d.titulo || "")}</title></rect>`;
      if (d.lo !== undefined && d.hi !== undefined && d.y > 0) {
        const cx = x + w / 2;
        s += `<line x1="${cx}" x2="${cx}" y1="${Y(d.hi)}" y2="${Y(d.lo)}" class="bigote"/><line x1="${cx - 5}" x2="${cx + 5}" y1="${Y(d.hi)}" y2="${Y(d.hi)}" class="bigote"/><line x1="${cx - 5}" x2="${cx + 5}" y1="${Y(d.lo)}" y2="${Y(d.lo)}" class="bigote"/>`;
      }
      s += `<text x="${x + w / 2}" y="${Hh - 7}" text-anchor="middle">${esc(d.x)}</text>`;
      if (d.y > 0) s += `<text x="${x + w / 2}" y="${(d.hi !== undefined ? Y(d.hi) : y) - 3}" text-anchor="middle" class="val">${f0(d.y)}</text>`;
      if (d.nota) s += `<text x="${x + w / 2}" y="${Y(0) - 4}" text-anchor="middle" class="nota-g">${esc(d.nota)}</text>`;
    });
    return s + "</svg>";
  }

  // ---------------- Roster ----------------
  const porNombre = {};
  M.jugadores.forEach((j) => { porNombre[j.n.toLowerCase()] = porNombre[j.n.toLowerCase()] || j.id; });
  function resolver(nombre) {
    const n = nombre.toLowerCase().trim();
    if (!n) return null;
    if (porNombre[n]) return porNombre[n];
    const dst = n.match(/^(.+?)\s*d\/?st$/);
    if (dst) { const t = M.TEAMS.find((t) => M.MASCOTA(t).toLowerCase() === dst[1].trim()); if (t) return "DST_" + t; }
    const j = M.jugadores.find((j) => j.n.toLowerCase().includes(n));
    return j ? j.id : null;
  }
  const ligaMia = D.liga && D.liga.equipos ? D.liga.equipos.find((e) => e.mio) : null;
  const SY = window.Sync;
  // Dirección de esta página para que el botón de ESPN mande la liga directo (no aplica abierta como archivo ni en claude.ai)
  const DESTINO = /^https?:$/.test(location.protocol) && !window.claude ? location.origin + location.pathname : null;
  let roster = [], origenRoster = "", irMio = [];
  // Quiénes de un equipo de la liga están en su lista de lesionados (IR) de ESPN
  const irDe = (e) => (e && e.ir ? e.ir.filter((id) => M.porId[id]) : []);
  function cargarRoster() {
    const r = SY.estado.roster;
    irMio = ligaMia ? irDe(ligaMia) : [];
    // Con la liga de ESPN conectada, el roster siempre es el de ESPN (se pone al día con ⟳ Actualizar)
    if (ligaMia) { roster = ligaMia.jugadores.filter((id) => M.porId[id]); origenRoster = "tu liga de ESPN"; }
    else if (r && r.length) { roster = r.filter((id) => M.porId[id]); origenRoster = "tu lista"; }
    else { roster = []; origenRoster = "tu lista (vacía por ahora)"; }
  }
  cargarRoster();
  const guardarRoster = () => { SY.estado.roster = roster.slice(); SY.guardar(); invalidar(); };
  const seguido = (id) => SY.estado.seguimiento.some((x) => x.id === id);
  const enRoster = (id) => roster.includes(id);
  // ---------------- Límites del roster ----------------
  // En ESPN: máximo de jugadores = titulares + banca; los de IR no cuentan contra ese máximo,
  // pero para sacar a alguien de IR necesitas un lugar libre (si no, hay que soltar a alguien).
  // Si un jugador en IR ya no está lesionado, ESPN no te deja agregar ni cambiar hasta que lo actives.
  const activos = () => roster.filter((id) => !irMio.includes(id));
  function plantilla() {
    const max = M.cfg.rosterMax, n = activos().length;
    const irSlots = M.cfg.ir || 0;
    return {
      sabe: !!ligaMia, // sin liga no sabemos cuántos lugares tienes: se asume que el roster está lleno
      max, activos: n, libres: ligaMia ? Math.max(0, max - n) : 0, sobran: ligaMia ? Math.max(0, n - max) : 0,
      banca: M.cfg.banca, irSlots, irUsados: irMio.length, irLibres: Math.max(0, irSlots - irMio.length),
      irConocido: !!(ligaMia && Array.isArray(ligaMia.ir)),
      ilegales: irMio.filter((id) => !M.elegibleIR(M.porId[id])),
    };
  }
  // ¿Cabe uno más de su posición? (algunas ligas limitan, p. ej., a 4 QB por roster)
  const cabePos = (ids, id) => {
    const p = M.porId[id].pos, lim = (M.cfg.limitesPos || {})[p];
    return !lim || ids.filter((x) => M.porId[x] && M.porId[x].pos === p).length < lim;
  };

  // Lista para autocompletar
  const etiqueta = (j) => `${j.n} (${nombrePos(j.pos)}, ${j.t})`;
  const porEtiqueta = {};
  $("#listaJugadores").innerHTML = M.tabla.map((x) => { porEtiqueta[etiqueta(x.j)] = x.j.id; return `<option value="${esc(etiqueta(x.j))}">`; }).join("");
  const desdeEntrada = (v) => porEtiqueta[v] || resolver(v.replace(/\s*\(.*\)$/, ""));

  // Dueño en la liga (si se conectó ESPN)
  const duenoDe = {};
  if (D.liga && D.liga.equipos) D.liga.equipos.forEach((e) => e.jugadores.forEach((id) => (duenoDe[id] = e)));
  // ¿Está libre? Con la liga conectada, de verdad; sin ella, si está en menos de la mitad de las ligas de ESPN
  const esLibre = (id) => !enRoster(id) && (D.liga ? !duenoDe[id] : !M.porId[id].espn || M.porId[id].espn.own < 50);

  // Cambio de valor desde la semana pasada (historial que guarda la actualización diaria)
  function valorPrevio(id) {
    if (!H || !H.valor) return null;
    const w = D.ultimaSemana;
    if (!H.valor[w]) return null;
    return H.valor[w][id] || 0;
  }
  function tendenciaHTML(x) {
    const p = valorPrevio(x.j.id);
    if (p === null) return "";
    const d = x.valor - p;
    if (Math.abs(d) < 2) return `<span class="tend igual" title="Sin cambio desde la semana pasada">=</span>`;
    return d > 0 ? `<span class="tend sube" title="Su valor subió ${d} desde la semana pasada">▲${d}</span>` : `<span class="tend baja" title="Su valor bajó ${-d} desde la semana pasada">▼${-d}</span>`;
  }

  function pintarSubtitulo() {
    $("#subtitulo").textContent =
      `Temporada ${D.temporada} · estadísticas hasta la semana ${D.ultimaSemana} · proyectando la semana ${SEM} · ` +
      `actualizado ${fechaLegible(D.generado)}`;
    const corto = $("#subCorto");
    if (corto) {
      const f = new Date(D.generado + ":00");
      corto.textContent = `Semana ${SEM} · al día ${isNaN(f) ? D.generado.slice(5, 10) : f.getDate() + " " + ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][f.getMonth()]}`;
    }
    const t = $("#estadoEspn");
    if (t) {
      // Lo que importa es si tu liga está conectada; si faltan los datos generales de ESPN, se avisa aparte
      t.className = "tag " + (D.liga ? "verde" : "amar");
      t.textContent = D.liga ? "Liga conectada" : "Liga sin conectar";
      t.title = (D.liga ? "Tu liga de ESPN está conectada. " : "Conecta tu liga de ESPN en Ajustes. ") +
        (D.fuenteEspn ? "Lesiones, proyecciones y % en ligas de ESPN al día" + (espnVivo ? " (al momento)." : ".") : "No se pudieron leer los datos de ESPN; se usan solo las estadísticas oficiales de la NFL.");
      if (!D.fuenteEspn) t.textContent += " · sin datos de ESPN";
      t.style.cursor = "pointer";
      t.onclick = () => abrir("ajustes");
    }
  }

  // ---------------- Pestañas ----------------
  const render = {};
  // Siempre abre en "Mi equipo" (la pantalla de esta semana), salvo que el enlace pida otra pestaña
  let actual = new URLSearchParams(location.search).get("tab") || "equipo";
  function abrir(tab) {
    if (!render[tab]) tab = "equipo";
    actual = tab; guardar("nflf_tab", tab);
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    document.querySelectorAll(".tab").forEach((s) => s.classList.toggle("on", s.id === "tab-" + tab));
    render[tab]();
  }
  $("#tabs").addEventListener("click", (e) => { const b = e.target.closest("button[data-tab]"); if (b) { abrir(b.dataset.tab); window.scrollTo(0, 0); } });
  function repintar() { render[actual](); }

  // Explicaciones (?) y enlaces internos
  document.addEventListener("click", (e) => {
    const q = e.target.closest("[data-ayuda]");
    const abierta = $(".globo");
    if (abierta && (!q || abierta.dataset.de !== q.dataset.ayuda)) abierta.remove();
    if (q && !(abierta && abierta.dataset.de === q.dataset.ayuda)) {
      e.stopPropagation();
      const g = document.createElement("div");
      g.className = "globo"; g.dataset.de = q.dataset.ayuda; g.textContent = q.dataset.ayuda;
      document.body.appendChild(g);
      const r = q.getBoundingClientRect();
      const ancho = Math.min(300, window.innerWidth - 24);
      g.style.width = ancho + "px";
      g.style.left = Math.max(12, Math.min(window.innerWidth - ancho - 12, r.left + window.scrollX - ancho / 2)) + "px";
      g.style.top = r.bottom + window.scrollY + 6 + "px";
    }
    const ir = e.target.closest("[data-ir]");
    if (ir) { e.preventDefault(); if (ir.dataset.vm) vistaMercado = ir.dataset.vm; abrir(ir.dataset.ir); window.scrollTo(0, 0); }
  });

  // ---------------- Cálculos compartidos (se guardan hasta que algo cambie) ----------------
  let cache = {};
  function invalidar() { cache = {}; Object.keys(conStats).forEach((k) => delete conStats[k]); }
  function recalcularTodo() { M.recalcular(); invalidar(); }
  function varianza(al) {
    return M.sum(al.titulares.filter((t) => t.id).map((t) => { const f = M.porId[t.id].fila; const d = (t.pr && t.pr.disp ? t.pr.disp.f : 1); return (f.sd * d) ** 2 * (t.restante !== undefined ? t.restante : 1); }));
  }
  // ---------------- Partidos ya empezados de la semana en curso ----------------
  // Si el partido de un jugador ya empezó: sus puntos reales (lo que lleva) y qué parte del partido falta.
  // Viene del marcador en vivo de ESPN; si no está, de las estadísticas de data.js.
  const conStats = {};
  function equipoConStats(t, w) {
    const k = t + "|" + w;
    if (conStats[k] === undefined) conStats[k] = M.tabla.some((f) => f.j.t === t && f.j.pos !== "DST" && f.reales.some((r) => r.w === w));
    return conStats[k];
  }
  function estadoJugador(j, w) {
    if (!j || w !== SEM) return null;
    if (vivo && vivo.semana === w) {
      const pv = puntosVivo(j);
      if (pv) return pv.g.estado === "pre" ? null : { pts: pv.pts, restante: pv.restante, g: pv.g, final: pv.g.estado === "post" };
    }
    const g = M.partidoDe[j.t + "|" + w];
    if (!g) return null;
    const ini = EL ? EL.inicioUTC(g) : null;
    if (!g.jugado && !(ini && ini.getTime() <= Date.now())) return null;
    const r = j.fila && j.fila.reales.find((x) => x.w === w);
    if (r) return { pts: r.pts, restante: 0, g, final: true };
    // Ya se jugó y su equipo tiene estadísticas, pero él no: no jugó
    if (g.jugado && (j.pos === "DST" || equipoConStats(j.t, w))) return { pts: 0, restante: 0, g, final: true };
    // Ya empezó pero todavía no hay datos: se queda bloqueado con su proyección
    return { pts: 0, restante: 1, g, sinDatos: true };
  }
  const enJuego = (id) => estadoJugador(M.porId[id], SEM);
  // Titulares de ESPN de un equipo de la liga (solo si son de la semana en curso)
  function titularesDe(e) {
    if (!e || !D.liga || D.liga.semana !== SEM) return null;
    if (e.mio) return titularesEspn();
    return e.titulares ? e.titulares.filter((id) => M.porId[id]) : null;
  }
  // Alineación de una semana; en la semana en curso toma en cuenta los partidos que ya empezaron
  function alin(ids, w, equipo) {
    // Los que están en IR no se pueden alinear esta semana
    const ir = irDe(equipo);
    if (ir.length && w === SEM) ids = ids.filter((id) => !ir.includes(id));
    if (w !== SEM) return M.alineacion(ids, w);
    return M.alineacion(ids, w, null, { enJuego, titulares: titularesDe(equipo) });
  }
  function rivalDe(w) {
    if (!D.liga || !ligaMia) return null;
    const periodo = periodoDeSemana(w);
    const m = (D.liga.calendario || []).find((c) => c.p === periodo && (c.h === ligaMia.id || c.a === ligaMia.id));
    if (!m) return null;
    const id = m.h === ligaMia.id ? m.a : m.h;
    return D.liga.equipos.find((e) => e.id === id) || null;
  }
  function periodoDeSemana(w) {
    const per = (M.cfg && D.liga && D.liga.cfg && D.liga.cfg.periodos) || null;
    if (per) for (const [p, ws] of Object.entries(per)) if (ws.includes(w)) return +p;
    return w;
  }
  function enfrentamiento(w, rival) {
    const mi = alin(roster, w, ligaMia);
    if (!rival) return { mi, su: null, p: null };
    const su = alin(rival.jugadores, w, rival);
    const p = M.phi((mi.pts - su.pts) / Math.sqrt(varianza(mi) + varianza(su) + 1));
    return { mi, su, p };
  }
  function simulacion() {
    if (cache.sim !== undefined) return cache.sim;
    if (!D.liga || !D.liga.equipos || !(D.liga.calendario || []).length) return (cache.sim = null);
    const cfgL = D.liga.cfg || {};
    const liga = {
      equipos: D.liga.equipos.map((e) => ({ id: e.id, jugadores: e.mio ? roster : e.jugadores, titulares: titularesDe(e), w: e.w || 0, pf: e.pf || 0 })),
      enJuego: { w: SEM, fn: enJuego },
      calendario: D.liga.calendario, periodos: cfgL.periodos || null,
      lugaresPlayoff: cfgL.lugaresPlayoff || 4, periodoActual: D.liga.periodo || 1,
    };
    try { cache.sim = M.simularLiga(liga, 2500); } catch (e) { console.error(e); cache.sim = null; }
    return cache.sim;
  }
  function rankingRosters() {
    if (cache.rank !== undefined) return cache.rank;
    if (!D.liga || !D.liga.equipos) return (cache.rank = null);
    const filas = D.liga.equipos.map((e) => ({ e, ros: M.puntosRestoTemporada(e.mio ? roster : e.jugadores) })).sort((a, b) => b.ros - a.ros);
    filas.forEach((f, i) => (f.lugar = i + 1));
    return (cache.rank = filas);
  }

  // ---------------- Datos en vivo (ESPN, clima, Sleeper) ----------------
  let espnVivo = false, noticiasCache = {}, sleeper = null, vivo = null, timerVivo = null;
  function aplicarEspnVivo(mapa) {
    let n = 0;
    M.jugadores.forEach((j) => {
      let e = null;
      if (j.pos === "DST") {
        const id = Object.entries({ 1: "ATL", 2: "BUF", 3: "CHI", 4: "CIN", 5: "CLE", 6: "DAL", 7: "DEN", 8: "DET", 9: "GB", 10: "TEN", 11: "IND", 12: "KC", 13: "LV", 14: "LA", 15: "MIA", 16: "MIN", 17: "NE", 18: "NO", 19: "NYG", 20: "NYJ", 21: "PHI", 22: "ARI", 23: "PIT", 24: "LAC", 25: "SF", 26: "SEA", 27: "TB", 28: "WAS", 29: "CAR", 30: "JAX", 33: "BAL", 34: "HOU" }).find(([, t]) => t === j.t);
        if (id) e = mapa[-16000 - +id[0]];
        if (e) { j.espn = Object.assign({}, j.espn || {}, { own: e.own, ps: e.ps, pt: e.pt }); n++; }
        return;
      }
      if (j.eid) e = mapa[j.eid];
      if (!e) return;
      j.espn = Object.assign({}, j.espn || {}, { inj: e.inj, own: e.own, ps: e.ps, pt: e.pt, ol: e.ol || (j.espn && j.espn.ol), nd: e.nd });
      n++;
    });
    return n;
  }
  // Lo que llega en vivo (ESPN, clima) se junta y se recalcula una sola vez, sin trabar la pantalla
  let timerRecalculo = null;
  function programarRecalculo() {
    clearTimeout(timerRecalculo);
    timerRecalculo = setTimeout(() => {
      const hacer = () => { recalcularTodo(); pintarSubtitulo(); repintar(); };
      if (window.requestIdleCallback) requestIdleCallback(hacer, { timeout: 1500 }); else hacer();
    }, 400);
  }
  function cargarEnVivo() {
    if (!EL) return;
    // 1) ESPN al momento (lesiones y proyecciones), 2) clima de la semana, 3) tendencias de Sleeper
    EL.espnJugadores(D.temporada, SEM).then((mapa) => {
      if (aplicarEspnVivo(mapa) > 100) { espnVivo = true; D.fuenteEspn = true; programarRecalculo(); }
    }).catch((e) => console.warn("ESPN al momento:", e.message));
    cargarClima(SEM);
    EL.tendencias().then((t) => { sleeper = t; if (actual === "objetivos" || actual === "jugadores") repintar(); }).catch(() => {});
    revisarVivo();
  }
  const climaPedido = {};
  function cargarClima(w) {
    if (!EL || climaPedido[w]) return;
    climaPedido[w] = true;
    const juegos = M.partidos.filter((g) => g.w === w).map((g) => Object.assign({}, g, { estadio: (D.partidos.find((p) => p[0] === g.id) || [])[11] || "" }));
    EL.clima(juegos).then((c) => {
      const ids = Object.keys(c);
      if (!ids.length) return;
      ids.forEach((id) => M.ponerClima(id, c[id]));
      programarRecalculo();
    }).catch(() => {});
  }
  function climaTexto(g) {
    const c = M.clima[g.id];
    if (g.techo === "dome" || g.techo === "closed") return "Techado";
    if (!c) return "";
    const mph = Math.round(c.viento / 1.609), t = Math.round(c.temp);
    const partes = [`${t}°C`, `viento ${mph} mph`];
    if (c.nieve >= 0.3) partes.push("nieve"); else if (c.lluvia >= 0.5) partes.push("lluvia");
    return partes.join(" · ");
  }
  function climaTag(g) {
    const ef = M.efectoClima(g);
    const txt = climaTexto(g);
    if (!txt) return "";
    return `<span class="tag ${ef.nota ? "amar" : "gris"}" title="${ef.nota ? "Puede bajar el juego aéreo y a los pateadores" : "Pronóstico a la hora del partido"}">${ef.nota ? "🌬️ " : ""}${esc(txt)}</span>`;
  }

  // Marcador en vivo de tu alineación
  function revisarVivo() {
    if (!EL) return;
    const hoy = new Date().getDay(); // los partidos son jue, dom, lun (y a veces sáb/vie)
    const hayPartidosCerca = M.partidos.some((g) => { if (g.jugado && g.w < SEM - 1) return false; const ini = EL.inicioUTC(g); return ini && Math.abs(ini - Date.now()) < 6 * 3600000; });
    // También si ya empezó algún partido de esta semana (p. ej. el del jueves visto el sábado)
    const yaEmpezo = M.partidos.some((g) => { if (g.w !== SEM) return false; const ini = EL.inicioUTC(g); return g.jugado || (ini && ini <= Date.now()); });
    if (!hayPartidosCerca && !yaEmpezo && ![0, 1, 4].includes(hoy)) return;
    EL.enVivo(D.temporada, null).then((v) => {
      const firma = (x) => x ? JSON.stringify(x.juegos.map((g) => [g.id, g.estado, g.home.pts, g.away.pts])) + Object.keys(x.porEid).length : "";
      const cambio = firma(v) !== firma(vivo);
      vivo = v;
      // Los puntos reales cambian la proyección de la semana: se vuelve a calcular
      if (cambio && v.semana === SEM && v.juegos.some((g) => g.estado !== "pre")) {
        invalidar();
        const ocupado = document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
        if (actual === "equipo" && !ocupado) repintar(); else if (actual === "equipo") pintarVivo();
      } else if (actual === "equipo") pintarVivo();
      clearTimeout(timerVivo);
      if (v.juegos.some((g) => g.estado === "in")) timerVivo = setTimeout(revisarVivo, 60000);
    }).catch((e) => console.warn("En vivo:", e.message));
  }
  function puntosVivo(j) {
    if (!vivo) return null;
    const pe = vivo.porEquipo[j.t];
    if (!pe) return null;
    const g = pe.g;
    if (g.estado === "pre") return { pts: 0, g, restante: 1 };
    if (j.pos === "DST") {
      const yo = vivo.equipos[j.t], el = vivo.equipos[pe.rival];
      if (!yo || !el) return { pts: 0, g, restante: g.restante };
      const pa = pe.esLocal ? g.away.pts : g.home.pts;
      const f = [0, pe.rival, el.capturas, el.perdidasInt, el.perdidasFum, el.perdidasFum, yo.tdDef, yo.safeties, 0, pa, el.yardas];
      // Los puntos permitidos y yardas solo cuentan completos al final; antes se prorratean
      const parcial = M.puntosDST(f) - (g.restante > 0 ? (M.puntosDST(f) - M.puntosDST([0, 0, el.capturas, el.perdidasInt, el.perdidasFum, el.perdidasFum, yo.tdDef, yo.safeties, 0, 999, 9999])) * g.restante : 0);
      return { pts: parcial, g, restante: g.restante };
    }
    const s = j.eid ? vivo.porEid[j.eid] : null;
    if (!s) return { pts: 0, g, restante: g.restante };
    if (j.pos === "K") return { pts: s.k ? M.puntosK([s.k.fg, Array(s.k.fgFallados).fill(0), s.k.pat, s.k.patFallados]) : 0, g, restante: g.restante, s };
    return { pts: M.puntos(s, j.pos, true), g, restante: g.restante, s };
  }
  function pintarVivo() {
    const el = $("#envivo");
    if (!el || !vivo) return;
    const empezados = vivo.juegos.filter((g) => g.estado !== "pre");
    if (!empezados.length) { el.innerHTML = ""; return; }
    // Semana de los marcadores
    const w = M.partidos.find((g) => vivo.juegos.some((v) => (v.home.t === g.home && v.away.t === g.away)) && Math.abs(new Date(g.fecha) - new Date(vivo.juegos[0].fecha)) < 6 * 86400000);
    const semana = vivo.semana || (w ? w.w : SEM);
    const calc = (ids, equipo) => {
      const al = alin(ids, semana, equipo);
      let real = 0, final = 0, varR = 0;
      const filas = al.titulares.map((t) => {
        if (!t.id) return { t, pv: null };
        const j = M.porId[t.id], pv = puntosVivo(j);
        const r = pv ? pv.restante : 1;
        const proy = t.proy !== undefined ? t.proy : t.pts || 0;
        const fin = (pv ? pv.pts : 0) + proy * r;
        real += pv ? pv.pts : 0; final += fin;
        varR += ((j.fila ? j.fila.sd : 5) ** 2) * r;
        return { t, j, pv, fin };
      });
      return { filas, real, final, varR };
    };
    const yo = calc(roster, ligaMia);
    const rival = rivalDe(semana);
    const el2 = rival ? calc(rival.jugadores, rival) : null;
    const p = el2 ? M.phi((yo.final - el2.final) / Math.sqrt(yo.varR + el2.varR + 1)) : null;
    const fila = (x) => {
      if (!x.j) return `<tr><td><b>${x.t.slot}</b></td><td class="malo" colspan="3">vacío</td></tr>`;
      const g = x.pv && x.pv.g;
      const est = !g ? "–" : g.estado === "pre" ? "Por jugar" : g.estado === "post" ? "Final" : esc(g.detalle);
      return `<tr class="clic" data-j="${x.j.id}"><td><b>${x.t.slot}</b></td><td>${esc(x.j.n)} <span class="nota">${esc(x.j.t)}</span><div class="nota">${est}</div></td>
        <td class="n grande">${f1(x.pv ? x.pv.pts : 0)}</td><td class="n nota">${f1(x.fin)}</td></tr>`;
    };
    el.innerHTML = `<div class="panel bloque vivo">${titulo(`<span class="punto-vivo"></span> En vivo · semana ${semana}`, "Puntos reales de tu alineación mientras se juegan los partidos (ESPN), con el puntaje de tu liga. Los que ya jugaron se quedan donde los tenías en ESPN. 'Final' estima cómo terminará cada uno: lo que lleva más su proyección para el tiempo que falta. Se actualiza cada minuto.", `<span class="nota">actualizado ${new Date(vivo.hora).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" })}</span>`)}
      <div class="marcador grande-m">
        <div class="eq">${esc(ligaMia ? ligaMia.nombre : "Tu alineación")}</div><div class="pt">${f1(yo.real)} <span class="nota">→ ${f0(yo.final)}</span></div>
        ${el2 ? `<div class="eq">${esc(rival.nombre)}</div><div class="pt">${f1(el2.real)} <span class="nota">→ ${f0(el2.final)}</span></div>` : ""}
      </div>
      ${p !== null ? `<div class="prob"><i class="h" style="width:${p * 100}%"></i><i class="a" style="width:${(1 - p) * 100}%"></i></div><div class="fila entre mini"><span>Tú ${pct(p)}</span><span>${esc(rival.abrev || rival.nombre)} ${pct(1 - p)}</span></div>` : ""}
      <details class="detalles" open><summary>Tus jugadores</summary><table class="mini"><thead><tr><th>Puesto</th><th>Jugador</th><th class="n">Lleva</th><th class="n">Final</th></tr></thead><tbody>${yo.filas.map(fila).join("")}</tbody></table></details>
      ${el2 ? `<details class="detalles"><summary>Jugadores de ${esc(rival.nombre)}</summary><table class="mini"><tbody>${el2.filas.map(fila).join("")}</tbody></table></details>` : ""}
      <p class="nota">${titularesDe(ligaMia) ? "Los que ya jugaron cuentan como los alineaste en ESPN; los que faltan, con la alineación recomendada." : "Usa tu alineación recomendada; si alineaste distinto en ESPN, tus puntos reales pueden variar."}</p></div>`;
    conectarClics(el);
  }

  // ================= MI EQUIPO =================
  let rivalElegido = null, semEquipo = SEM;
  let comparar = leer("nflf_comparar") || [];
  // "Más análisis" abierto en PC y cerrado en el teléfono, a menos que lo hayas cambiado
  const masAbierto = () => { const v = leer("nflf_mas"); return v === null || v === undefined ? window.innerWidth >= 900 : !!v; };
  render.equipo = function () {
    const el = $("#tab-equipo");
    cargarClima(semEquipo);
    const otros = D.liga ? D.liga.equipos.filter((e) => !e.mio) : [];
    let rival = null;
    if (ligaMia) rival = rivalElegido ? otros.find((e) => String(e.id) === String(rivalElegido)) : rivalDe(semEquipo);
    const enf = enfrentamiento(semEquipo, rival);
    const al = enf.mi;
    const sdMia = Math.sqrt(varianza(al));
    // Proyección por semana con rango
    const resto = []; let totalResto = 0;
    for (let w = SEM; w <= ULTIMA; w++) {
      const a = w === semEquipo ? al : alin(roster, w, ligaMia), sd = Math.sqrt(varianza(a));
      totalResto += a.pts;
      const byes = roster.filter((id) => M.byes[M.porId[id].t] === w && M.porId[id].pos !== "DST").length;
      resto.push({ x: "S" + w, y: a.pts, lo: Math.max(0, a.pts - M.RANGO * sd), hi: a.pts + M.RANGO * sd, tipo: "proy", playoff: PLAYOFFS.includes(w),
        nota: byes ? byes + " bye" : "", titulo: `Semana ${w}: ${f1(a.pts)} pts (${f0(a.pts - M.RANGO * sd)}–${f0(a.pts + M.RANGO * sd)})${byes ? ` · ${byes} en bye` : ""}` });
    }
    // Alertas
    const alertas = [];
    const alerta = (tipo, ico, html, id) => `<li class="al-${tipo} ${id ? "clic" : ""}" ${id ? `data-j="${id}"` : ""}><span class="al-ico" aria-hidden="true">${ico}</span><span>${html}</span></li>`;
    if (roster.length && semEquipo === SEM) alertasRoster().forEach(([tipo, ico, html, id]) => alertas.push(alerta(tipo, ico, html, id)));
    if (roster.length) al.titulares.forEach((t) => {
      if (!t.id) { alertas.push(alerta("rojo", "➕", `<b>${t.slot}</b>: no tienes a nadie para este puesto. Busca en <a href="#" data-ir="objetivos" data-vm="waivers">Mercado</a>.`)); return; }
      if (t.jugado) return; // ya jugó o está jugando: no hay nada que hacer
      const d = t.pr.disp, n = esc(M.porId[t.id].n);
      if (t.pr.bye) alertas.push(alerta("amar", "💤", `<b>${n}</b> descansa (bye) esta semana.`, t.id));
      else if (d && d.f < 1 && d.nota) alertas.push(alerta(d.f < 0.5 ? "rojo" : "amar", "🚑", `<b>${n}</b>: ${esc(d.nota)}.${d.f < 0.5 ? " Ten listo a un suplente." : ""}`, t.id));
    });
    al.banca.forEach((b) => { if (b.jugado) return; const d = b.pr.disp; if (d && d.f === 0 && d.nota && !b.pr.bye && /Fuera|IR|lesionados/.test(d.nota)) alertas.push(alerta("gris", "🩹", `${esc(M.porId[b.id].n)} (banca): ${esc(d.nota)}.`, b.id)); });
    const sim = simulacion();
    const rank = rankingRosters();
    const miRank = rank && ligaMia ? rank.find((f) => f.e.mio) : null;
    const piso = (x) => Math.max(0, x.pr.pts - M.RANGO * M.porId[x.id].fila.sd * (x.pr.disp.f || 0));
    const techo = (x) => x.pr.pts + M.RANGO * M.porId[x.id].fila.sd * (x.pr.disp.f || 0);
    // Proyección de un titular promedio por posición (para la barrita de cada jugador)
    const refPos = {};
    ["QB", "RB", "WR", "TE", "K", "DST"].forEach((p) => {
      const n = (M.cfg.slots[p] || 1) * M.cfg.equipos;
      refPos[p] = M.mean(M.tabla.filter((f) => f.j.pos === p && !f.sem.bye).sort((a, b) => b.sem.pts - a.sem.pts).slice(0, n).map((f) => f.sem.pts)) || 10;
    });
    const filaAl = (x, banca) => {
      if (!x.id) return `<tr><td><span class="slot">${x.slot}</span></td><td colspan="6" class="malo">Sin jugador para este puesto</td></tr>`;
      const j = M.porId[x.id], pr = x.pr;
      const g = pr.g;
      if (x.jugado) return filaJugado(x, j, banca);
      return `<tr class="clic" data-j="${j.id}">
        <td><span class="slot ${banca ? "bn" : ""}">${banca ? "BN" : x.slot}</span></td>
        <td>${jugHTML(j)}<div class="solo-movil mt-al">${rivalHTML(j, pr)} ${pr.bye ? "" : estadoTag(pr)}</div></td>
        <td class="ocultar-movil">${rivalHTML(j, pr)}${g && climaTexto(g) && M.efectoClima(g).nota ? ` <span title="${esc(climaTexto(g))}">🌬️</span>` : ""}</td>
        <td class="n grande">${f1(pr.pts)}${!banca && !pr.bye ? `<div class="barra mini-b" title="Proyección comparada con un titular promedio de su posición"><i style="width:${Math.min(100, (pr.pts / (refPos[j.pos] || 15)) * 60)}%;background:${pr.pts >= (refPos[j.pos] || 15) * 1.1 ? "var(--acento)" : pr.pts >= (refPos[j.pos] || 15) * 0.7 ? "var(--barra)" : "var(--amarillo)"}"></i></div>` : ""}</td>
        <td class="n ocultar-movil">${pr.espn !== null && pr.espn !== undefined ? f1(pr.espn) : "–"}</td>
        <td class="n ocultar-movil">${pr.bye || !pr.pts ? "–" : f0(piso(x)) + "–" + f0(techo(x))}</td>
        <td class="ocultar-movil">${estadoTag(pr)}</td>
        <td>${ligaMia ? "" : `<button class="x" data-quitar="${j.id}" title="Quitar de mi equipo">×</button>`}</td></tr>`;
    };
    // Jugadores en la lista de lesionados (IR) de ESPN: no se pueden alinear
    const filaIR = (id) => {
      const j = M.porId[id], ok = M.elegibleIR(j), w = M.semanaRegreso(j, ULTIMA);
      const tag = ok ? `<span class="tag gris">${esc(ok)}</span>` : `<span class="tag rojo" title="ESPN no te deja hacer movimientos hasta que lo actives">Ya no está lesionado: actívalo</span>`;
      return `<tr class="clic" data-j="${id}"><td><span class="slot bn">IR</span></td>
        <td>${jugHTML(j)}<div class="solo-movil mt-al">${tag}</div></td>
        <td class="ocultar-movil">${w ? `Regreso estimado: semana ${w}` : "Sin regreso esperado"}</td>
        <td class="n grande">–</td><td class="n ocultar-movil">–</td><td class="n ocultar-movil">–</td>
        <td class="ocultar-movil">${tag}</td><td></td></tr>`;
    };
    // Jugadores cuyo partido ya empezó: se muestran sus puntos reales y quedan bloqueados
    const filaJugado = (x, j, banca) => {
      const e = x.jugado, pr = x.pr;
      const est = e.final ? "Final" : e.sinDatos ? "Ya empezó" : esc((e.g && e.g.detalle) || "En juego");
      const candado = x.fijo ? "Titular en ESPN: ya no se puede sacar" : x.bloqueado ? "En la banca: su partido ya empezó, ya no puede entrar" : "Su partido ya empezó";
      const tag = `<span class="tag ${e.final ? "gris" : "verde"}" title="${candado}">🔒 ${est}</span>`;
      const valor = e.sinDatos ? `${f1(x.pts)}<div class="nota">proy</div>` : e.final ? `${f1(x.real)}<div class="nota">reales</div>` : `${f1(x.real)}<div class="nota">→ ${f1(x.pts)}</div>`;
      return `<tr class="clic jugado" data-j="${j.id}">
        <td><span class="slot ${banca ? "bn" : ""}">${banca ? "BN" : x.slot}</span></td>
        <td>${jugHTML(j)}<div class="solo-movil mt-al">${rivalHTML(j, pr)} ${tag}</div></td>
        <td class="ocultar-movil">${rivalHTML(j, pr)}</td>
        <td class="n grande">${valor}</td>
        <td class="n ocultar-movil">${pr.espn !== null && pr.espn !== undefined ? f1(pr.espn) : "–"}</td>
        <td class="n ocultar-movil">${e.final ? "–" : "proy " + f1(x.proy)}</td>
        <td class="ocultar-movil">${tag}</td>
        <td>${ligaMia ? "" : `<button class="x" data-quitar="${j.id}" title="Quitar de mi equipo">×</button>`}</td></tr>`;
    };
    // Fuerza por posición: tu titular vs. el titular promedio de la liga
    const fuerza = ["QB", "RB", "WR", "TE", "K", "DST"].filter((p) => M.cfg.slots[p]).map((p) => {
      const mios = roster.map((id) => M.porId[id].fila).filter((f) => f.j.pos === p).sort((a, b) => b.rosPG - a.rosPG);
      const n = M.cfg.slots[p] || 1;
      const mio = M.mean(mios.slice(0, n).map((f) => f.rosPG).concat(Array(Math.max(0, n - mios.length)).fill(0)));
      const todos = M.tabla.filter((f) => f.j.pos === p).sort((a, b) => b.rosPG - a.rosPG);
      const liga = M.mean(todos.slice(0, M.cfg.equipos * n).map((f) => f.rosPG));
      const r = liga ? mio / liga : 0;
      const clase = r >= 1.1 ? ["verde", "Fuerte", "var(--acento)"] : r >= 0.93 ? ["azul", "Promedio", "var(--azul)"] : ["rojo", "Débil", "var(--rojo)"];
      return `<div class="fz"><span class="pos ${p}">${nombrePos(p)}</span>
        <div class="fz-barra" title="Tus titulares: ${f1(mio)} pts/sem · titular promedio: ${f1(liga)}"><i style="width:${Math.min(100, r * 62.5)}%;background:${clase[2]}"></i><span class="fz-prom" style="left:62.5%"></span></div>
        <span class="fz-n">${f1(mio)}</span><span class="tag ${clase[0]}">${clase[1]}</span></div>`;
    }).join("");
    const descLiga = [
      ["QB", "RB", "WR", "TE"].filter((p) => M.cfg.slots[p]).map((p) => (M.cfg.slots[p] > 1 ? M.cfg.slots[p] + " " : "") + p).join(", "),
      M.cfg.flexes.map((f) => (f.n > 1 ? f.n + " " : "") + f.nombre).join(", "),
      M.cfg.slots.DST ? "D/ST" : "", M.cfg.slots.K ? "K" : "",
    ].filter(Boolean).join(", ") + ` · ${M.cfg.equipos} equipos · ${M.cfg.pts.rec >= 1 ? "PPR" : M.cfg.pts.rec > 0 ? "medio PPR" : "estándar"}`;

    // Tarjeta principal: tu enfrentamiento
    const selRival = ligaMia ? `<select id="rivalSel"><option value="">Elegir rival…</option>${otros.map((e) => `<option value="${e.id}" ${rival && rival.id === e.id ? "selected" : ""}>${esc(e.nombre)}${e.dueno ? " (" + esc(e.dueno) + ")" : ""}</option>`).join("")}</select>` : "";
    const escudo = (e) => e.logo && !SIN_IMG ? `<img class="escudo-eq" src="${esc(e.logo)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="escudo-eq ini">${esc((e.abrev || e.nombre || "?").slice(0, 3).toUpperCase())}</span>`;
    let hero;
    if (rival && enf.su) {
      const p = enf.p;
      const filaR = (t) => t.id ? `<tr class="clic" data-j="${t.id}"><td><b>${t.slot}</b></td><td>${esc(M.porId[t.id].n)} <span class="nota">${esc(M.porId[t.id].t)}</span>${t.jugado ? ` <span class="nota" title="Su partido ya empezó">🔒 ${t.jugado.final ? "final" : "lleva " + f1(t.real)}</span>` : ""}</td><td class="n">${f1(t.pts)}</td></tr>` : `<tr><td><b>${t.slot}</b></td><td class="malo">vacío</td><td class="n">0</td></tr>`;
      hero = `<div class="hero">
        <div class="fila entre"><div class="hero-t">Tu partido${PLAYOFFS.includes(semEquipo) ? " · playoffs" : ""} ${ayuda("Probabilidad de ganar con tu alineación recomendada contra la alineación proyectada de tu rival, tomando en cuenta qué tanto suele variar cada jugador. Los jugadores que ya jugaron cuentan con sus puntos reales, y se quedan donde estaban en ESPN: los titulares no se pueden sacar y los de la banca ya no pueden entrar.")}</div>${selRival}</div>
        <div class="vs">
          <div class="lado ${p >= 0.5 ? "gana" : ""}">${escudo(ligaMia)}<div class="nom">${esc(ligaMia.nombre)}</div><div class="pts">${f1(al.pts)}</div></div>
          <div class="contra-t">${medidor(p, "de ganar")}</div>
          <div class="lado ${p < 0.5 ? "gana" : ""}">${escudo(rival)}<div class="nom">${esc(rival.nombre)}</div><div class="pts">${f1(enf.su.pts)}</div></div>
        </div>
        <div class="prob grande-p"><i class="h" style="width:${p * 100}%"></i><i class="a" style="width:${(1 - p) * 100}%"></i></div>
        <div class="hero-n">${p >= 0.65 ? "Vas como favorito claro" : p >= 0.5 ? "Vas ligeramente arriba" : p >= 0.35 ? "Vas ligeramente abajo: revisa el comparador y los waivers" : "Vas abajo: busca puntos en waivers o un cambio de alineación"}${sim && sim[ligaMia.id] ? ` · Playoffs: <b>${pct(sim[ligaMia.id].playoffs)}</b>` : ""}${miRank ? ` · Tu roster: <b>${miRank.lugar}º de ${rank.length}</b>` : ""}</div>
        ${al.conPartidos || enf.su.conPartidos ? `<div class="hero-n nota">🔒 Ya llevan: tú <b>${f1(al.yaHechos)}</b> pts · ${esc(rival.nombre)} <b>${f1(enf.su.yaHechos)}</b> pts. El resto es proyección.</div>` : ""}
        <details class="detalles"><summary>Alineación proyectada de ${esc(rival.nombre)}</summary><table class="mini"><tbody>${enf.su.titulares.map(filaR).join("")}</tbody></table></details>
      </div>`;
    } else {
      hero = `<div class="hero">
        <div class="fila entre"><div class="hero-t">Tu partido${PLAYOFFS.includes(semEquipo) ? " · playoffs" : ""}</div>${selRival}</div>
        <div class="vs"><div class="lado gana"><div class="nom">Tu alineación</div><div class="pts">${f1(al.pts)}</div><div class="pr">${f0(al.pts - M.RANGO * sdMia)}–${f0(al.pts + M.RANGO * sdMia)} pts</div></div></div>
        <div class="hero-n">${ligaMia ? "Elige a tu rival para ver tu probabilidad de ganar." : `<a href="#" data-ir="ajustes">Conecta tu liga</a> para ver tu probabilidad de ganar cada semana y de llegar a playoffs.`}</div></div>`;
    }

    el.innerHTML = `
      <div class="fila entre"><div><h2>${esc(ligaMia ? ligaMia.nombre : "Mi equipo")}${ligaMia && D.liga.nombre ? " · " + esc(D.liga.nombre) : ""}</h2>
        <p class="nota">Roster de ${origenRoster} · ${esc(descLiga)}</p></div>
        <div>${semanaSelect("semEquipo", semEquipo)}</div></div>
      ${roster.length ? estaSemanaHTML(al, alertas) + hero : `<div class="hero bienvenida"><div class="bv-ico" aria-hidden="true">🏈</div>
        <h3>Empieza con tu equipo</h3>
        <p class="nota">Con tu roster la página te dice a quién alinear, tu probabilidad de ganar cada semana y qué trades te convienen.</p>
        <div class="fila bv-btns"><a class="btn" href="#" data-ir="ajustes">🔗 Conectar mi liga de ESPN</a><a class="btn sec-b" href="#sec-alin" id="irAgregar">➕ Agregar jugadores a mano</a></div></div>`}
      <div id="envivo"></div>
      ${!roster.length ? `<div class="panel bloque" id="sec-alin">${titulo("Agrega tus jugadores")}
          <p class="nota">Escribe el nombre de cada jugador de tu equipo. Con tu roster aparece tu alineación recomendada.</p>
          <div class="fila" style="margin-top:10px"><input type="text" id="agregar" list="listaJugadores" placeholder="Agregar jugador a mi equipo…" style="flex:1;min-width:200px">
            <button class="btn" id="btnAgregar">Agregar</button></div></div>` : `<div class="panel bloque" id="sec-alin">${titulo("Alineación recomendada", "Los titulares que más puntos proyectan esta semana. Proy = proyección del modelo (mezclada con la de ESPN cuando existe). Rango = de una semana mala a una buena (8 de cada 10 semanas caen ahí). 🔒 = su partido ya empezó: se muestran sus puntos reales, y si está de titular en ESPN ya no se puede sacar (o si está en la banca, ya no puede entrar).")}
          <div class="tabla-scroll"><table class="alin">
            <thead><tr><th>Puesto</th><th>Jugador</th><th class="ocultar-movil">Rival</th><th class="n">Proy</th><th class="n ocultar-movil">ESPN</th><th class="n ocultar-movil">Rango</th><th class="ocultar-movil">Estado</th><th></th></tr></thead>
            <tbody>${al.titulares.map((x) => filaAl(x)).join("")}
            <tr><td colspan="8" class="sep">Banca</td></tr>
            ${al.banca.filter((x) => !irMio.includes(x.id)).map((x) => filaAl(x, true)).join("")}
            ${irMio.length ? `<tr><td colspan="8" class="sep">Lista de lesionados (IR)</td></tr>${irMio.map(filaIR).join("")}` : ""}</tbody></table></div>
          <p class="nota leyenda-sem">Puntito junto al rival: <i class="sem verde"></i> fácil · <i class="sem amar"></i> normal · <i class="sem rojo"></i> difícil para su posición.</p>
          ${ligaMia ? `<p class="nota" style="margin-top:8px">Tu roster viene de ESPN. Si hiciste un cambio allá, da clic en <b>⟳ Actualizar</b>.</p>` : `<div class="fila" style="margin-top:10px"><input type="text" id="agregar" list="listaJugadores" placeholder="Agregar jugador a mi equipo…" style="flex:1;min-width:200px">
            <button class="btn" id="btnAgregar">Agregar</button></div>`}
      </div>`}
      ${roster.length ? `<div class="grid2 bloque">
          <div class="panel" id="comparador"></div>
          <div class="panel" id="noticiasRoster" hidden>${titulo(ico("noticias") + "Noticias de tu roster", "Las notas más recientes de Rotowire (vía ESPN) sobre tus jugadores. Vienen en inglés; toca Traducir para verlas en español.")}</div>
      </div>` : ""}
      ${roster.length ? `<div class="panel bloque" id="sec-ir">${titulo(ico("salud") + "Roster e IR", "Tu liga tiene un máximo de jugadores (titulares + banca) y lugares aparte para la lista de lesionados (IR). Los de IR no cuentan contra el máximo, pero para sacar a alguien de IR necesitas un lugar libre, así que muchas veces hay que soltar a alguien. ESPN deja poner en IR a quien está Fuera (O), en la lista de lesionados de la NFL o suspendido. Si alguien en tu IR ya está sano, ESPN no te deja hacer movimientos hasta que lo actives.")}<div class="ir-cuerpo"><div class="vacio">Revisando tu roster…</div></div></div>` : ""}
      ${roster.length ? `<details class="mas-analisis bloque" id="masAnalisis" ${masAbierto() ? "open" : ""}><summary>Más análisis de tu equipo <span class="nota">proyección por semana, fuerza por posición y tus decisiones</span></summary>
      <div class="grid2 bloque">
        <div class="panel" id="sec-graf">${titulo("Proyección de tu alineación por semana", "Barra = puntos proyectados de tu mejor alineación cada semana. La línea muestra el rango de semana mala a buena. Las semanas sombreadas son los playoffs de fantasy. Abajo se marca cuántos de tus jugadores descansan (bye).")}${graficaSVG(resto)}</div>
        <div class="panel" id="sec-fuerza">${titulo(ico("barras") + "Fuerza por posición (resto de temporada)", `Tus titulares contra el titular promedio de una liga de ${M.cfg.equipos} equipos. Las posiciones débiles son las que conviene reforzar con un trade o waivers.`)}
          <div class="fuerza">${fuerza}</div><p class="nota">La rayita marca al titular promedio de la liga; el número son tus puntos por semana en esa posición.</p></div>
      </div>
      ${decisionesHTML()}</details>` : ""}`;
    if ($("#masAnalisis")) $("#masAnalisis").ontoggle = (e) => guardar("nflf_mas", e.target.open ? 1 : 0);
    $("#semEquipo").onchange = (e) => { semEquipo = +e.target.value; rivalElegido = null; render.equipo(); };
    if ($("#rivalSel")) $("#rivalSel").onchange = (e) => { rivalElegido = e.target.value || null; render.equipo(); };
    const agregar = () => { const id = desdeEntrada($("#agregar").value); if (id && !enRoster(id)) { roster.push(id); guardarRoster(); render.equipo(); } };
    if ($("#btnAgregar")) $("#btnAgregar").onclick = agregar;
    if ($("#irAgregar")) $("#irAgregar").onclick = (e) => { e.preventDefault(); $("#agregar").scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => $("#agregar").focus(), 300); };
    if ($("#agregar")) $("#agregar").onkeydown = (e) => { if (e.key === "Enter") agregar(); };
    el.querySelectorAll("[data-quitar]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); roster = roster.filter((id) => id !== b.dataset.quitar); guardarRoster(); render.equipo(); }));
    pintarComparador();
    pintarNoticiasRoster();
    pintarVivo();
    conectarClics(el);
    if (roster.length) { guardarFotoSemana(); llenarEstaSemana(); setTimeout(pintarIR, 40); }
  };

  // ================= ESTA SEMANA =================
  // Lo único que hay que hacer esta semana: alineación, la mejor adición de waivers y una idea de trade.
  const titularesEspn = () => (ligaMia && ligaMia.titulares && D.liga.semana === SEM ? ligaMia.titulares.filter((id) => roster.includes(id)) : null);
  function cambiosAlineacion(al) {
    const tit = titularesEspn();
    if (!tit) return null;
    const rec = al.titulares.filter((x) => x.id).map((x) => x.id);
    const pts = (id) => M.proyectarSemana(M.porId[id], SEM).pts;
    const entran = rec.filter((id) => !tit.includes(id)).sort((a, b) => pts(b) - pts(a));
    const salen = tit.filter((id) => !rec.includes(id)).sort((a, b) => pts(a) - pts(b));
    // Se empareja primero con alguien de su misma posición (QB por QB, etc.)
    const pos = (id) => M.porId[id].pos;
    const quedan = salen.slice();
    const pares = entran.map((id) => {
      let k = quedan.findIndex((x) => pos(x) === pos(id));
      if (k < 0) k = 0;
      const sale = quedan.length ? quedan.splice(k, 1)[0] : null;
      return { entra: id, sale, gana: pts(id) - (sale ? pts(sale) : 0) };
    });
    return pares;
  }
  function estaSemanaHTML(al, alertas) {
    if (semEquipo !== SEM) return "";
    const cambios = cambiosAlineacion(al);
    const nom = (id) => esc(M.porId[id].n);
    let alin;
    if (cambios && cambios.length) alin = `<b>Cambia ${cambios.length === 1 ? "a 1 titular" : `a ${cambios.length} titulares`} en ESPN</b> (+${f1(M.sum(cambios.map((c) => c.gana)))} pts):
      <ul class="lista-cambios">${cambios.map((c) => `<li><span class="bueno">▲ ${nom(c.entra)}</span>${c.sale ? ` en lugar de <span class="malo">${nom(c.sale)}</span>` : ""} <span class="nota">${c.gana >= 0 ? "+" : ""}${f1(c.gana)}</span></li>`).join("")}</ul>`;
    else if (cambios) alin = `<b>Tu alineación en ESPN ya es la mejor.</b> Proyecta ${f1(al.pts)} pts.`;
    else alin = `<b>Alinea a tus ${al.titulares.filter((x) => x.id).length} titulares recomendados</b> (${f1(al.pts)} pts). <a href="#sec-alin">Ver alineación</a>`;
    return `<div class="panel esta-semana">${titulo(ico("tarea") + "Qué hacer esta semana", "Lo que conviene hacer antes de los partidos. Se calcula con tu roster de ESPN y las proyecciones de la semana.")}
      <ol class="es-lista">
        <li><span class="es-ico" aria-hidden="true">📋</span><div>${alin}${alertas.length ? `<ul class="lista-al">${alertas.slice(0, 3).join("")}</ul>${alertas.length > 3 ? `<details class="detalles"><summary>Ver ${alertas.length - 3} avisos más</summary><ul class="lista-al">${alertas.slice(3).join("")}</ul></details>` : ""}` : ""}</div></li>
        <li><span class="es-ico" aria-hidden="true">➕</span><div id="esWaiver" class="nota">Buscando la mejor adición…</div></li>
        <li><span class="es-ico" aria-hidden="true">🔁</span><div id="esTrade" class="nota">Buscando una idea de trade…</div></li>
      </ol></div>`;
  }
  function llenarEstaSemana() {
    if (!$("#esWaiver")) return;
    setTimeout(() => {
      if (!cache.waivers) cache.waivers = calcularWaivers();
      if (!cache.sugerencias) cache.sugerencias = calcularSugerencias();
      const ew = $("#esWaiver"), et = $("#esTrade");
      if (!ew || !et) return;
      const sem = Math.max(1, ULTIMA - SEM + 1);
      const w = cache.waivers.agregar[0];
      ew.classList.remove("nota");
      const bloqueo = cache.waivers.pl.ilegales.length ? ` <span class="malo">Antes activa a ${cache.waivers.pl.ilegales.map((id) => esc(M.porId[id].n)).join(" y ")} de tu IR: ESPN no te deja agregar hasta entonces.</span>` : "";
      ew.innerHTML = w ? `<b>Agrega a <a href="#" data-j="${w.add}">${esc(M.porId[w.add].n)}</a></b> ${quienSale(w)}: +${f1(w.gana / sem)} pts por semana.${bloqueo}
        ${M.cfg.faab ? (() => { const of = ofertaFaab(w.gana / sem, M.porId[w.add].pos); return of ? `<span class="nota">Oferta sugerida: ${of.max ? `$${of.min}–${of.max}` : "$0"} de FAAB.</span>` : ""; })() : ""} <a href="#" data-ir="objetivos" data-vm="waivers">Más opciones</a>`
        : `<span class="nota">Nadie libre mejora tu equipo ahora mismo.</span>`;
      const s = cache.sugerencias[0];
      et.classList.remove("nota");
      et.innerHTML = s ? `<b>Ofrece ${s.doy.map((id) => esc(M.porId[id].n)).join(" + ")} por <a href="#" data-j="${s.objetivo}">${esc(M.porId[s.objetivo].n)}</a></b>${duenoDe[s.objetivo] ? ` (${esc(duenoDe[s.objetivo].nombre)})` : ""}: +${f1(s.gana / sem)} pts por semana para ti.
        <button class="sec chico" type="button" id="esProbar">Analizar</button>`
        : `<span class="nota">No encontré un trade parejo que te ayude.</span>`;
      if ($("#esProbar")) $("#esProbar").onclick = () => { trade.doy = s.doy.slice(); trade.recibo = [s.objetivo]; vistaTrades = "analizar"; abrir("trades"); window.scrollTo(0, 0); };
      conectarClics($(".esta-semana"));
    }, 30);
  }

  // ================= TUS DECISIONES =================
  // Cada semana se guarda (en tu cuenta) tu roster, tus titulares de ESPN y la alineación recomendada.
  // Cuando la semana se juega, se compara contra los puntos reales.
  let ultimaFoto = 0;
  function guardarFotoSemana() {
    if (SEM > ULTIMA || SEM <= D.ultimaSemana) return;
    const al = M.alineacion(roster, SEM);
    const tit = titularesEspn();
    const foto = { roster: roster.slice().sort(), rec: al.titulares.filter((x) => x.id).map((x) => x.id).sort(), tit: tit ? tit.slice().sort() : null };
    const S = SY.estado.semanas || (SY.estado.semanas = {});
    const ant = S[SEM];
    // Solo se guarda si cambió tu roster o tus titulares (no cada vez que se mueve una proyección),
    // y como mucho una vez por minuto: así dos pestañas o dispositivos abiertos no se pelean.
    const clave = (f) => JSON.stringify({ roster: f.roster, tit: f.tit });
    if (ant && clave(ant) === clave(foto)) return;
    if (Date.now() - ultimaFoto < 60000) return;
    ultimaFoto = Date.now();
    S[SEM] = Object.assign(foto, { fecha: new Date().toISOString().slice(0, 16) });
    SY.guardar();
  }
  function decisiones() {
    const S = SY.estado.semanas || {};
    return Object.keys(S).map(Number).filter((w) => w <= D.ultimaSemana).sort((a, b) => a - b).map((w) => {
      const f = S[w];
      const real = (id) => { const x = M.porId[id] && M.porId[id].fila; const r = x && x.reales.find((y) => y.w === w); return r ? r.pts : 0; };
      const ids = f.roster.filter((id) => M.porId[id]);
      const mejor = M.alineacion(ids, w, real).pts;
      const rec = M.sum(f.rec.filter((id) => M.porId[id]).map(real));
      const tuyo = f.tit ? M.sum(f.tit.filter((id) => M.porId[id]).map(real)) : null;
      return { w, mejor, rec, tuyo, banca: tuyo !== null ? mejor - tuyo : null };
    });
  }
  function resultadoTrade(t) {
    const doy = t.doy.filter((i) => M.porId[i]), rec = t.recibo.filter((i) => M.porId[i]);
    const real = (ids) => M.sum(ids.map((id) => M.sum(M.porId[id].fila.reales.filter((r) => r.w >= t.hecho).map((r) => r.pts))));
    const ros = (ids) => M.sum(ids.map((id) => M.porId[id].fila.ros));
    return { semanas: Math.max(0, D.ultimaSemana - t.hecho + 1), real: real(rec) - real(doy), resto: ros(rec) - ros(doy) };
  }
  function decisionesHTML() {
    const filas = decisiones();
    const hechos = SY.estado.trades.filter((t) => t.hecho);
    const conTuyo = filas.filter((f) => f.tuyo !== null);
    const banca = M.sum(conTuyo.map((f) => f.banca)), extraRec = M.sum(conTuyo.map((f) => f.rec - f.tuyo));
    const res = filas.length ? `<p>${conTuyo.length ? `En ${conTuyo.length} ${conTuyo.length === 1 ? "semana" : "semanas"} dejaste <b class="${banca > 10 * conTuyo.length ? "malo" : ""}">${f1(banca)} pts en la banca</b> (${f1(banca / conTuyo.length)} por semana). ${extraRec > 0.5 ? `Con la alineación recomendada habrías sumado <b class="bueno">+${f1(extraRec)}</b>.` : extraRec < -0.5 ? `Tus decisiones le ganaron a la recomendación por <b>${f1(-extraRec)}</b> pts.` : "La recomendación y tu alineación sumaron casi lo mismo."}` : "Todavía no hay semanas con tus titulares de ESPN guardados; se ve lo que habría sumado la alineación recomendada."}</p>
      <div class="tabla-scroll"><table class="mini"><thead><tr><th>Semana</th><th class="n">Tu alineación</th><th class="n">Recomendada</th><th class="n">La mejor posible</th><th class="n">En la banca</th></tr></thead><tbody>
      ${filas.slice().reverse().map((f) => `<tr><td>${f.w}</td><td class="n">${f.tuyo === null ? "–" : f1(f.tuyo)}</td><td class="n">${f1(f.rec)}</td><td class="n">${f1(f.mejor)}</td><td class="n ${f.banca > 10 ? "malo" : ""}">${f.banca === null ? "–" : f1(f.banca)}</td></tr>`).join("")}
      </tbody></table></div>` : `<p class="nota">Desde esta semana se guarda tu alineación. Cuando se juegue, aquí verás cuántos puntos dejaste en la banca y si la recomendación te habría dado más.</p>`;
    const tr = hechos.length ? `<h3 style="margin-top:14px">Trades que hiciste</h3><div class="tabla-scroll"><table class="mini"><thead><tr><th>Diste</th><th>Recibiste</th><th class="n">Puntos reales desde entonces</th><th class="n">Resto de temporada</th></tr></thead><tbody>
      ${hechos.map((t) => { const r = resultadoTrade(t); return `<tr><td>${t.doy.filter((i) => M.porId[i]).map((i) => esc(M.porId[i].n)).join(", ")}</td><td>${t.recibo.filter((i) => M.porId[i]).map((i) => esc(M.porId[i].n)).join(", ")}<div class="nota">desde la semana ${t.hecho}</div></td>
        <td class="n ${r.real >= 0 ? "bueno" : "malo"} fuerte">${r.semanas ? (r.real >= 0 ? "+" : "") + f1(r.real) : "aún no se juega"}</td><td class="n ${r.resto >= 0 ? "bueno" : "malo"}">${(r.resto >= 0 ? "+" : "") + f0(r.resto)}</td></tr>`; }).join("")}
      </tbody></table></div><p class="nota">Puntos de los jugadores que recibiste menos los que diste, sin importar si los alineaste.</p>` :
      `<p class="nota" style="margin-top:8px">Cuando hagas un trade, márcalo con <b>Ya lo hice</b> en la pestaña Trades para seguir si te convino.</p>`;
    return `<div class="panel bloque" id="sec-decisiones">${titulo(ico("diana") + "Tus decisiones", "Compara lo que alineaste en ESPN contra la alineación recomendada y contra la mejor posible con los puntos que de verdad hicieron tus jugadores. Tu alineación de cada semana se guarda sola (en tu cuenta si iniciaste sesión) cuando abres la página.")}${res}${tr}</div>`;
  }

  // ¿A quién alineo?
  function pintarComparador() {
    const el = $("#comparador");
    if (!el) return;
    comparar = comparar.filter((id) => M.porId[id]).slice(0, 4);
    let res = "";
    if (comparar.length >= 2) {
      const r = M.compararJugadores(comparar, semEquipo);
      const mejor = r.slice().sort((a, b) => b.pMejor - a.pMejor)[0];
      const dv = M.dvp().equipos;
      res = `<div class="tabla-scroll"><table class="mini comp"><thead><tr><th>Jugador</th><th>Rival</th><th class="n">Proy</th><th class="n">Rango</th><th>¿Quién hace más?</th></tr></thead><tbody>${r.map((x) => {
        const j = M.porId[x.id], pr = x.pr, g = pr.g;
        const op = g ? (g.home === j.t ? g.away : g.home) : null;
        const d = op && dv[op] && dv[op][j.pos];
        const dTag = d ? (d.rank <= 8 ? `<span class="tag verde" title="Esta defensa es de las que más puntos permite a ${j.pos}">fácil</span>` : d.rank >= 25 ? `<span class="tag rojo" title="Esta defensa es de las que menos puntos permite a ${j.pos}">difícil</span>` : "") : "";
        return `<tr class="${x === mejor ? "elegido" : ""}"><td class="clic" data-j="${j.id}">${jugHTML(j)}${estadoTag(pr) ? "<div>" + estadoTag(pr) + "</div>" : ""}</td>
          <td>${rivalHTML(j, pr)} ${dTag} ${g ? climaTag(g) : ""}</td>
          <td class="n grande">${f1(x.mu)}</td><td class="n">${pr.bye ? "–" : f0(x.piso) + "–" + f0(x.techo)}</td>
          <td><div class="fila" style="gap:6px;flex-wrap:nowrap"><div class="barra" style="flex:1"><i style="width:${x.pMejor * 100}%"></i></div><b>${pct(x.pMejor)}</b></div></td></tr>`;
      }).join("")}</tbody></table></div>
      <p class="veredicto-c">✅ Alinea a <b>${esc(M.porId[mejor.id].n)}</b>: hace más puntos que ${comparar.length === 2 ? "el otro" : "los demás"} en ${pct(mejor.pMejor)} de las simulaciones.</p>`;
    }
    const sugeridos = roster.filter((id) => !comparar.includes(id) && ["RB", "WR", "TE", "QB"].includes(M.porId[id].pos)).slice(0, 12);
    el.innerHTML = `${titulo(ico("duda") + "¿A quién alineo?", "Compara de 2 a 4 jugadores para esta semana: proyección, rango, qué tan fácil es su rival para su posición y el clima. Simulamos la semana miles de veces para ver quién hace más puntos.")}
      <div class="chips">${comparar.map((id) => `<span class="chip">${avatar(M.porId[id])}${esc(M.porId[id].n)} <button class="x" data-cquitar="${id}" aria-label="Quitar">×</button></span>`).join("")}</div>
      ${comparar.length < 4 ? `<div class="fila" style="gap:8px;margin:8px 0"><input type="text" id="compIn" list="listaJugadores" placeholder="Agregar jugador a comparar…" style="flex:1;min-width:160px"><button class="btn" id="compAdd">Agregar</button></div>` : ""}
      ${sugeridos.length && comparar.length < 4 ? `<details class="detalles" ${window.innerWidth >= 900 ? "open" : ""}><summary>Elegir de tu equipo (${sugeridos.length})</summary><div class="chips chips-j">${sugeridos.map((id) => chipJ(id, `data-cadd="${id}"`)).join("")}</div></details>` : ""}
      ${res || `<p class="nota">${comparar.length === 1 ? "Agrega al menos un jugador más." : "Elige dos o más jugadores (por ejemplo, tus opciones para el FLEX)."}</p>`}`;
    const add = (id) => { if (id && !comparar.includes(id) && comparar.length < 4) { comparar.push(id); guardar("nflf_comparar", comparar); pintarComparador(); } };
    if ($("#compAdd")) { $("#compAdd").onclick = () => add(desdeEntrada($("#compIn").value)); $("#compIn").onkeydown = (e) => { if (e.key === "Enter") add(desdeEntrada(e.target.value)); }; }
    el.querySelectorAll("[data-cadd]").forEach((b) => (b.onclick = () => add(b.dataset.cadd)));
    el.querySelectorAll("[data-cquitar]").forEach((b) => (b.onclick = () => { comparar = comparar.filter((x) => x !== b.dataset.cquitar); guardar("nflf_comparar", comparar); pintarComparador(); }));
    conectarClics(el);
  }

  const traducir = (t) => `https://translate.google.com/?sl=en&tl=es&op=translate&text=${encodeURIComponent(t.slice(0, 1500))}`;
  const haceCuanto = (ms) => {
    if (!ms) return "";
    const h = (Date.now() - ms) / 3600000;
    return h < 1 ? "hace un momento" : h < 24 ? `hace ${Math.round(h)} h` : `hace ${Math.round(h / 24)} d`;
  };
  function pintarNoticiasRoster() {
    const el = $("#noticiasRoster");
    if (!el || !roster.length || !EL) return;
    const ids = roster.filter((id) => M.porId[id].eid);
    const pendientes = ids.filter((id) => noticiasCache[M.porId[id].eid] === undefined);
    const dibujar = () => {
      const items = ids.map((id) => ({ j: M.porId[id], n: noticiasCache[M.porId[id].eid] })).filter((x) => x.n && x.n.titular)
        .sort((a, b) => (b.n.fecha || 0) - (a.n.fecha || 0)).slice(0, 8);
      const cuerpo = items.length ? `<ul class="noticias">${items.map((x) => `<li><div class="fila entre" style="gap:6px"><span class="clic" data-j="${x.j.id}"><b>${esc(x.j.n)}</b> <span class="nota">${esc(x.j.t)}</span></span><span class="nota">${haceCuanto(x.n.fecha)}</span></div>
          <div>${esc(x.n.titular)}</div><div class="nota">${esc(x.n.historia.slice(0, 220))}${x.n.historia.length > 220 ? "…" : ""} <a href="${traducir(x.n.titular + " " + x.n.historia)}" target="_blank" rel="noopener">Traducir</a></div></li>`).join("")}</ul>` :
        `<div class="vacio">${pendientes.length ? "Cargando noticias…" : "No encontré noticias recientes de tus jugadores."}</div>`;
      el.innerHTML = titulo(ico("noticias") + "Noticias de tu roster", "Las notas más recientes de Rotowire (vía ESPN) sobre tus jugadores. Vienen en inglés; toca Traducir para verlas en español.") + cuerpo;
      el.hidden = !items.length;
      conectarClics(el);
    };
    dibujar();
    if (pendientes.length) EL.noticias(pendientes.map((id) => M.porId[id].eid), 4).then((r) => {
      Object.assign(noticiasCache, r);
      if ($("#noticiasRoster") === el) dibujar();
    }).catch(() => {});
  }

  // ================= PARTIDOS =================
  let semPartidos = SEM, vistaPartidos = "juegos", posDvp = "WR", soloMios = !!leer("nflf_mios");
  render.partidos = function () {
    const el = $("#tab-partidos");
    cargarClima(semPartidos);
    const pest = `<div class="seg">${[["juegos", "Partidos"], ["dvp", "Defensas"]].map(([k, t]) => `<button class="${vistaPartidos === k ? "on" : ""}" data-vp="${k}">${t}</button>`).join("")}</div>`;
    let cuerpo = "";
    if (vistaPartidos === "juegos") cuerpo = vistaJuegos();
    else cuerpo = vistaDvp();
    el.innerHTML = pest + cuerpo;
    el.querySelectorAll("[data-vp]").forEach((b) => (b.onclick = () => { vistaPartidos = b.dataset.vp; render.partidos(); }));
    if ($("#semPartidos")) $("#semPartidos").onchange = (e) => { semPartidos = +e.target.value; render.partidos(); };
    if ($("#posDvp")) $("#posDvp").onchange = (e) => { posDvp = e.target.value; render.partidos(); };
    if ($("#soloMios")) $("#soloMios").onchange = (e) => { soloMios = e.target.checked; guardar("nflf_mios", soloMios ? 1 : 0); render.partidos(); };
    conectarClics(el);
  };
  function vistaJuegos() {
    const juegos = M.partidos.filter((g) => g.w === semPartidos).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    const byes = M.TEAMS.filter((t) => !M.partidoDe[t + "|" + semPartidos]);
    const clave = (t, g) => {
      const js = M.jugadores.filter((j) => j.t === t && j.pos !== "K" && j.pos !== "DST").map((j) => ({ j, pr: M.proyectarPartido(j, g) }))
        .filter((x) => x.pr.disp.f > 0);
      const top = (pos, k, campo) => js.filter((x) => x.j.pos === pos).sort((a, b) => b.pr.s[campo] - a.pr.s[campo]).slice(0, k);
      const rec = js.filter((x) => x.j.pos === "WR" || x.j.pos === "TE").sort((a, b) => b.pr.s.recyd - a.pr.s.recyd).slice(0, 3);
      return top("QB", 1, "pyd").concat(top("RB", 2, "ryd"), rec);
    };
    const hj = H && H.juegos ? H.juegos[semPartidos] || {} : {};
    const tarjeta = (g) => {
      // Para partidos ya jugados se muestra lo que el modelo predijo ANTES del partido
      const pre = g.jugado && hj[g.id];
      const pr = M.predecirPartido(g);
      const pH = pre ? pre[0] : pr.pHome, pa = pre ? pre[1] : pr.away.pts, ph = pre ? pre[2] : pr.home.pts;
      const favorito = pH >= 0.5 ? g.home : g.away;
      const p = Math.round(Math.max(pH, 1 - pH) * 100);
      const mios = roster.filter((id) => { const j = M.porId[id]; return j.t === g.home || j.t === g.away; }).map((id) => M.porId[id].n);
      const lineaApuestas = g.spread !== null ? `Línea: ${g.spread > 0 ? g.home + " -" + g.spread : g.spread < 0 ? g.away + " -" + Math.abs(g.spread) : "pick"} · O/U ${g.total}` : "Sin línea de apuestas todavía";
      const tablaEq = `<table class="mini"><thead><tr><th></th><th class="n">${logo(g.away, "chico")}${g.away}</th><th class="n">${logo(g.home, "chico")}${g.home}</th></tr></thead><tbody>
        <tr><td>Yardas por pase</td><td class="n">${f0(pr.away.py)}</td><td class="n">${f0(pr.home.py)}</td></tr>
        <tr><td>Yardas por tierra</td><td class="n">${f0(pr.away.ry)}</td><td class="n">${f0(pr.home.ry)}</td></tr>
        <tr><td>Yardas totales</td><td class="n">${f0(pr.away.py + pr.away.ry)}</td><td class="n">${f0(pr.home.py + pr.home.ry)}</td></tr>
        <tr><td>TD por pase</td><td class="n">${f1(pr.away.ptd)}</td><td class="n">${f1(pr.home.ptd)}</td></tr>
        <tr><td>TD por tierra</td><td class="n">${f1(pr.away.rtd)}</td><td class="n">${f1(pr.home.rtd)}</td></tr></tbody></table>`;
      const jugTabla = (t) => `<table class="mini"><tbody>${clave(t, g).map((x) =>
        `<tr class="clic" data-j="${x.j.id}"><td><span class="pos ${x.j.pos}">${x.j.pos}</span> ${esc(x.j.n)}${enRoster(x.j.id) ? " ⭐" : ""}</td><td>${linea(x.pr.s, x.j.pos)}</td><td class="n fuerte">${f1(x.pr.pts)}</td></tr>`).join("")}</tbody></table>`;
      const real = g.jugado ? `<div class="nota" style="margin-top:6px">Final: <b>${g.away} ${g.as} – ${g.home} ${g.hs}</b> · ${pre ? "antes del partido el modelo daba" : "el modelo da"} ganador a ${favorito} (${(pH >= 0.5) === (g.hs > g.as) ? '<span class="bueno">✓ acertó</span>' : '<span class="malo">✗ falló</span>'})</div>` : "";
      return `<div class="juego ${mios.length ? "con-mios" : ""}">
        <div class="cab"><span>${fechaCorta(g)}</span><span>${esc(lineaApuestas)}</span></div>
        <div class="marcador">
          <div class="eq ${pH < 0.5 ? "gana" : ""}">${logo(g.away, "mediano")}<span>${esc(M.EQUIPOS[g.away])}</span></div><div class="pt ${pH < 0.5 ? "gana" : ""}">${f0(pa)}</div>
          <div class="eq ${pH >= 0.5 ? "gana" : ""}">${logo(g.home, "mediano")}<span><span class="nota">@</span> ${esc(M.EQUIPOS[g.home])}</span></div><div class="pt ${pH >= 0.5 ? "gana" : ""}">${f0(ph)}</div>
        </div>
        <div class="prob"><i style="width:${(1 - pH) * 100}%;background:${pH < 0.5 ? "var(--acento)" : "var(--gris-barra)"}"></i><i style="width:${pH * 100}%;background:${pH >= 0.5 ? "var(--acento)" : "var(--gris-barra)"}"></i></div>
        <div class="fila entre mini"><span>${g.away} ${Math.round((1 - pH) * 100)}%</span><span class="favorito">${logo(favorito, "chico")}<b>Gana ${favorito}</b> (${p}%)</span><span>${g.home} ${Math.round(pH * 100)}%</span></div>
        ${!g.jugado && climaTag(g) ? `<div style="margin-top:6px">${climaTag(g)}</div>` : ""}
        ${mios.length ? `<div class="mini mios" style="margin-top:6px">⭐ Tus jugadores: ${mios.map(esc).join(", ")}</div>` : ""}
        ${real}
        <details class="detalles"><summary>Yardas, TDs y jugadores clave</summary>
          ${tablaEq}<h3 style="margin-top:10px">${logo(g.away, "chico")} ${g.away}</h3>${jugTabla(g.away)}<h3 style="margin-top:10px">${logo(g.home, "chico")} ${g.home}</h3>${jugTabla(g.home)}
        </details></div>`;
    };
    return `<div class="fila entre bloque"><div><h2>Predicciones de la semana ${semPartidos}</h2>
      <p class="nota">Marcador esperado ${ayuda("Combina el rendimiento de cada ofensiva y defensa (ajustado por la calidad de sus rivales) con la línea de las casas de apuestas cuando existe. El clima (viento, lluvia, nieve) baja el juego aéreo y a los pateadores.")} ${byes.length ? "· Descansan: " + byes.join(", ") : ""}</p></div>
      <div class="fila" style="gap:10px">${roster.length ? `<label class="check nota"><input type="checkbox" id="soloMios" ${soloMios ? "checked" : ""}> Solo con mis jugadores</label>` : ""}${semanaSelect("semPartidos", semPartidos)}</div></div>
      <div class="grid3 bloque">${(soloMios && roster.length ? juegos.filter((g) => roster.some((id) => M.porId[id].t === g.home || M.porId[id].t === g.away)) : juegos).map(tarjeta).join("") || `<div class="vacio">${soloMios ? "Ninguno de tus jugadores juega esta semana." : "No hay partidos esta semana."}</div>`}</div>`;
  }
  function vistaDvp() {
    const dv = M.dvp();
    const color = (r) => r >= 1.15 ? "c-facil2" : r >= 1.05 ? "c-facil" : r <= 0.85 ? "c-dificil2" : r <= 0.95 ? "c-dificil" : "";
    const filas = M.TEAMS.slice().sort((a, b) => dv.equipos[b][posDvp].ratio - dv.equipos[a][posDvp].ratio).map((t) => {
      const e = dv.equipos[t];
      return `<tr><td>${logo(t, "chico")}<b>${t}</b> <span class="nota ocultar-movil">${esc(M.EQUIPOS[t])}</span></td>${["QB", "RB", "WR", "TE"].map((p) => `<td class="n ${color(e[p].ratio)} ${p === posDvp ? "fuerte" : ""}" title="${f1(e[p].ppg)} pts por partido a ${p} (${e[p].rank}º que más permite)">${f1(e[p].ppg)}<span class="rk">${e[p].rank}</span></td>`).join("")}</tr>`;
    }).join("");
    // Calendario de playoffs: qué rivales tiene cada equipo NFL en las semanas de playoffs de fantasy
    const po = PLAYOFFS.filter((w) => w <= M.SEMANAS);
    const cal = M.TEAMS.map((t) => {
      const rivales = po.map((w) => { const g = M.partidoDe[t + "|" + w]; if (!g) return { w, op: null }; const op = g.home === t ? g.away : g.home; return { w, op, casa: g.home === t, r: dv.equipos[op][posDvp].ratio }; });
      const prom = M.mean(rivales.filter((x) => x.op).map((x) => x.r));
      return { t, rivales, prom };
    }).sort((a, b) => b.prom - a.prom);
    return `<div class="fila entre bloque"><div><h2>Defensa vs. posición</h2>
        <p class="nota">Puntos de fantasy por partido que permite cada defensa a cada posición (con el puntaje de tu liga). Verde = rival fácil, rojo = difícil. El número chico es su lugar (1 = la que más permite). ${ayuda("Sirve para elegir a quién alinear o qué defensa/QB tomar de waivers: un jugador contra una defensa en verde suele rendir más de lo normal.")}</p></div>
        <div><select id="posDvp">${["QB", "RB", "WR", "TE"].map((p) => `<option ${p === posDvp ? "selected" : ""}>${p}</option>`).join("")}</select></div></div>
      <div class="grid2 anchas bloque">
        <div class="panel"><div class="tabla-scroll"><table class="mini dvp"><thead><tr><th>Defensa</th><th class="n">QB</th><th class="n">RB</th><th class="n">WR</th><th class="n">TE</th></tr></thead><tbody>${filas}</tbody></table></div></div>
        <div class="panel">${titulo(`Calendario de playoffs para ${posDvp} (semanas ${po.join(", ")})`, `Qué tan fáciles son los rivales de cada equipo NFL para ${posDvp} en las semanas de playoffs de tu liga. Útil para planear trades: busca jugadores de los equipos de arriba.`)}
          <div class="tabla-scroll"><table class="mini dvp"><thead><tr><th>Equipo</th>${po.map((w) => `<th class="n">S${w}</th>`).join("")}<th class="n">Promedio</th></tr></thead><tbody>
          ${cal.map((c) => `<tr><td>${logo(c.t, "chico")}<b>${c.t}</b></td>${c.rivales.map((r) => r.op ? `<td class="n ${color(r.r)}">${r.casa ? "" : "@"}${r.op}</td>` : `<td class="n nota">BYE</td>`).join("")}<td class="n ${color(c.prom)} fuerte">${pct(c.prom - 1).replace(/^(\d)/, "+$1")}</td></tr>`).join("")}
          </tbody></table></div></div>
      </div>`;
  }
  function vistaPrecision() {
    if (!H || !H.proy) return `<div class="vacio bloque">Todavía no hay historial de proyecciones. Se genera con la actualización automática diaria.</div>`;
    const semanas = Object.keys(H.proy).map(Number).filter((w) => w <= D.ultimaSemana).sort((a, b) => a - b);
    const cal = {}; // calibración de la probabilidad de ganar: grupo -> [juegos, prob. sumada, ganó el favorito]
    let dentro = 0, totRango = 0;
    const filas = semanas.map((w) => {
      // Jugadores: error promedio contra los puntos reales (solo los relevantes, proyección de 5+)
      let e = 0, n = 0, eE = 0, nE = 0, eV = 0, nV = 0;
      const espn = (H.espn || {})[w] || {}, vivoW = (H.vivo || {})[w] || {}, rango = (H.rango || {})[w] || {};
      M.tabla.forEach((x) => {
        const real = x.reales.find((r) => r.w === w);
        const pr = H.proy[w][x.j.id];
        if (!real || pr === undefined || pr < 5) return;
        e += Math.abs(pr - real.pts); n++;
        if (rango[x.j.id]) { totRango++; if (Math.abs(real.pts - pr) <= M.RANGO * rango[x.j.id]) dentro++; }
        if (espn[x.j.id] !== undefined) { eE += Math.abs(espn[x.j.id] - real.pts); nE++; }
        if (vivoW[x.j.id] !== undefined) { eV += Math.abs(vivoW[x.j.id] - real.pts); nV++; }
      });
      // Partidos: ganador acertado y error del marcador
      const js = M.partidos.filter((g) => g.w === w && g.jugado), hj = (H.juegos || {})[w] || {};
      let ok = 0, tot = 0, eM = 0;
      js.forEach((g) => {
        const p = hj[g.id]; if (!p) return;
        tot++; const acierto = (p[0] >= 0.5) === (g.hs > g.as); if (acierto) ok++;
        eM += Math.abs(p[1] - g.as) + Math.abs(p[2] - g.hs);
        if (g.hs === g.as) return;
        const fav = Math.max(p[0], 1 - p[0]);
        const k = fav < 0.6 ? 0 : fav < 0.7 ? 1 : fav < 0.8 ? 2 : 3;
        cal[k] = cal[k] || [0, 0, 0]; cal[k][0]++; cal[k][1] += fav; if (acierto) cal[k][2]++;
      });
      return { w, mae: n ? e / n : null, n, maeE: nE ? eE / nE : null, maeV: nV ? eV / nV : null, ok, tot, eM: tot ? eM / (2 * tot) : null };
    });
    const tOk = M.sum(filas.map((f) => f.ok)), tTot = M.sum(filas.map((f) => f.tot));
    const conN = filas.filter((f) => f.mae !== null);
    const maeT = conN.length ? M.sum(conN.map((f) => f.mae * f.n)) / M.sum(conN.map((f) => f.n)) : null;
    const conE = filas.filter((f) => f.maeE !== null);
    // Calibración: ¿cuando dice 70%, gana 7 de cada 10?
    const grupos = ["50–60%", "60–70%", "70–80%", "80% o más"];
    const filasCal = grupos.map((g, k) => {
      const c = cal[k]; if (!c || !c[0]) return "";
      const dice = c[1] / c[0], paso = c[2] / c[0];
      const ok = Math.abs(paso - dice) <= Math.max(0.08, 1.2 * Math.sqrt(dice * (1 - dice) / c[0]));
      return `<tr><td>${g}</td><td class="n ocultar-movil">${c[0]}</td><td class="n">${pct(dice)}</td><td class="n fuerte">${pct(paso)}</td><td>${ok ? `<span class="tag verde">Confiable</span>` : paso > dice ? `<span class="tag azul">Se queda corto</span>` : `<span class="tag amar">Exagera</span>`}</td></tr>`;
    }).join("");
    const cobertura = totRango ? dentro / totRango : null;
    // Ajuste automático de los parámetros
    const A = H.ajuste || null, P0 = M.PAR_BASE, P = M.PAR;
    const nombresPar = { decay: "Peso de las semanas recientes", tdReg: "Regresión de TDs", vegas: "Peso de las casas de apuestas", sdPartido: "Variación de un partido", espn: "Peso de la proyección de ESPN", sdEscala: "Ancho del rango de cada jugador" };
    const cambios = A ? Object.keys(A.par || {}).filter((k) => nombresPar[k] && A.par[k] !== P0[k]) : [];
    const pr = (A && A.pruebas) || {};
    const mejora = (x, inv) => x && x.antes && x.despues !== undefined ? (inv ? `${pct(x.antes)} → <b>${pct(x.despues)}</b>` : `${f2(x.antes)} → <b>${f2(x.despues)}</b>`) : "–";
    const ajusteHTML = !A ? "" : `<div class="panel bloque">${titulo(ico("ajuste") + "Ajuste automático", "Cada día, después de bajar las estadísticas, se vuelve a correr el modelo semana por semana con otras combinaciones de sus parámetros y se compara contra lo que de verdad pasó. Si una combinación se equivoca menos (al menos 1% menos), la página la usa desde ese momento. Con pocas semanas jugadas casi no cambia nada, para no perseguir la suerte.")}
      <p>${A.semanas < 3 ? esc(A.nota || "Todavía hay pocas semanas para ajustar.") : cambios.length ? `Con ${A.semanas} semanas probadas, el modelo cambió: ${cambios.map((k) => `<b>${nombresPar[k]}</b> ${f2(P0[k])} → ${f2(A.par[k])}`).join(" · ")}.` : `Con ${A.semanas} semanas probadas, los valores actuales ya son los que menos se equivocan.`}</p>
      <table class="mini"><tbody>
        <tr><td>Error por jugador (pts)</td><td class="n">${mejora(pr.jugadores)}</td></tr>
        <tr><td>Probabilidad de ganar (pérdida log., más bajo es mejor)</td><td class="n">${mejora(pr.partidos)}</td></tr>
        <tr><td>Semanas que caen dentro del rango (meta: 80%)</td><td class="n">${mejora(pr.rango, true)}</td></tr>
        ${pr.espn ? `<tr><td>Error mezclando con ESPN (pts)</td><td class="n">${mejora(pr.espn)}</td></tr>` : ""}
      </tbody></table>
      <p class="nota">Valores en uso: semanas recientes ${f2(P.decay)} · TDs ${f2(P.tdReg)} · casas de apuestas ${pct(P.vegas)} · ESPN ${pct(P.espn)} · ancho del rango ×${f2(P.sdEscala)}.</p></div>`;
    return `<div class="bloque"><h2>Qué tan bien predice</h2>
      <p class="nota">Compara lo que el modelo proyectaba <b>antes</b> de cada semana contra lo que pasó. ${ayuda("Error promedio = cuántos puntos se equivocó en promedio por jugador (solo jugadores con proyección de 5 o más). Entre más bajo, mejor. Las proyecciones de ESPN se guardan desde que la actualización automática empezó a registrarlas.")}</p></div>
      <div class="kpis">
        <div class="kpi"><div class="v">${tTot ? pct(tOk / tTot) : "–"}</div><div class="l">Ganadores acertados (${tOk} de ${tTot})</div></div>
        <div class="kpi"><div class="v">${f1(maeT)}</div><div class="l">Error promedio por jugador (pts)</div></div>
        <div class="kpi"><div class="v">${cobertura === null ? "–" : pct(cobertura)}</div><div class="l">Semanas dentro del rango (meta 80%) ${ayuda("El rango de cada jugador (de semana mala a buena) debería atrapar sus puntos reales 8 de cada 10 semanas. Si el número es mucho menor, el modelo se confía de más; si es mucho mayor, el rango es demasiado ancho.")}</div></div>
        <div class="kpi"><div class="v">${conE.length ? f1(M.mean(conE.map((f) => f.maeE))) : "–"}</div><div class="l">Error promedio de ESPN (pts)</div></div>
      </div>
      ${filasCal ? `<div class="panel bloque">${titulo("¿Sus porcentajes son confiables?", "Se juntan los partidos según qué tan seguro estaba el modelo del favorito. Si es confiable, cuando dice 70% el favorito gana cerca de 7 de cada 10. 'Exagera' = se confía de más; 'Se queda corto' = el favorito gana más de lo que dice. Con pocos partidos en un grupo, las diferencias pequeñas son suerte.")}
        <div class="tabla-scroll"><table class="mini"><thead><tr><th>El modelo decía</th><th class="n ocultar-movil">Partidos</th><th class="n">Decía</th><th class="n">Ganó</th><th></th></tr></thead><tbody>${filasCal}</tbody></table></div></div>` : ""}
      ${ajusteHTML}
      <div class="panel"><div class="tabla-scroll"><table class="mini"><thead><tr><th>Semana</th><th class="n">Ganadores</th><th class="n">Error marcador</th><th class="n">Error por jugador</th><th class="n">Con lesiones al día</th><th class="n">ESPN</th><th class="n">Jugadores</th></tr></thead><tbody>
      ${filas.slice().reverse().map((f) => `<tr><td>${f.w}</td><td class="n">${f.tot ? f.ok + "/" + f.tot : "–"}</td><td class="n">${f1(f.eM)}</td><td class="n fuerte">${f1(f.mae)}</td><td class="n">${f1(f.maeV)}</td><td class="n">${f1(f.maeE)}</td><td class="n">${f.n}</td></tr>`).join("")}
      </tbody></table></div>
      <p class="nota">"Error por jugador" en semanas pasadas se recalcula con los datos que había antes de esa semana (sin saber de lesiones). "Con lesiones al día" y "ESPN" son las proyecciones guardadas justo antes de los partidos.</p></div>`;
  }

  // ================= JUGADORES =================
  const filtroJ = Object.assign({ pos: "TODOS", texto: "", orden: "valor", asc: false, equipo: "", libres: false, pagina: 0 }, leer("nflf_filtro") || {});
  const POR_PAGINA = 25;
  render.jugadores = function () {
    const el = $("#tab-jugadores");
    const cols = [
      ["rankPos", "Rk", (x) => x.rankPos, ""], ["ppg", "Pts/PJ", (x) => x.ppg, "ocultar-movil"], ["ultimas3", "Últ. 3", (x) => x.ultimas3, "ocultar-movil"],
      ["sem", "Proy S" + SEM, (x) => x.sem.pts, ""], ["ros", "Resto", (x) => x.ros, ""], ["playoffs", "Playoffs", (x) => x.playoffs, "ocultar-movil"],
      ["valor", "Valor", (x) => x.valor, ""], ["tend", "Tend.", (x) => { const p = valorPrevio(x.j.id); return p === null ? 0 : x.valor - p; }, ""],
      ["own", "% ligas", (x) => (x.j.espn ? x.j.espn.own : 0), "ocultar-movil"], ["calendario", "Calend.", (x) => x.calendario, "ocultar-movil"],
    ];
    const get = Object.fromEntries(cols.map((c) => [c[0], c[2]]));
    let filas = M.tabla.filter((x) => (filtroJ.pos === "TODOS" || x.j.pos === filtroJ.pos) &&
      (!filtroJ.equipo || x.j.t === filtroJ.equipo) &&
      (!filtroJ.texto || x.j.n.toLowerCase().includes(filtroJ.texto.toLowerCase())) && (x.j.gp || x.ros > 0) &&
      (!filtroJ.libres || esLibre(x.j.id)));
    const g = get[filtroJ.orden] || get.valor;
    filas.sort((a, b) => (filtroJ.asc ? 1 : -1) * (g(a) - g(b)) || b.ros - a.ros);
    const total = filas.length, paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
    filtroJ.pagina = Math.min(filtroJ.pagina || 0, paginas - 1);
    filas = filas.slice(filtroJ.pagina * POR_PAGINA, (filtroJ.pagina + 1) * POR_PAGINA);
    const calTag = (c) => c >= 1.06 ? `<span class="tag verde">Fácil</span>` : c <= 0.94 ? `<span class="tag rojo">Difícil</span>` : `<span class="tag gris">Normal</span>`;
    const tSl = (j) => (sleeper && j.sl && sleeper.alta[j.sl] >= 500 ? ` <span class="tag verde" title="Agregado ${sleeper.alta[j.sl].toLocaleString("es-MX")} veces en Sleeper en las últimas 24 h">🔥</span>` : "");
    const pag = `<div class="fila entre paginacion"><span class="nota">${total ? `${filtroJ.pagina * POR_PAGINA + 1}–${Math.min(total, (filtroJ.pagina + 1) * POR_PAGINA)} de ${total}` : "Sin resultados"}</span>
      <div class="fila" style="gap:6px"><button class="sec" data-pag="-1" ${filtroJ.pagina === 0 ? "disabled" : ""}>‹ Anterior</button><button class="sec" data-pag="1" ${filtroJ.pagina >= paginas - 1 ? "disabled" : ""}>Siguiente ›</button></div></div>`;
    el.innerHTML = `<div class="fila entre"><h2>Jugadores ${ayuda('Puntos con el puntaje de tu liga. "Valor" (0–100) es su valor de trade: lo que aportará el resto de la temporada por encima de un jugador que encontrarías en agentes libres. "Tend." es cuánto cambió su valor desde la semana pasada. 🔥 = de los más agregados hoy en Sleeper.')}</h2>
      <div class="fila filtros">
        <input type="search" id="buscar" placeholder="Buscar jugador…" value="${esc(filtroJ.texto)}">
        <div class="pos-chips" role="group" aria-label="Posición">${["TODOS", ...M.POS].map((p) => `<button type="button" class="pos-chip ${p} ${p === filtroJ.pos ? "on" : ""}" data-fpos="${p}">${p === "TODOS" ? "Todos" : nombrePos(p)}</button>`).join("")}</div>
        <select id="fEq"><option value="">Todos los equipos</option>${M.TEAMS.map((t) => `<option ${t === filtroJ.equipo ? "selected" : ""}>${t}</option>`).join("")}</select>
        <label class="check"><input type="checkbox" id="fLibres" ${filtroJ.libres ? "checked" : ""}> Solo agentes libres</label>
      </div></div>
      ${filtroJ.libres && !D.liga ? `<p class="nota">Sin tu liga conectada, "libre" = está en menos de la mitad de las ligas de ESPN.</p>` : ""}
      <div class="panel bloque">${pag}<table class="tabla-jug">
        <thead><tr><th>Jugador</th>${cols.map((c) => `<th class="n ord ${c[3]}" data-o="${c[0]}">${c[1]}${filtroJ.orden === c[0] ? (filtroJ.asc ? " ▲" : " ▼") : ""}</th>`).join("")}<th class="ocultar-movil">Estado</th></tr></thead>
        <tbody>${filas.map((x) => `<tr class="clic" data-j="${x.j.id}">
          <td class="c-jug">${jugHTML(x.j, (enRoster(x.j.id) ? "⭐ tuyo" : duenoDe[x.j.id] ? esc(duenoDe[x.j.id].abrev || duenoDe[x.j.id].nombre) : "")) + tSl(x.j)}${estadoTag(x.sem) ? `<div class="solo-movil">${estadoTag(x.sem)}</div>` : ""}</td>
          <td class="n" data-l="Rk">${nombrePos(x.j.pos)}${x.rankPos}</td><td class="n ocultar-movil">${f1(x.ppg)}</td><td class="n ocultar-movil">${f1(x.ultimas3)}</td>
          <td class="n fuerte" data-l="Proy">${x.sem.bye ? "BYE" : f1(x.sem.pts)}</td><td class="n" data-l="Resto">${f0(x.ros)}</td><td class="n ocultar-movil">${f0(x.playoffs)}</td>
          <td class="n" data-l="Valor"><div class="fila" style="gap:6px;justify-content:flex-end;flex-wrap:nowrap"><div class="barra" style="width:50px"><i style="width:${x.valor}%;background:${x.valor >= 60 ? "var(--acento)" : x.valor >= 25 ? "var(--barra)" : "var(--suave)"}"></i></div>${x.valor}</div></td>
          <td class="n" data-l="Tend.">${tendenciaHTML(x)}</td>
          <td class="n ocultar-movil">${x.j.espn ? f0(x.j.espn.own) + "%" : "–"}</td>
          <td class="n ocultar-movil">${calTag(x.calendario)}</td><td class="ocultar-movil">${estadoTag(x.sem)}</td></tr>`).join("")}</tbody></table>${pag}</div>`;
    const re = (reiniciar) => { if (reiniciar) filtroJ.pagina = 0; guardar("nflf_filtro", filtroJ); render.jugadores(); };
    $("#buscar").oninput = (e) => { filtroJ.texto = e.target.value; clearTimeout(re.t); re.t = setTimeout(() => { re(true); const b = $("#buscar"); b.focus(); b.setSelectionRange(b.value.length, b.value.length); }, 250); };
    el.querySelectorAll("[data-fpos]").forEach((b) => (b.onclick = () => { filtroJ.pos = b.dataset.fpos; re(true); }));
    $("#fEq").onchange = (e) => { filtroJ.equipo = e.target.value; re(true); };
    $("#fLibres").onchange = (e) => { filtroJ.libres = e.target.checked; re(true); };
    el.querySelectorAll("[data-pag]").forEach((b) => (b.onclick = () => { filtroJ.pagina += +b.dataset.pag; re(); el.scrollIntoView({ block: "start" }); }));
    el.querySelectorAll("th.ord").forEach((th) => (th.onclick = () => {
      if (filtroJ.orden === th.dataset.o) filtroJ.asc = !filtroJ.asc; else { filtroJ.orden = th.dataset.o; filtroJ.asc = th.dataset.o === "rankPos"; }
      re(true);
    }));
    conectarClics(el);
  };

  // ================= DETALLE DE JUGADOR =================
  function usoHTML(j) {
    const u = j.uso;
    if (!u || j.pos === "K" || j.pos === "DST") return "";
    const filasU = u.filas.slice(-6);
    const fl = (x) => (x.length ? x : []);
    const tend = u.tendencia;
    const flecha = Math.abs(tend) < 0.05 ? "" : tend > 0 ? `<span class="tend sube">▲ ${Math.round(tend * 100)} pts</span>` : `<span class="tend baja">▼ ${Math.round(-tend * 100)} pts</span>`;
    const ts = j.base && j.base.ts ? Math.round(j.base.ts * 100) + "%" : "–";
    return `<h3 style="margin-top:14px">Uso ${ayuda("Qué tanto lo usa su equipo. % de snaps = jugadas ofensivas en las que estuvo en el campo. Zona roja = jugadas dentro de la yarda 20 rival, donde salen la mayoría de los TDs. Si su uso sube en las últimas semanas, su proyección también sube.")}</h3>
      <div class="kpis chicos">
        <div class="kpi"><div class="v">${pct(u.snapUlt)}</div><div class="l">Snaps (últimos 2) ${flecha}</div></div>
        <div class="kpi"><div class="v">${j.pos === "QB" ? f1(j.base.att) : ts}</div><div class="l">${j.pos === "QB" ? "Pases intentados por partido" : "De los pases de su equipo"}</div></div>
        <div class="kpi"><div class="v">${f1(u.rzCar + u.rzTgt)}</div><div class="l">Jugadas en zona roja por partido</div></div>
        <div class="kpi"><div class="v">${j.base ? f0(j.base.ay) : "–"}</div><div class="l">Air yards por partido</div></div>
      </div>
      <div class="tabla-scroll"><table class="mini"><thead><tr><th>Sem</th><th class="n">% snaps</th><th class="n">Acarreos ZR</th><th class="n">Targets ZR</th><th class="n">Acarreos en la 5</th></tr></thead><tbody>
      ${fl(filasU).map((x) => `<tr><td>${x[0]}</td><td class="n">${pct(x[1])}</td><td class="n">${x[2]}</td><td class="n">${x[3]}</td><td class="n">${x[4]}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function detalle(id) {
    const j = M.porId[id], x = j.fila;
    const aj = SY.estado.ajustes[id];
    const reales = x.reales;
    const barras = [];
    for (let w = 1; w <= ULTIMA; w++) {
      const r = reales.find((y) => y.w === w);
      const fut = x.futuros.find((y) => y.g.w === w);
      if (r) barras.push({ x: w, y: r.pts, tipo: "real", titulo: `S${w} vs ${r.rival}: ${f1(r.pts)} pts` });
      else if (fut) barras.push({ x: w, y: fut.pts, tipo: "proy", playoff: PLAYOFFS.includes(w), titulo: `S${w} ${fut.rival}: proyección ${f1(fut.pts)}` });
      else barras.push({ x: w, y: 0, tipo: "bye", playoff: PLAYOFFS.includes(w), titulo: M.byes[j.t] === w ? "Descanso" : "No jugó" });
    }
    let tablaReal = "";
    if (j.pos === "DST") {
      tablaReal = `<thead><tr><th>Sem</th><th>Rival</th><th class="n">Sacks</th><th class="n">INT</th><th class="n">FR</th><th class="n">TD</th><th class="n">Pts perm.</th><th class="n">Pts</th></tr></thead><tbody>${reales.map((r) =>
        `<tr><td>${r.w}</td><td>${r.rival}</td><td class="n">${r.f[2]}</td><td class="n">${r.f[3]}</td><td class="n">${r.f[4]}</td><td class="n">${r.f[6]}</td><td class="n">${r.f[9]}</td><td class="n fuerte">${f1(r.pts)}</td></tr>`).join("")}</tbody>`;
    } else if (j.pos === "K") {
      tablaReal = `<thead><tr><th>Sem</th><th>Rival</th><th>FG anotados</th><th class="n">FG fallados</th><th class="n">PAT</th><th class="n">Pts</th></tr></thead><tbody>${reales.map((r) =>
        `<tr><td>${r.w}</td><td>${r.rival}</td><td>${r.k[2].join(", ") || "–"}</td><td class="n">${r.k[3].length}</td><td class="n">${r.k[4]}/${r.k[4] + r.k[5]}</td><td class="n fuerte">${f1(r.pts)}</td></tr>`).join("")}</tbody>`;
    } else {
      const qb = j.pos === "QB";
      tablaReal = `<thead><tr><th>Sem</th><th>Rival</th>${qb ? `<th class="n">Comp/Int</th><th class="n">Yd pase</th><th class="n">TD</th><th class="n">INT</th>` : `<th class="n">Obj</th><th class="n">Rec</th><th class="n">Yd rec</th>`}<th class="n">Acarreos</th><th class="n">Yd carrera</th>${qb ? "" : `<th class="n">TD</th>`}<th class="n">Pts</th></tr></thead><tbody>${reales.map((r) => {
        const s = r.s;
        return `<tr><td>${r.w}</td><td>${r.rival}</td>${qb ? `<td class="n">${s.cmp}/${s.att}</td><td class="n">${s.pyd}</td><td class="n">${s.ptd}</td><td class="n">${s.int}</td>` : `<td class="n">${s.tgt}</td><td class="n">${s.rec}</td><td class="n">${s.recyd}</td>`}<td class="n">${s.car}</td><td class="n">${s.ryd}</td>${qb ? "" : `<td class="n">${s.rtd + s.rectd}</td>`}<td class="n fuerte">${f1(r.pts)}</td></tr>`;
      }).join("")}</tbody>`;
    }
    const dv = M.dvp().equipos;
    const futuras = x.futuros.slice(0, 13).map((p) => {
      const op = p.g.home === j.t ? p.g.away : p.g.home;
      const d = ["QB", "RB", "WR", "TE"].includes(j.pos) && dv[op] ? dv[op][j.pos] : null;
      return `<tr><td>${p.g.w}${PLAYOFFS.includes(p.g.w) ? " 🏆" : ""}</td><td>${esc(p.rival)}${d ? ` <span class="nota" title="Lugar de su defensa en puntos permitidos a ${j.pos} (1 = la que más permite)">(${d.rank}º)</span>` : ""}</td><td>${linea(p.s, j.pos)}</td><td class="n fuerte">${f1(p.pts)}</td><td>${estadoTag(p)}</td></tr>`;
    }).join("");
    const tdNota = j.base && x.j.gp >= 3 ? (x.tdReal - x.tdEsp >= 1.5 ? `<span class="tag amar">Ha anotado ${f1(x.tdReal - x.tdEsp)} TDs más de lo que sus yardas sugieren (posible baja)</span>` :
      x.tdEsp - x.tdReal >= 1.5 ? `<span class="tag verde">Ha anotado ${f1(x.tdEsp - x.tdReal)} TDs menos de lo esperado (posible alza)</span>` : "") : "";
    const rol = j.factorRol && Math.abs(j.factorRol - 1) >= 0.05 ? `<span class="tag ${j.factorRol > 1 ? "verde" : "amar"}">${j.factorRol > 1 ? "Rol en aumento" : "Rol a la baja"} (snaps recientes)</span>` : "";
    const ol = j.espn && j.espn.ol ? `<div class="ayuda bloque"><b>Análisis de ESPN para la semana ${SEM}</b> <span class="nota">(en inglés)</span><p style="margin:6px 0 0">${esc(j.espn.ol)}</p><a class="nota" href="${traducir(j.espn.ol)}" target="_blank" rel="noopener">Traducir</a></div>` : "";
    const vPrev = valorPrevio(id);
    $("#modalCuerpo").innerHTML = `
      <div class="fila det-cab">${avatar(j, true)}<div><h2>${esc(j.n)}</h2>
        <div class="nota"><span class="pos ${j.pos}">${nombrePos(j.pos)}</span> ${logo(j.t, "chico")}${esc(M.EQUIPOS[j.t] || j.t)}${(() => { const b = M.byes[j.t]; return !b ? "" : " · " + (b < SEM ? "ya descansó" : b === SEM ? "descansa esta semana" : "descansa la semana " + b); })()}
        ${j.espn ? ` · en el ${j.espn.own}% de las ligas de ESPN` : ""}${duenoDe[id] ? " · equipo: " + esc(duenoDe[id].nombre) : ""}</div>
        <div style="margin-top:6px">${estadoTag(x.sem)} ${tdNota} ${rol}</div>
        ${x.sem.companeros && x.sem.disp.f > 0 ? `<p class="nota" style="margin:6px 0 0">Semana ${SEM}: ${esc(x.sem.companeros)}.</p>` : ""}</div></div>
      <div class="fila det-acciones">
        ${enRoster(id) ? `${ligaMia ? "" : `<button class="sec" data-acc="quitar">Quitar de mi equipo</button>`}<button class="sec" data-acc="dar">Ofrecerlo en un trade</button>` :
          `${ligaMia ? "" : `<button class="sec" data-acc="agregar">Agregar a mi equipo</button>`}<button class="sec" data-acc="pedir">Pedirlo en un trade</button>`}
        <button class="sec" data-acc="comparar">Comparar</button>
        <button class="sec" data-acc="seguir">${seguido(id) ? "★ Dejar de seguir" : "☆ Seguir"}</button>
      </div>
      <div class="kpis">
        <div class="kpi"><div class="v">${f1(x.ppg)}</div><div class="l">Pts por partido (${j.gp} PJ)</div></div>
        <div class="kpi"><div class="v">${x.sem.bye ? "BYE" : f1(x.sem.pts)}</div><div class="l">Proyección semana ${SEM}${x.sem.espn ? " (ESPN: " + f1(x.sem.espn) + ")" : ""}</div></div>
        <div class="kpi"><div class="v">${f0(x.ros)}</div><div class="l">Resto de temporada (${x.juegosRest} partidos)</div></div>
        <div class="kpi"><div class="v">${x.valor} ${tendenciaHTML(x)}</div><div class="l">Valor de trade · ${nombrePos(j.pos)}${x.rankPos}${vPrev !== null ? ` (antes ${vPrev})` : ""}</div></div>
      </div>
      <div id="notaJugador"></div>
      ${ol}
      <h3>Puntos por semana <span class="nota">(azul = real, claro = proyección, sombreado = playoffs)</span></h3>${graficaSVG(barras, 150)}
      ${usoHTML(j)}
      ${reales.length ? `<h3 style="margin-top:14px">Partidos jugados</h3><div class="tabla-scroll"><table class="mini">${tablaReal}</table></div>` : ""}
      <h3 style="margin-top:14px">Próximos partidos</h3>
      <div class="tabla-scroll"><table class="mini"><thead><tr><th>Sem</th><th>Rival</th><th>Proyección</th><th class="n">Pts</th><th></th></tr></thead><tbody>${futuras}</tbody></table></div>
      ${j.pos === "DST" ? "" : `<details class="detalles" ${aj ? "open" : ""}><summary>Corregir su estado (lesión, regreso, suspensión)</summary>
        <p class="nota">Si sabes algo que ESPN todavía no refleja, ajústalo aquí y todas las proyecciones lo tomarán en cuenta.</p>
        <div class="fila">
          <select id="ajEst">${[["", "Sin ajuste (usar ESPN)"], ["activo", "Juega normal"], ["q", "Cuestionable"], ["d", "Dudoso"], ["out", "Fuera esta semana"], ["ir", "Fuera varias semanas"]]
            .map(([v, t]) => `<option value="${v}" ${(aj ? aj.est : "") === v ? "selected" : ""}>${t}</option>`).join("")}</select>
          <label class="nota" id="ajHastaL" ${aj && aj.est === "ir" ? "" : "hidden"}>hasta la semana <input type="number" id="ajHasta" min="${SEM}" max="18" value="${aj && aj.hasta ? aj.hasta : SEM + 3}" style="width:70px"></label>
          <input type="text" id="ajNota" placeholder="Nota (opcional)" value="${esc(aj && aj.nota ? aj.nota : "")}" style="flex:1;min-width:160px">
          <button class="btn" id="ajGuardar">Guardar</button>
        </div></details>`}`;
    $("#modal").hidden = false;
    // Última noticia (Rotowire vía ESPN)
    if (EL && j.eid) {
      const pintar = (n) => {
        const box = $("#notaJugador");
        if (!box || !n || (!n.titular && !n.temporada)) return;
        box.innerHTML = `<div class="ayuda bloque noticia">${n.titular ? `<div class="fila entre"><b>Última noticia</b><span class="nota">${haceCuanto(n.fecha)} · Rotowire</span></div><p style="margin:6px 0 0"><b>${esc(n.titular)}</b></p><p class="nota" style="margin:4px 0 0">${esc(n.historia)}</p>` : ""}
          ${n.temporada ? `<details class="detalles"><summary>Perspectiva de temporada (ESPN)</summary><p class="nota">${esc(n.temporada)}</p></details>` : ""}
          <a class="nota" href="${traducir((n.titular || "") + " " + (n.historia || n.temporada || ""))}" target="_blank" rel="noopener">Traducir al español</a></div>`;
      };
      if (noticiasCache[j.eid] !== undefined) pintar(noticiasCache[j.eid]);
      else EL.noticia(j.eid).then((n) => { noticiasCache[j.eid] = n; if (!$("#modal").hidden) pintar(n); }).catch(() => {});
    }
    if ($("#ajEst")) {
      $("#ajEst").onchange = (e) => ($("#ajHastaL").hidden = e.target.value !== "ir");
      $("#ajGuardar").onclick = () => {
        const est = $("#ajEst").value;
        if (!est) delete SY.estado.ajustes[id];
        else SY.estado.ajustes[id] = { est, nota: $("#ajNota").value.trim(), hasta: est === "ir" ? +$("#ajHasta").value : null, fecha: new Date().toISOString().slice(0, 10) };
        SY.guardar();
        recalcularTodo();
        detalle(id);
      };
    }
    $("#modalCuerpo").querySelectorAll("[data-acc]").forEach((b) => (b.onclick = () => {
      const a = b.dataset.acc;
      if (a === "seguir") {
        const L = SY.estado.seguimiento;
        if (seguido(id)) SY.estado.seguimiento = L.filter((z) => z.id !== id);
        else L.push({ id, nota: "", fecha: new Date().toISOString().slice(0, 10) });
        SY.guardar(); detalle(id); repintar(); return;
      }
      if (a === "comparar") { if (!comparar.includes(id)) { comparar.push(id); comparar = comparar.slice(-4); guardar("nflf_comparar", comparar); } $("#modal").hidden = true; abrir("equipo"); setTimeout(() => { const c = $("#comparador"); if (c) c.scrollIntoView({ behavior: "smooth" }); }, 50); return; }
      if (a === "quitar") roster = roster.filter((r) => r !== id);
      if (a === "agregar" && !enRoster(id)) roster.push(id);
      if (a === "quitar" || a === "agregar") guardarRoster();
      if (a === "dar" && !trade.doy.includes(id)) trade.doy.push(id);
      if (a === "pedir" && !trade.recibo.includes(id)) trade.recibo.push(id);
      $("#modal").hidden = true;
      abrir(a === "dar" || a === "pedir" ? "trades" : actual);
    }));
  }
  function abrirModalHTML(html) { $("#modalCuerpo").innerHTML = html; $("#modal").hidden = false; }
  $("#cerrarModal").onclick = () => ($("#modal").hidden = true);
  $("#modal").onclick = (e) => { if (e.target.id === "modal") $("#modal").hidden = true; };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("#modal").hidden = true; });
  function conectarClics(el) {
    el.querySelectorAll("[data-j]").forEach((tr) => (tr.onclick = (e) => {
      // Un botón o enlace dentro de la fila hace lo suyo; un enlace que es el jugador mismo abre su ficha
      const c = e.target.closest("button, a, input, select");
      if (c && c !== tr) return;
      if (c) e.preventDefault();
      detalle(tr.dataset.j);
    }));
  }

  // ================= TRADES =================
  const trade = { doy: [], recibo: [] };
  let vistaTrades = "recomendados", posValores = "TODOS";
  // Equipo rival elegido en "Tú recibes": se recuerda entre repintados para poder agregar varios jugadores seguidos
  let otroEq = "", tTrades = 0;
  // Repinta el análisis poco después del último toque: si tocas varios jugadores rápido solo se calcula una vez
  function repintarTrades(espera) {
    clearTimeout(tTrades);
    tTrades = setTimeout(() => { const y = window.scrollY; render.trades(); window.scrollTo(0, y); }, espera == null ? 180 : espera);
  }
  // Respuesta inmediata al tocar un jugador: lo pasa a la lista sin esperar el cálculo del trade
  function moverALista(el, clave, id, chip) {
    if (chip) chip.remove();
    const ul = el.querySelector(".lado-trade." + clave + " .lista-trade");
    if (!ul) return;
    const vacio = ul.querySelector("li.nota"); if (vacio) vacio.remove();
    const x = M.porId[id].fila, li = document.createElement("li");
    li.innerHTML = `<div>${jugHTML(x.j, "resto: " + f0(x.ros) + " pts")}</div><div class="fila" style="gap:8px"><span class="fuerte">${x.valor}</span></div>`;
    ul.appendChild(li);
  }
  // Señales de que un jugador probablemente baje (para no pagar de más)
  function razonesVenta(x) {
    const r = [];
    if (x.tdReal - x.tdEsp >= 1.2) r.push(`ha anotado ~${f1(x.tdReal - x.tdEsp)} TDs más de lo que sus yardas sugieren`);
    if (x.calendario <= 0.95) r.push("calendario difícil lo que resta");
    if (x.ultimas3 > x.ppg + 3) r.push("viene de semanas muy altas");
    if (x.j.factorRol && x.j.factorRol < 0.95) r.push("está jugando menos snaps");
    if (x.j.base && x.j.pos !== "QB" && x.j.base.ts < 0.15 && x.j.pos !== "RB") r.push("pocos pases dirigidos para su producción");
    return r;
  }
  function razonesCompra(x) {
    const r = [];
    if (x.tdEsp - x.tdReal >= 1.2) r.push(`le han faltado ~${f1(x.tdEsp - x.tdReal)} TDs para lo que produce en yardas`);
    if (x.j.base && x.j.base.ts >= 0.22) r.push(`recibe el ${Math.round(x.j.base.ts * 100)}% de los pases de su equipo`);
    if (x.j.base && x.j.base.car >= 15) r.push(`${f1(x.j.base.car)} acarreos por partido`);
    if (x.j.factorRol && x.j.factorRol > 1.05) r.push("su uso va en aumento");
    if (x.calendario >= 1.05) r.push("calendario fácil lo que resta");
    if (x.ultimas3 < x.ppg - 3) r.push("viene de semanas flojas");
    if (x.j.prev && x.j.prev.g >= 8 && x.j.base) {
      const pp = M.puntos(Object.fromEntries(D.stats.map((k, i) => [k, x.j.prev.s[i] || 0])), x.j.pos, false);
      if (pp > x.ppg + 2) r.push(`el año pasado promedió ${f1(pp)} pts`);
    }
    return r;
  }
  render.trades = function () {
    const el = $("#tab-trades");
    const pest = `<div class="seg">${[["recomendados", "Recomendados"], ["analizar", "Analizar"], ["valores", "Valores"]].map(([k, t]) => `<button class="${vistaTrades === k ? "on" : ""}" data-vt="${k}">${t}</button>`).join("")}</div>`;
    if (vistaTrades === "valores") { el.innerHTML = pest + tablaValores(); conectarTrades(el); return; }
    if (vistaTrades === "recomendados") { el.innerHTML = pest + `<div id="recoTrades"></div>`; conectarTrades(el); pintarMercado($("#recoTrades"), true); return; }
    const lado = (clave, tit) => {
      const ids = trade[clave];
      return `<div class="panel lado-trade ${clave}">${titulo(tit)}
        <div class="fila"><input type="text" list="listaJugadores" id="in-${clave}" placeholder="Escribe un jugador…" style="flex:1;min-width:180px"><button class="btn" data-add="${clave}">Agregar</button></div>
        <ul class="lista-trade">${ids.map((id) => { const x = M.porId[id].fila; return `<li><div class="clic" data-j="${id}" style="cursor:pointer">${jugHTML(x.j, "resto: " + f0(x.ros) + " pts")}</div>
          <div class="fila" style="gap:8px"><span class="fuerte">${x.valor}</span>${tendenciaHTML(x)}<button class="x" data-del="${clave}" data-id="${id}">×</button></div></li>`; }).join("") || `<li class="nota">Nadie todavía</li>`}</ul>
        ${clave === "doy" ? (roster.length ? `<div class="nota">Toca para agregar de tu equipo:</div>${chipsPorPos(roster.filter((id) => !trade.doy.includes(id)), (id) => `data-rap="doy" data-id="${id}"`)}` : `<p class="nota">Agrega tu roster en Mi equipo para ver el impacto en tu alineación.</p>`) : ""}
        ${clave === "recibo" && D.liga ? `<div class="nota">Roster de otro equipo:</div><select id="otroEquipo"><option value="">Elegir equipo…</option>${D.liga.equipos.filter((e) => !e.mio).map((e) => `<option value="${e.id}"${String(e.id) === otroEq ? " selected" : ""}>${esc(e.nombre)}</option>`).join("")}</select><div id="chipsOtro">${chipsOtroHTML()}</div>` : ""}
      </div>`;
    };
    let res = "";
    if (trade.doy.length && trade.recibo.length) {
      // ¿De qué equipo son los que recibo? Si todos son del mismo, se calcula su lado también
      const duenos = Array.from(new Set(trade.recibo.map((id) => duenoDe[id] && !duenoDe[id].mio ? duenoDe[id].id : null)));
      const otro = duenos.length === 1 && duenos[0] !== null ? D.liga.equipos.find((e) => e.id === duenos[0]) : null;
      const r = M.evaluarTrade(trade.doy, trade.recibo, roster.some((id) => trade.doy.includes(id)) ? roster : null, otro ? otro.jugadores : null,
        { miIR: irMio, miMax: ligaMia ? M.cfg.rosterMax : Infinity, suIR: irDe(otro), suMax: M.cfg.rosterMax });
      const nombres = (ids) => ids.map((id) => `<b>${esc(M.porId[id].n)}</b>`).join(" y ");
      const lugar = (r.impacto && r.impacto.soltar.length ? `<li>✂️ Recibes más jugadores de los que das y tu roster quedaría pasado del máximo (${M.cfg.rosterMax}): tendrías que soltar a ${nombres(r.impacto.soltar)}. Ya está contado en el veredicto.</li>` : "")
        + (r.impactoOtro && r.impactoOtro.soltar.length ? `<li>✂️ ${esc(otro.nombre)} tendría que soltar a ${nombres(r.impactoOtro.soltar)} para hacer lugar.</li>` : "")
        + trade.recibo.filter((id) => otro && irDe(otro).includes(id)).map((id) => `<li>🏥 <b>${esc(M.porId[id].n)}</b> está en el IR de ${esc(otro.nombre)}: al recibirlo ${plantilla().irLibres && M.elegibleIR(M.porId[id]) ? "puedes ponerlo en tu IR" : "ocupa un lugar en tu banca"}.</li>`).join("");
      const max = Math.max(r.vD, r.vR, 1);
      const imp = r.impacto ? `<p style="margin-top:10px"><b>Tu alineación:</b> ${r.impacto.dif >= 0 ? `<span class="bueno fuerte">+${f1(r.impacto.porSemana)} pts por semana</span>` : `<span class="malo fuerte">${f1(r.impacto.porSemana)} pts por semana</span>`}
        (${f0(r.impacto.antes)} → ${f0(r.impacto.luego)} pts de aquí al final). Considera a quién pondrías de titular cada semana, descansos y lesiones.</p>` : "";
      const impO = r.impactoOtro ? `<p><b>Para ${esc(otro.nombre)}:</b> ${r.impactoOtro.dif >= 0 ? `<span class="bueno fuerte">+${f1(r.impactoOtro.porSemana)}</span>` : `<span class="malo fuerte">${f1(r.impactoOtro.porSemana)}</span>`} pts por semana en su alineación.
        <span class="tag ${r.acepta >= 0.5 ? "verde" : r.acepta >= 0.3 ? "amar" : "rojo"}">Probabilidad de que acepte: ${pct(r.acepta)}</span> ${ayuda("Estimación: sube si el trade le da valor parecido o mayor y mejora su alineación. Es una guía; cada persona negocia distinto.")}</p>` :
        D.liga ? "" : `<p class="nota">Conecta tu liga para ver también cuánto gana o pierde el otro equipo y qué tan probable es que acepte.</p>`;
      const recibeMejor = Math.max(...trade.recibo.map((id) => M.porId[id].fila.valor)) > Math.max(...trade.doy.map((id) => M.porId[id].fila.valor));
      const playD = M.sum(trade.doy.map((id) => M.porId[id].fila.playoffs)), playR = M.sum(trade.recibo.map((id) => M.porId[id].fila.playoffs));
      const avisos = trade.recibo.map((id) => { const x = M.porId[id].fila; const rz = razonesVenta(x); return rz.length && x.ppg - x.rosPG >= 1.5 ? `<li>⚠️ <b>${esc(x.j.n)}</b>: ${esc(rz.join("; "))}. Probablemente baje.</li>` : ""; }).join("")
        + trade.doy.map((id) => { const x = M.porId[id].fila; const rz = razonesCompra(x); return rz.length && x.rosPG - x.ppg >= 1.5 ? `<li>💡 <b>${esc(x.j.n)}</b> podría subir: ${esc(rz.join("; "))}.</li>` : ""; }).join("");
      const pos = r.porPuntos ? Math.max(0, Math.min(100, 50 + r.impacto.porSemana * 12)) : Math.max(0, Math.min(100, 50 + r.dif * 125));
      const justo = Math.abs(r.dif) < 0.1 ? "parejo en valor" : r.dif > 0 ? "a tu favor en valor (les cuesta más aceptarlo)" : "a favor del otro equipo en valor";
      res = `<div class="veredicto ${r.clase}"><div class="ver-cab"><span class="ver-ico" aria-hidden="true">${r.clase === "justo" ? "⚖️" : r.clase === "favor" ? "✅" : "❌"}</span><h3>${r.veredicto}</h3></div>
        <div class="balanza" role="img" aria-label="${esc(r.veredicto)}"><div class="bz-pista"><span class="bz-justo"></span><span class="bz-aguja" style="left:${pos}%"></span></div>
          <div class="fila entre bz-lbl"><span>Pierdes</span><span>${r.porPuntos ? "Igual" : "Justo"}</span><span>Ganas</span></div></div>
        ${r.porPuntos ? `<p class="nota" style="margin-top:6px">Tu alineación de aquí al final: ${f0(r.impacto.antes)} → ${f0(r.impacto.luego)} pts. Cuenta a quién pondrías de titular cada semana, descansos y lesiones.</p>` : ""}
        ${impO}
        <details class="detalles"><summary>Valor de trade de cada lado (${justo})</summary>
        <div class="grid2" style="margin-top:10px">
          <div><div class="nota">Valor que das</div><div class="fila"><div class="barra" style="flex:1"><i style="width:${(r.vD / max) * 100}%;background:var(--rojo)"></i></div><b>${f0(r.vD)}</b></div></div>
          <div><div class="nota">Valor que recibes</div><div class="fila"><div class="barra" style="flex:1"><i style="width:${(r.vR / max) * 100}%"></i></div><b>${f0(r.vR)}</b></div></div>
        </div><p class="nota">El valor mide lo que aporta cada jugador por encima de uno de waivers, sin importar tu roster. Sirve para saber si el otro equipo lo vería justo.</p></details>
        ${r.porPuntos ? "" : imp}
        ${avisos || lugar ? `<ul class="avisos">${lugar}${avisos}</ul>` : ""}
        <p class="nota" style="margin-top:8px">${recibeMejor ? "Recibes al mejor jugador del trade; eso suele valer más que varias piezas medianas. " : "Das al mejor jugador del trade; asegúrate de que lo que recibes llene una necesidad real. "}
        Playoffs de fantasy (semanas ${PLAYOFFS.join(", ")}): das ${f0(playD)} pts proyectados y recibes ${f0(playR)}.</p></div>`;
    }
    el.innerHTML = `${pest}<h2>Analizar un trade ${ayuda("Si das jugadores de tu equipo, el veredicto es cuántos puntos por semana gana o pierde tu mejor alineación de aquí al final de la temporada. Si no, compara el valor de cada lado (lo que aportará cada jugador por encima de uno de waivers).")}</h2>
      <div class="lados bloque">${lado("doy", ico("das") + " Tú das")}${lado("recibo", ico("recibes") + " Tú recibes")}</div>${res}
      ${trade.doy.length || trade.recibo.length ? `<div class="fila" style="margin-top:12px">
        ${trade.doy.length && trade.recibo.length ? `<input type="text" id="notaTrade" placeholder="Nota: con quién, qué te contestaron…" style="flex:1;min-width:200px"><button class="btn" id="guardarTrade">Guardar trade</button><button class="sec" id="tradeHecho" title="Guárdalo como hecho para seguir si te convino">Ya lo hice</button>` : ""}
        <button class="sec" id="limpiarTrade">Limpiar</button></div>` : ""}
      ${guardadosHTML()}`;
    const add = (clave) => { const id = desdeEntrada($("#in-" + clave).value); if (id && !trade[clave].includes(id)) { trade[clave].push(id); repintarTrades(0); } };
    el.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => add(b.dataset.add)));
    ["doy", "recibo"].forEach((c) => ($("#in-" + c).onkeydown = (e) => { if (e.key === "Enter") add(c); }));
    el.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => { trade[b.dataset.del] = trade[b.dataset.del].filter((i) => i !== b.dataset.id); b.closest("li").remove(); repintarTrades(); }));
    el.querySelectorAll("[data-rap]").forEach((b) => (b.onclick = () => { const id = b.dataset.id; if (!trade.doy.includes(id)) trade.doy.push(id); moverALista(el, "doy", id, b); repintarTrades(); }));
    if ($("#limpiarTrade")) $("#limpiarTrade").onclick = () => { trade.doy = []; trade.recibo = []; render.trades(); };
    const guardarT = (hecho) => {
      SY.estado.trades.unshift({ id: "t" + Date.now(), doy: trade.doy.slice(), recibo: trade.recibo.slice(), nota: $("#notaTrade").value.trim(), fecha: new Date().toISOString().slice(0, 10), hecho: hecho ? SEM : undefined });
      SY.guardar(); render.trades();
    };
    if ($("#guardarTrade")) $("#guardarTrade").onclick = () => guardarT(false);
    if ($("#tradeHecho")) $("#tradeHecho").onclick = () => guardarT(true);
    el.querySelectorAll("[data-thecho]").forEach((b) => (b.onclick = () => {
      const t = SY.estado.trades.find((z) => z.id === b.dataset.thecho);
      if (t) { t.hecho = SEM; SY.guardar(); render.trades(); }
    }));
    el.querySelectorAll("[data-tcargar]").forEach((b) => (b.onclick = () => {
      const t = SY.estado.trades.find((z) => z.id === b.dataset.tcargar);
      if (t) { trade.doy = t.doy.filter((i) => M.porId[i]); trade.recibo = t.recibo.filter((i) => M.porId[i]); render.trades(); window.scrollTo(0, 0); }
    }));
    el.querySelectorAll("[data-tborrar]").forEach((b) => (b.onclick = () => {
      if (b.dataset.seguro !== "1") { b.dataset.seguro = "1"; b.textContent = "¿Seguro? Toca otra vez"; return; }
      SY.estado.trades = SY.estado.trades.filter((z) => z.id !== b.dataset.tborrar); SY.guardar(); render.trades();
    }));
    el.querySelectorAll("[data-tnota]").forEach((inp) => (inp.onchange = () => {
      const t = SY.estado.trades.find((z) => z.id === inp.dataset.tnota);
      if (t) { t.nota = inp.value.trim(); SY.guardar(); }
    }));
    if ($("#otroEquipo")) $("#otroEquipo").onchange = (e) => { otroEq = e.target.value; $("#chipsOtro").innerHTML = chipsOtroHTML(); };
    // Un solo manejador para los jugadores del otro equipo (sobrevive cuando se cambia la lista)
    if ($("#chipsOtro")) $("#chipsOtro").onclick = (e) => {
      const b = e.target.closest("button[data-id]"); if (!b) return;
      const id = b.dataset.id; if (!trade.recibo.includes(id)) trade.recibo.push(id);
      moverALista(el, "recibo", id, b); repintarTrades();
    };
    conectarTrades(el);
  };
  function chipsOtroHTML() {
    const eq = otroEq && D.liga ? D.liga.equipos.find((x) => String(x.id) === otroEq) : null;
    if (!eq) return "";
    const ids = eq.jugadores.filter((id) => M.porId[id] && !trade.recibo.includes(id));
    return ids.length ? chipsPorPos(ids, (id) => `data-id="${id}"`) : `<span class="nota">Ya agregaste a todos sus jugadores.</span>`;
  }
  function conectarTrades(el) {
    el.querySelectorAll("[data-vt]").forEach((b) => (b.onclick = () => { vistaTrades = b.dataset.vt; render.trades(); }));
    el.querySelectorAll("[data-pval]").forEach((b) => (b.onclick = () => { posValores = b.dataset.pval; render.trades(); }));
    el.querySelectorAll("[data-tpedir]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); if (!trade.recibo.includes(b.dataset.tpedir)) trade.recibo.push(b.dataset.tpedir); vistaTrades = "analizar"; render.trades(); window.scrollTo(0, 0); }));
    conectarClics(el);
  }
  function tablaValores() {
    const filas = M.tabla.filter((x) => x.valor > 0 && (posValores === "TODOS" || x.j.pos === posValores) && x.j.pos !== "K").slice(0, 80);
    const hay = valorPrevio(filas[0] && filas[0].j.id) !== null;
    return `<div class="fila entre bloque"><div><h2>Tabla de valores de trade</h2>
        <p class="nota">Valor de 0 a 100 con el puntaje de tu liga, y cuánto cambió desde la semana pasada. ${ayuda("Como la tabla semanal de FantasyPros o KeepTradeCut: un trade es justo si el valor que das y el que recibes es parecido. El valor mide lo que aportará el jugador de aquí al final de la temporada por encima de alguien de waivers, así que las lesiones y el calendario lo mueven.")}</p></div>
        <div class="pos-chips" role="group" aria-label="Posición">${["TODOS", "QB", "RB", "WR", "TE", "DST"].map((p) => `<button type="button" class="pos-chip ${p} ${p === posValores ? "on" : ""}" data-pval="${p}">${p === "TODOS" ? "Todas" : nombrePos(p)}</button>`).join("")}</div></div>
      <div class="panel"><div class="tabla-scroll"><table class="mini"><thead><tr><th class="n">#</th><th>Jugador</th><th class="n">Valor</th><th class="n">${hay ? "Cambio" : ""}</th><th class="n ocultar-movil">Resto</th><th class="n ocultar-movil">Playoffs</th><th></th></tr></thead><tbody>
      ${filas.map((x, i) => `<tr class="clic" data-j="${x.j.id}"><td class="n nota">${i + 1}</td><td>${jugHTML(x.j, enRoster(x.j.id) ? "⭐ tuyo" : duenoDe[x.j.id] ? esc(duenoDe[x.j.id].abrev || duenoDe[x.j.id].nombre) : "")}</td>
        <td class="n"><div class="fila" style="gap:6px;justify-content:flex-end;flex-wrap:nowrap"><div class="barra" style="width:60px"><i style="width:${x.valor}%;background:${x.valor >= 60 ? "var(--acento)" : x.valor >= 25 ? "var(--barra)" : "var(--suave)"}"></i></div><b>${x.valor}</b></div></td>
        <td class="n">${tendenciaHTML(x)}</td><td class="n ocultar-movil">${f0(x.ros)}</td><td class="n ocultar-movil">${f0(x.playoffs)}</td>
        <td>${enRoster(x.j.id) ? "" : `<button class="sec chico" data-tpedir="${x.j.id}">Pedir</button>`}</td></tr>`).join("")}
      </tbody></table></div></div>`;
  }

  function guardadosHTML() {
    const L = SY.estado.trades;
    if (!L.length) return `<div class="panel bloque">${titulo("Trades guardados")}<p class="nota">Cuando analices un trade, guárdalo con una nota para revisarlo después desde cualquier dispositivo.</p></div>`;
    return `<div class="panel bloque">${titulo("Trades guardados")}<div class="tabla-scroll"><table class="mini"><thead><tr><th>Das</th><th>Recibes</th><th>Hoy</th><th>Nota</th><th></th></tr></thead><tbody>${L.map((t) => {
      const doy = t.doy.filter((i) => M.porId[i]), rec = t.recibo.filter((i) => M.porId[i]);
      const r = doy.length && rec.length ? M.evaluarTrade(doy, rec, !t.hecho && roster.some((id) => doy.includes(id)) ? roster : null) : null;
      return `<tr><td>${doy.map((i) => esc(M.porId[i].n)).join(", ")}</td><td>${rec.map((i) => esc(M.porId[i].n)).join(", ")}</td>
        <td>${r ? `<span class="tag ${r.clase === "justo" ? "azul" : r.clase === "favor" ? "verde" : "rojo"}">${r.porPuntos ? (r.impacto.porSemana >= 0 ? "+" : "") + f1(r.impacto.porSemana) + " pts/sem" : esc(r.veredicto.split(" (")[0])}</span>` : "–"}<div class="nota">${esc(t.fecha || "")}</div></td>
        <td><input type="text" data-tnota="${t.id}" value="${esc(t.nota || "")}" placeholder="Agregar nota" style="width:100%;min-width:140px"></td>
        <td><div class="fila" style="gap:6px;flex-wrap:nowrap"><button class="sec" data-tcargar="${t.id}">Abrir</button>${t.hecho ? `<span class="tag verde" title="Lo hiciste en la semana ${t.hecho}">Hecho S${t.hecho}</span>` : `<button class="sec" data-thecho="${t.id}" title="Márcalo si lo aceptaron, para seguir si te convino">Ya lo hice</button>`}<button class="sec" data-tborrar="${t.id}">Borrar</button></div></td></tr>`;
    }).join("")}</tbody></table></div></div>`;
  }

  // ================= MOVIMIENTOS =================
  // Avisos del roster para "Esta semana": IR mal usado, lugares de IR sin usar, roster pasado del máximo
  function alertasRoster() {
    const pl = plantilla(), out = [];
    if (!pl.sabe) return out;
    const nom = (id) => esc(M.porId[id].n);
    pl.ilegales.forEach((id) => out.push(["rojo", "🚨", `<b>${nom(id)}</b> ya no está lesionado y sigue en tu IR: ESPN no te deja agregar ni hacer cambios hasta que lo actives${pl.libres ? "" : " (y para eso tienes que soltar a alguien)"}. <a href="#sec-ir">Ver qué hacer</a>`, id]));
    if (pl.sobran) out.push(["rojo", "⚠️", `Tienes <b>${pl.sobran} ${pl.sobran === 1 ? "jugador" : "jugadores"} de más</b> (${pl.activos} de ${pl.max}). <a href="#sec-ir">Ver a quién soltar</a>`]);
    const mover = activos().filter((id) => M.elegibleIR(M.porId[id])).sort((a, b) => M.porId[b].fila.ros - M.porId[a].fila.ros).slice(0, pl.irLibres);
    mover.forEach((id) => out.push(["amar", "🏥", `Mueve a <b>${nom(id)}</b> (${esc(M.elegibleIR(M.porId[id]))}) a tu IR: te libera un lugar en la banca sin soltar a nadie.`, id]));
    return out;
  }
  function calcularWaivers() {
    const base = M.puntosRestoTemporada(roster);
    const pl = plantilla(), act = activos();
    const candidatos = M.tabla.filter((x) => esLibre(x.j.id) && x.ros > 0).sort((a, b) => b.rosPG - a.rosPG).slice(0, 70);
    const agregar = [];
    const minimo = Math.max(3, 0.5 * Math.max(1, ULTIMA - SEM + 1)); // al menos medio punto por semana
    // Lugar para agregar sin soltar: un lugar libre, o mover a IR a alguien que ya puede ir
    const aIR = !pl.libres && pl.irLibres ? act.filter((id) => M.elegibleIR(M.porId[id])).sort((a, b) => M.porId[b].fila.ros - M.porId[a].fila.ros)[0] || null : null;
    const sinSoltar = pl.libres > 0 || !!aIR;
    candidatos.forEach((x) => {
      let mejor = null;
      if (sinSoltar) {
        if (cabePos(roster, x.j.id)) {
          const gana = M.puntosRestoTemporada(roster.concat([x.j.id])) - base;
          if (gana > minimo) mejor = { add: x.j.id, drop: null, ir: pl.libres ? null : aIR, gana };
        }
      } else act.forEach((d) => {
        // Solo se suelta a alguien activo: soltar a uno de IR no abre lugar en el roster
        const r = roster.filter((y) => y !== d);
        if (!cabePos(r, x.j.id)) return;
        const gana = M.puntosRestoTemporada(r.concat([x.j.id])) - base;
        if (gana > minimo && (!mejor || gana > mejor.gana)) mejor = { add: x.j.id, drop: d, gana };
      });
      if (mejor) agregar.push(mejor);
    });
    agregar.sort((a, b) => b.gana - a.gana);
    // Variedad: primero hasta 2 por posición (para que la lista no sean 5 pateadores), luego el resto
    const porPos = {}, primero = [], despues = [];
    agregar.forEach((w) => { const p = M.porId[w.add].pos; porPos[p] = (porPos[p] || 0) + 1; (porPos[p] <= 2 ? primero : despues).push(w); });
    agregar.splice(0, agregar.length, ...primero, ...despues);
    const soltar = act.map((id) => ({ id, aporta: base - M.puntosRestoTemporada(roster.filter((r) => r !== id)) }))
      .sort((a, b) => a.aporta - b.aporta);
    return { agregar: agregar.slice(0, 10), soltar: soltar.slice(0, 5), soltarTodos: soltar, pl };
  }
  // Cómo se hace lugar para un jugador de waivers (texto)
  const quienSale = (w) => w.drop ? `y suelta a ${esc(M.porId[w.drop].n)}` : w.ir ? `y mueve a ${esc(M.porId[w.ir].n)} a IR (no sueltas a nadie)` : "(tienes un lugar libre: no sueltas a nadie)";
  // Qué hacer con la lista de lesionados (IR) y los lugares del roster
  function analisisIR() {
    const pl = plantilla();
    if (!pl.sabe) return null;
    const W = cache.waivers || (cache.waivers = calcularWaivers());
    const act = activos();
    const sem = Math.max(1, ULTIMA - SEM + 1);
    // El que menos le aporta a tu alineación (sin contar a los que se excluyen)
    const soltable = (excl) => W.soltarTodos.find((x) => !excl.includes(x.id)) || null;
    const items = [];
    let libres = pl.libres;
    const sueltos = [], aIR = []; // a quiénes ya se sugirió soltar o mover a IR
    const fuera = () => sueltos.concat(aIR);
    // Activar a los que ya están sanos libera su lugar de IR
    let irLibres = pl.irLibres + pl.ilegales.length;
    const enIRok = irMio.filter((id) => M.elegibleIR(M.porId[id]));
    // 1) Activos que pueden ir a IR: los de más valor primero (a los de poco valor conviene soltarlos).
    //    Cada uno que entra a IR abre un lugar en el roster.
    const eleg = act.filter((id) => M.elegibleIR(M.porId[id])).sort((a, b) => M.porId[b].fila.ros - M.porId[a].fila.ros);
    eleg.forEach((id) => {
      const x = M.porId[id].fila, aporta = W.soltarTodos.find((y) => y.id === id);
      const ap = aporta ? aporta.aporta / sem : 0;
      if (irLibres > 0) { irLibres--; libres++; aIR.push(id); items.push({ tipo: "mover", id, ap }); return; }
      // IR lleno: ¿hay alguien en IR que valga bastante menos? Se suelta a ese y este entra a IR
      const peorIR = enIRok.filter((y) => !sueltos.includes(y)).sort((a, b) => M.porId[a].fila.ros - M.porId[b].fila.ros)[0];
      if (peorIR && M.porId[peorIR].fila.ros + 5 < x.ros) {
        sueltos.push(peorIR); aIR.push(id); libres++;
        items.push({ tipo: "cambiarIR", id, sale: peorIR, ap });
      } else if (ap < 0.3) items.push({ tipo: "soltarLesionado", id, ap });
      else items.push({ tipo: "banca", id, ap });
    });
    // 2) En IR pero ya sano: hay que activarlo (ESPN bloquea movimientos). Va hasta arriba.
    //    Si alguien de tu banca entra a IR, en ESPN se pueden intercambiar los dos en un solo paso.
    const movidos = items.filter((x) => x.tipo === "mover" || x.tipo === "cambiarIR");
    let vacios = pl.libres; // lugares libres de verdad (sin contar los que abren los de arriba)
    const activar = pl.ilegales.map((id) => {
      if (libres > 0) {
        libres--;
        if (vacios > 0) { vacios--; return { tipo: "activar", id, soltar: null }; }
        const par = movidos.find((x) => !x.conActivar);
        if (par) par.conActivar = id;
        return { tipo: "activar", id, soltar: null, por: par ? par.id : null };
      }
      const s = soltable([id].concat(fuera()));
      if (s) sueltos.push(s.id);
      return { tipo: "activar", id, soltar: s };
    });
    items.unshift(...activar);
    // 3) Los que siguen en IR: cuándo regresan y a quién habría que soltar entonces
    enIRok.filter((id) => !sueltos.includes(id)).forEach((id) => {
      const j = M.porId[id], w = M.semanaRegreso(j, ULTIMA);
      items.push({ tipo: "enIR", id, regreso: w, soltar: libres > 0 ? null : soltable([id].concat(fuera())), inutil: !w || j.fila.ros < 3 });
    });
    // 4) Roster pasado del máximo
    if (pl.sobran) W.soltarTodos.filter((x) => !fuera().includes(x.id)).slice(0, pl.sobran).forEach((x) => items.push({ tipo: "sobra", id: x.id, ap: x.aporta / sem }));
    return { pl, items };
  }
  function pintarIR() {
    const el = $("#sec-ir");
    if (!el) return;
    const A = analisisIR();
    if (!A) { el.querySelector(".ir-cuerpo").innerHTML = `<p class="nota">Conecta tu liga de ESPN para saber cuántos lugares tienes en el roster, la banca y la lista de lesionados (IR).</p>`; return; }
    const { pl, items } = A;
    const n = (id) => `<a href="#" data-j="${id}"><b>${esc(M.porId[id].n)}</b></a>`;
    const sl = (x) => (x ? `${n(x.id)} <span class="nota">(te aporta ${f1(x.aporta / Math.max(1, ULTIMA - SEM + 1))} pts/sem)</span>` : "alguien de tu banca");
    const est = (id) => esc(M.elegibleIR(M.porId[id]) || "");
    const txt = {
      activar: (x) => ["rojo", "🚨", `${n(x.id)} ya no está lesionado y sigue en IR. ESPN no te deja agregar ni hacer cambios hasta que lo actives. ${x.soltar ? `Tu roster está lleno: para activarlo suelta a ${sl(x.soltar)}.` : x.por ? `Intercámbialo por ${n(x.por)}: ${n(x.por)} entra a IR y ${n(x.id)} pasa a tu banca, sin soltar a nadie.` : "Tienes lugar: solo actívalo."}`],
      mover: (x) => ["verde", "🏥", x.conActivar ? `Mueve a ${n(x.id)} (${est(x.id)}) a IR en lugar de ${n(x.conActivar)} (ver arriba).` : `Mueve a ${n(x.id)} (${est(x.id)}) a IR. Te libera un lugar en la banca sin soltar a nadie; úsalo para agregar a alguien de <a href="#" data-ir="objetivos" data-vm="waivers">waivers</a>.`],
      cambiarIR: (x) => ["amar", "🔄", `${n(x.id)} (${est(x.id)}) puede ir a IR, pero tu IR está lleno con ${n(x.sale)}, que vale menos lo que resta. Suelta a ${n(x.sale)} y mete a ${n(x.id)} a IR${x.conActivar ? ` (así también tienes lugar para activar a ${n(x.conActivar)})` : ""}.`],
      soltarLesionado: (x) => ["amar", "✂️", `${n(x.id)} (${est(x.id)}) ocupa un lugar en tu banca, tu IR está lleno y casi no te aporta (${f1(x.ap)} pts/sem). Puedes soltarlo para agregar a alguien.`],
      banca: (x) => ["gris", "🩹", `${n(x.id)} (${est(x.id)}) puede ir a IR, pero tu IR está lleno. Consérvalo en la banca: te aporta ${f1(x.ap)} pts/sem cuando regrese.`],
      enIR: (x) => x.inutil ? ["amar", "🗑️", `${n(x.id)} está en tu IR${x.regreso ? ` (regreso estimado: semana ${x.regreso})` : " y no se espera que regrese antes de tus playoffs"}. Le queda poco valor: si alguien más necesita el lugar de IR, suéltalo.`]
        : ["gris", "📅", `${n(x.id)} está en tu IR. Regreso estimado: <b>semana ${x.regreso}</b>. ${x.soltar ? `Cuando regrese, para activarlo tendrás que soltar a alguien; hoy sería ${sl(x.soltar)}.` : "Tienes lugar para activarlo cuando regrese."}`],
      sobra: (x) => ["rojo", "✂️", `Tienes jugadores de más: suelta a ${n(x.id)} (te aporta ${f1(x.ap)} pts/sem).`],
    };
    const lista = items.map((x) => { const [c, ico, h] = txt[x.tipo](x); return `<li class="al-${c}"><span class="al-ico" aria-hidden="true">${ico}</span><span>${h}</span></li>`; }).join("");
    const caja = (t, v, sub, mal) => `<div class="ir-caja ${mal ? "mal" : ""}"><div class="nota">${t}</div><b>${v}</b>${sub ? `<div class="nota">${sub}</div>` : ""}</div>`;
    el.querySelector(".ir-cuerpo").innerHTML = `<div class="ir-cajas">
        ${caja("Roster", `${pl.activos} / ${pl.max}`, pl.libres ? `${pl.libres} ${pl.libres === 1 ? "lugar libre" : "lugares libres"}` : pl.sobran ? `${pl.sobran} de más` : "lleno", pl.sobran)}
        ${caja("Banca", `${pl.banca}`, "lugares")}
        ${caja("IR", `${pl.irUsados} / ${pl.irSlots}`, pl.irSlots ? (pl.irLibres ? `${pl.irLibres} libre${pl.irLibres > 1 ? "s" : ""}` : "lleno") : "tu liga no tiene IR", pl.irUsados > pl.irSlots || pl.ilegales.length)}
      </div>
      ${!pl.irConocido ? `<p class="nota">Da clic en <b>⟳ Actualizar</b> para saber quién está en tu IR de ESPN.</p>` : ""}
      ${lista ? `<ul class="lista-al">${lista}</ul>` : `<p class="nota">Todo en orden: nadie de tu roster puede ir a IR y nadie en tu IR está por regresar.</p>`}`;
    conectarClics(el);
  }
  function calcularSugerencias() {
    const base = M.puntosRestoTemporada(roster);
    const mios = roster.filter((id) => M.porId[id].fila.valor > 0 && !["K", "DST"].includes(M.porId[id].pos));
    const combos = [];
    mios.forEach((a, i) => { combos.push([a]); mios.slice(i + 1).forEach((b) => combos.push([a, b])); });
    const objetivos = M.tabla.filter((x) => !enRoster(x.j.id) && x.valor >= 8 && x.j.pos !== "K" && x.j.pos !== "DST" && (!D.liga || duenoDe[x.j.id])).slice(0, 70); // D/ST y K se consiguen en waivers
    const out = [];
    objetivos.forEach((t) => {
      let mejor = null;
      combos.forEach((c) => {
        const vD = M.valorLado(c), vR = t.valor;
        if (vD < vR * 0.98 || vD > vR * 1.25) return; // trade que el otro equipo podría aceptar
        const despues = roster.filter((id) => !c.includes(id)).concat([t.j.id]);
        const gana = M.puntosRestoTemporada(despues) - base;
        if (gana > 4 && (!mejor || gana > mejor.gana)) mejor = { objetivo: t.j.id, doy: c, gana, vD, vR };
      });
      if (mejor) out.push(mejor);
    });
    out.sort((a, b) => b.gana - a.gana);
    return out.slice(0, 10);
  }
  // Oferta sugerida de FAAB: según cuántos puntos por semana suma y lo que le queda de presupuesto
  function ofertaFaab(ganaSem, pos) {
    const fa = M.cfg.faab;
    if (!fa || !ligaMia) return null;
    const queda = Math.max(0, fa.presupuesto - (ligaMia.faabGastado || 0));
    if (!queda) return { queda, min: 0, max: 0 };
    // Pateadores y defensas se rotan cada semana: nunca vale la pena gastar mucho en ellos
    if (pos === "K" || pos === "DST") {
      const min = Math.min(queda, fa.minimo || 0), max = Math.min(queda, Math.max(min, Math.round(fa.presupuesto * 0.02), 1));
      return { queda, min, max };
    }
    const semanasRest = Math.max(1, M.cfg.temporadaRegular - SEM + 1);
    const p = M.clamp(0.035 * Math.pow(Math.max(0, ganaSem), 1.35) * (10 / (semanasRest + 6)) * 1.6, 0.01, 0.6);
    const min = Math.max(fa.minimo || 0, Math.round(queda * p * 0.75)), max = Math.max(min, Math.round(queda * p * 1.25));
    return { queda, min, max };
  }
  // Qué posiciones le faltan y le sobran a cada equipo de la liga, para encontrar trades
  function necesidadesLiga() {
    if (!D.liga || !D.liga.equipos) return [];
    const POSS = ["QB", "RB", "WR", "TE"];
    const fila = (id) => M.porId[id] && M.porId[id].fila;
    const prom = {};
    POSS.forEach((p) => {
      const n = M.cfg.slots[p] || 1;
      prom[p] = M.mean(M.tabla.filter((f) => f.j.pos === p).sort((a, b) => b.rosPG - a.rosPG).slice(0, M.cfg.equipos * n).map((f) => f.rosPG));
    });
    const analizar = (ids) => {
      const r = {};
      POSS.forEach((p) => {
        const n = M.cfg.slots[p] || 1;
        const js = ids.map(fila).filter((f) => f && f.j.pos === p).sort((a, b) => b.rosPG - a.rosPG);
        const tit = js.slice(0, n), banca = js.slice(n);
        const ratio = prom[p] ? M.mean(tit.map((f) => f.rosPG).concat(Array(Math.max(0, n - tit.length)).fill(0))) / prom[p] : 1;
        const sobra = banca.filter((f) => f.rosPG >= prom[p] * 0.8 && f.valor >= 5);
        r[p] = { ratio, tit, banca, sobra };
      });
      return r;
    };
    const yo = analizar(roster);
    const misSobrantes = (p) => {
      const x = yo[p];
      return x.banca.filter((f) => f.valor >= 3).concat(x.ratio >= 1.15 && x.banca.length ? x.tit.slice(-1) : []);
    };
    return D.liga.equipos.filter((e) => !e.mio).map((e) => {
      const a = analizar(e.jugadores);
      const necesita = POSS.filter((p) => a[p].ratio < 0.93).sort((x, y) => a[x].ratio - a[y].ratio);
      const sobra = POSS.filter((p) => a[p].sobra.length || a[p].ratio >= 1.12);
      let idea = null;
      const misDebiles = POSS.filter((p) => yo[p].ratio < 1).sort((x, y) => yo[x].ratio - yo[y].ratio);
      for (const pn of necesita) {
        const doy = misSobrantes(pn).sort((x, y) => y.valor - x.valor)[0];
        if (!doy) continue;
        for (const pm of misDebiles.concat(POSS.filter((p) => !misDebiles.includes(p)))) {
          if (pm === pn) continue;
          const cand = (a[pm].sobra.length ? a[pm].sobra : a[pm].ratio >= 1.12 ? a[pm].tit.slice(-1) : [])
            .filter((f) => f.valor <= doy.valor * 1.25 && f.valor >= doy.valor * 0.6)
            .sort((x, y) => y.rosPG - x.rosPG)[0];
          if (cand && (yo[pm].tit.length < (M.cfg.slots[pm] || 1) || cand.rosPG > Math.min(...yo[pm].tit.map((f) => f.rosPG)))) { idea = { doy: doy.j.id, recibo: cand.j.id }; break; }
        }
        if (idea) break;
      }
      return { e, a, necesita, sobra, idea };
    }).sort((x, y) => (y.idea ? 1 : 0) - (x.idea ? 1 : 0) || y.necesita.length - x.necesita.length);
  }

  // ================= GEMAS =================
  // Jugadores baratos (poco valor hoy) con potencial para esta semana o lo que resta: bajas de
  // titulares de su equipo, uso en aumento, rival fácil o ser el suplente directo de un RB titular.
  function calcularGemas() {
    const OFF = ["QB", "RB", "WR", "TE"];
    const ws = M.semanaProy;
    const dv = M.dvp().equipos;
    const pct0 = (v) => Math.round(v * 100) + "%";
    // Umbrales por posición a partir del ranking (titular / banca útil en una liga normal)
    const corte = (campo, p, n) => { const v = M.tabla.filter((x) => x.j.pos === p).map(campo).sort((a, b) => b - a); return v[Math.min(v.length - 1, n)] || 0; };
    const N = { QB: 18, RB: 36, WR: 48, TE: 16 };
    const uSem = {}, uRos = {};
    OFF.forEach((p) => { uSem[p] = corte((x) => x.sem.pts || 0, p, N[p]); uRos[p] = corte((x) => x.rosPG, p, N[p]); });
    const vivo = (x) => !["CUT", "RET"].includes(x.j.estado) && x.juegosRest > 0;
    // Suplentes directos de los RB titulares (el "seguro" o handcuff)
    const suplente = {};
    M.TEAMS.forEach((t) => {
      const rbs = M.tabla.filter((x) => x.j.t === t && x.j.pos === "RB" && x.j.base && vivo(x)).sort((a, b) => b.j.base.car - a.j.base.car);
      const tit = rbs.find((x) => M.disponibilidad(x.j, ws + 3).f > 0.5 && x.valor >= 15);
      if (!tit) return;
      const sup = rbs.filter((x) => x !== tit && M.disponibilidad(x.j, ws).f > 0.5 && x.j.base.car >= 2.5)[0];
      if (!sup || sup.j.base.car > tit.j.base.car * 0.8) return; // comparten el trabajo: no es un seguro
      const b = Object.assign({}, sup.j.base), q = tit.j.base;
      [["car", 0.7], ["ryd", 0.62], ["rtd", 0.6], ["tgt", 0.45], ["rec", 0.45], ["recyd", 0.4], ["rectd", 0.4]].forEach(([k, f]) => (b[k] = (b[k] || 0) + f * (q[k] || 0)));
      const techo = M.puntos(b, "RB", false);
      const d = M.disponibilidad(tit.j, ws);
      suplente[sup.j.id] = { tit, techo, duda: d.f < 0.9 && d.f > 0 ? d.nota : "", fuera: d.f === 0 };
    });
    const res = [];
    M.tabla.forEach((x) => {
      const j = x.j;
      if (!OFF.includes(j.pos) || !j.base || !vivo(x) || enRoster(j.id) || x.valor > 20) return;
      const libre = esLibre(j.id);
      const dueno = duenoDe[j.id] && !duenoDe[j.id].mio ? duenoDe[j.id] : null;
      if (!libre && !dueno && D.liga) return;
      const sem = x.sem, juegaSem = !sem.bye && sem.disp && sem.disp.f >= 0.5;
      const rSem = [], rRos = [];
      let pSem = 0, pRos = 0;
      // 1) Bajas de compañeros (esta semana y cuántas semanas más)
      // Solo cuenta si la baja le da un aumento claro (10% o más) o lo vuelve titular
      const bajaTxt = (n) => (n || "").split(" · ").find((s) => /Sería titular/.test(s) || (/baja/.test(s) && +((s.match(/^\+(\d+)%/) || [])[1] || 0) >= 10)) || "";
      const bs = juegaSem ? bajaTxt(sem.companeros) : "";
      if (bs) { rSem.push(bs); pSem += 2; }
      const semBaja = x.futuros.filter((f) => bajaTxt(f.companeros)).length;
      if (semBaja >= 3) { const t = bajaTxt(x.futuros.find((f) => bajaTxt(f.companeros)).companeros); rRos.push(`${t} (${semBaja} semanas)`); pRos += 2; }
      // 2) Uso en aumento: snaps y oportunidades (targets + acarreos) de sus últimos 2 partidos
      const U = j.uso;
      if (U && U.filas.length >= 3 && U.tendencia >= 0.1 && U.snapUlt >= 0.4) {
        const t = `${pct0(U.snapUlt)} de los snaps en sus últimos 2 partidos (antes ${pct0(U.snapUlt - U.tendencia)})`;
        rSem.push(t); rRos.push(t); pSem += 1.5; pRos += 1.5;
      }
      if (j.filas.length >= 4) {
        const op = j.filas.map((r) => { const s = M.filaObj(r); return s.tgt + s.car; });
        const ult = M.mean(op.slice(-2)), ant = M.mean(op.slice(0, -2));
        if (ult >= ant * 1.35 && ult - ant >= 3 && ult >= 6) {
          const t = `${Math.round(ult)} toques por partido en sus últimos 2 (antes ${Math.round(ant)})`;
          rSem.push(t); rRos.push(t); pSem += 1; pRos += 1;
        }
      }
      // 3) Rival y calendario
      if (juegaSem && sem.g) {
        const op = sem.g.home === j.t ? sem.g.away : sem.g.home;
        const d = dv[op] && dv[op][j.pos];
        if (d && d.rank <= 6) { rSem.push(`rival fácil: ${op} es el ${d.rank}º que más puntos permite a los ${j.pos}`); pSem += 1; }
      }
      if (x.calendario >= 1.06 && x.juegosRest >= 3) { rRos.push(`calendario ${Math.round((x.calendario - 1) * 100)}% más fácil que el promedio lo que resta`); pRos += 1; }
      // 4) Seguro de un RB titular
      const S = suplente[j.id];
      if (S) {
        const t = `suplente de ${S.tit.j.n}${S.duda ? ` (${S.duda.replace(" (ESPN)", "").toLowerCase()})` : ""}: si no juega, proyectaría ~${f1(S.techo)} pts`;
        if (S.duda && juegaSem) { rSem.push(t); pSem += 2; }
        rRos.push(t); pRos += S.techo >= uRos.RB * 1.4 ? 2 : 1;
      }
      // 5) Tendencia en Sleeper
      const alta = sleeper && j.sl && sleeper.alta[j.sl];
      const nivelSem = juegaSem ? sem.pts / (uSem[j.pos] || 1) : 0;
      const nivelRos = x.rosPG / (uRos[j.pos] || 1);
      const okSem = rSem.length && juegaSem && nivelSem >= 0.9 && pSem >= 1.5;
      const okRos = rRos.length && x.juegosRest >= 3 && (nivelRos >= 0.85 || (S && S.techo >= uRos.RB * 1.3)) && pRos >= 1.5;
      if (!okSem && !okRos) return;
      if (j.pos === "QB" && !rSem.concat(rRos).some((r) => /titular/.test(r))) return; // QB: solo si va a ser titular
      res.push({
        x, libre, dueno, alta,
        sem: okSem ? { pts: sem.pts, razones: rSem, score: nivelSem * (1 + 0.15 * pSem) } : null,
        ros: okRos ? { razones: rRos, score: Math.max(nivelRos, S ? S.techo / uRos.RB * 0.75 : 0) * (1 + 0.15 * pRos) } : null,
      });
    });
    const top = (k) => res.filter((g) => g[k]).sort((a, b) => b[k].score - a[k].score).slice(0, 6);
    return { semana: top("sem"), ros: top("ros") };
  }

  let vistaGemas = "semana";
  let posCalendario = "OF";
  let vistaMercado = leer("nflf_vm") || "waivers";
  const masMercado = {};
  render.objetivos = () => pintarMercado($("#tab-objetivos"));
  // soloTrades: pinta solo los trades recomendados (pestaña Trades › Recomendados)
  function pintarMercado(el, soloTrades) {
    const semanas = Math.max(1, ULTIMA - SEM + 1);
    const sinRoster = !roster.length;
    const conJuegos = M.tabla.filter((x) => x.j.gp >= 3 && x.j.pos !== "K" && x.j.pos !== "DST" && (x.sem.bye || (x.sem.disp && x.sem.disp.f > 0.5)));
    const compra = conJuegos.filter((x) => !enRoster(x.j.id) && x.valor >= 10 && x.rosPG - x.ppg >= Math.max(1.5, 0.1 * x.rosPG))
      .sort((a, b) => (b.rosPG - b.ppg) * Math.sqrt(b.valor) - (a.rosPG - a.ppg) * Math.sqrt(a.valor)).slice(0, 12);
    const ventaMia = conJuegos.filter((x) => enRoster(x.j.id) && x.valor >= 8 && x.ppg - x.rosPG >= Math.max(1.5, 0.1 * x.ppg))
      .sort((a, b) => (b.ppg - b.rosPG) * Math.sqrt(b.valor) - (a.ppg - a.rosPG) * Math.sqrt(a.valor));
    const calendario = M.tabla.filter((x) => x.valor >= 10 && x.j.pos !== "K" && (posCalendario === "TODOS" || (posCalendario === "OF" ? ["QB", "RB", "WR", "TE"].includes(x.j.pos) : x.j.pos === posCalendario)) && !enRoster(x.j.id) && x.juegosRest >= 4)
      .sort((a, b) => b.calendario - a.calendario).slice(0, 10);
    const filaLista = (x, razon) => `<li class="oferta clic" data-j="${x.j.id}"><div class="of-top"><div class="of-lado">${jugHTML(x.j, duenoDe[x.j.id] && !enRoster(x.j.id) ? esc(duenoDe[x.j.id].nombre) : "")}</div>
      <div class="of-gana neutro"><b>${f1(x.rosPG)}</b><span>proy/PJ</span></div></div>
      <div class="nota">Ha hecho <b>${f1(x.ppg)}</b> pts/PJ · Valor <b>${x.valor}</b>${razon ? ` · ${razon}` : ""}</div></li>`;
    const tablaLista = (filas, fn, vacio, clave) => filas.length ? `<ul class="ofertas">${(clave ? verMas(clave, filas) : filas).map(fn).join("")}</ul>${clave ? botonMas(clave, filas.length) : ""}` : `<div class="vacio">${vacio || "Nadie cumple el criterio ahora."}</div>`;
    const necesitaRoster = `<div class="vacio">Primero agrega tu roster en <a href="#" data-ir="equipo">Mi equipo</a> o <a href="#" data-ir="ajustes">conecta tu liga</a>.</div>`;

    // Listas cortas: 5 filas y un botón para ver el resto
    const verMas = (k, arr) => (masMercado[k] ? arr : arr.slice(0, 5));
    const botonMas = (k, n) => (n > 5 ? `<button class="sec ver-mas" type="button" data-mas="${k}">${masMercado[k] ? "Ver menos" : `Ver ${n - 5} más`}</button>` : "");
    // Si para agregar a cualquiera basta lo mismo (mover a alguien a IR, o hay lugar), se dice una sola vez
    const W0 = cache.waivers;
    let avisoComun = "";
    if (W0 && W0.agregar.length && W0.agregar.every((w) => !w.drop)) {
      const irs = [...new Set(W0.agregar.map((w) => w.ir || ""))];
      if (irs.length === 1) avisoComun = irs[0]
        ? `<p class="aviso-comun">Para agregar a cualquiera de estos, mueve a <span class="clic enlace" data-j="${irs[0]}">${esc(M.porId[irs[0]].n)}</span> a IR: no tienes que soltar a nadie.</p>`
        : `<p class="aviso-comun">Tienes lugar en tu roster: no tienes que soltar a nadie.</p>`;
    }
    let sug = `<div class="vacio">Calculando…</div>`;
    if (sinRoster) sug = necesitaRoster;
    else if (cache.sugerencias) {
      const S = cache.sugerencias;
      sug = S.length ? `<ul class="ofertas dos-col">${verMas("trades", S).map((s, i) => {
        const t = M.porId[s.objetivo];
        return `<li class="oferta">
          <div class="of-top"><div class="of-lado"><div class="of-et">Pides</div><div class="clic" data-j="${t.id}">${jugHTML(t, duenoDe[t.id] ? esc(duenoDe[t.id].nombre) : "")}</div></div>
            <div class="of-gana"><b>+${f1(s.gana / semanas)}</b><span>pts/sem</span></div></div>
          <div class="of-et">Ofreces</div>
          <div class="of-da">${s.doy.map((id) => `<div class="clic" data-j="${id}">${jugHTML(M.porId[id])}</div>`).join("")}</div>
          <div class="of-pie"><span class="nota">Valor: das ${f0(s.vD)} · recibes ${f0(s.vR)}</span><button class="sec" data-prueba="${i}">Analizar</button></div></li>`;
      }).join("")}</ul>${botonMas("trades", S.length)}` : `<div class="vacio">No encontré trades de valor parecido que mejoren tu alineación de forma clara.</div>`;
    }
    const W = cache.waivers;
    const necesidades = necesidadesLiga();
    const posTag = (p, a, bien) => `<span class="pos ${p}" title="${bien ? "Le sobra" : "Le falta"}: titulares al ${Math.round(a[p].ratio * 100)}% del promedio">${p}</span>`;
    const necesHTML = D.liga ? `<div class="panel bloque">${titulo(ico("buscar") + "Qué necesita cada equipo", "Compara los titulares de cada equipo contra el promedio de la liga. Necesita = posiciones donde está débil (ahí le interesa recibir). Le sobra = suplentes que serían titulares en otro equipo (ahí te puede dar). La idea de trade usa lo que a ti te sobra.")}
        ${(() => {
          const pos = (x) => `Necesita ${x.necesita.length ? x.necesita.map((p) => posTag(p, x.a, false)).join(" ") : "nada claro"}${x.sobra.length ? ` · le sobra ${x.sobra.map((p) => posTag(p, x.a, true)).join(" ")}` : ""}`;
          const con = necesidades.map((x, i) => ({ x, i })).filter((o) => o.x.idea), sin = necesidades.filter((x) => !x.idea);
          return (con.length ? `<ul class="ofertas dos-col">${con.map(({ x, i }) => `<li class="oferta">
            <div><b>${esc(x.e.nombre)}</b> <span class="nota">${esc(x.e.record || "")}${x.e.dueno ? " · " + esc(x.e.dueno) : ""}</span></div>
            <div class="nota nec-pos">${pos(x)}</div>
            <div class="of-et">Le das</div><div class="clic" data-j="${x.idea.doy}">${jugHTML(M.porId[x.idea.doy])}</div>
            <div class="of-et">Pides</div><div class="clic" data-j="${x.idea.recibo}">${jugHTML(M.porId[x.idea.recibo])}</div>
            <div class="of-pie"><span></span><button class="sec" data-nidea="${i}">Analizar</button></div></li>`).join("")}</ul>` : `<div class="vacio">Ningún equipo tiene un cambio claro con tu roster ahora.</div>`) +
            (sin.length ? `<details class="detalles"><summary>Lo que necesitan los otros ${sin.length} equipos (sin un cambio claro con tu roster)</summary><ul class="nec-lista">${sin.map((x) => `<li><b>${esc(x.e.nombre)}</b> <span class="nota">${esc(x.e.record || "")}</span><div class="nota nec-pos">${pos(x)}</div></li>`).join("")}</ul></details>` : "");
        })()}</div>` : `<div class="panel bloque">${titulo(ico("buscar") + "Qué necesita cada equipo")}<p class="nota"><a href="#" data-ir="ajustes">Conecta tu liga de ESPN</a> para ver qué posiciones le faltan a cada equipo y a quién proponerle un trade.</p></div>`;
    const fa = M.cfg.faab;
    const queda = fa && ligaMia ? Math.max(0, fa.presupuesto - (ligaMia.faabGastado || 0)) : null;
    const tSl = (j) => (sleeper && j.sl && sleeper.alta[j.sl] ? `<span class="tag verde" title="Agregado ${sleeper.alta[j.sl].toLocaleString("es-MX")} veces en Sleeper en las últimas 24 h">🔥 ${sleeper.alta[j.sl] >= 1000 ? Math.round(sleeper.alta[j.sl] / 1000) + " mil" : sleeper.alta[j.sl]}</span>` : "");
    const gemasHTML = () => {
      const G = cache.gemas || (cache.gemas = calcularGemas());
      const lista = G[vistaGemas === "ros" ? "ros" : "semana"];
      const filas = lista.map((g) => {
        const j = g.x.j, r = vistaGemas === "ros" ? g.ros : g.sem;
        const quien = g.libre ? `<span class="tag verde">Waiver</span>` : `<span class="tag azul">Trade</span>`;
        const extra = g.dueno ? esc(g.dueno.nombre) : j.espn ? j.espn.own + "% ligas" : "";
        const num = vistaGemas === "ros" ? `${f1(g.x.rosPG)}<div class="nota">pts/PJ resto</div>` : `${f1(g.x.sem.pts)}<div class="nota">pts S${SEM}</div>`;
        return `<li class="gema"><div class="gema-top"><div class="clic" data-j="${j.id}" style="cursor:pointer;min-width:0;flex:1">${jugHTML(j, extra)}</div>
          <div class="gema-num n fuerte">${num}</div></div>
          <div class="gema-tags">${quien} <span class="tag gris">Valor ${g.x.valor}</span> ${tSl(j)}${g.dueno ? ` <button class="sec chico-b" data-gtrade="${j.id}">Armar trade</button>` : ""}</div>
          <ul class="gema-razones">${r.razones.slice(0, 3).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></li>`;
      }).join("");
      return `<div class="panel">${titulo(ico("gema") + "Gemas baratas", "Jugadores de valor bajo (20 o menos) que nadie tiene en tu liga o que puedes pedir barato en un trade, con potencial por la baja de un titular de su equipo, más snaps o toques en sus últimos partidos, un rival fácil o por ser el suplente directo de un RB titular (si él se lesiona, se queda con el puesto). Waiver = libre; Trade = tiene dueño.")}
        <div class="seg">${[["semana", `Semana ${SEM}`], ["ros", "Resto de la temporada"]].map(([k, t]) => `<button class="${vistaGemas === k ? "on" : ""}" data-vg="${k}">${t}</button>`).join("")}</div>
        ${filas ? `<ul class="gemas">${filas}</ul>` : `<div class="vacio">No encontré gemas claras ${vistaGemas === "ros" ? "para lo que resta" : "para esta semana"}.</div>`}</div>`;
    };
    // Mercado dividido en pestañas para no tener 9 secciones una debajo de otra
    const PEST_M = [["waivers", "Waivers"], ["gemas", "Gemas"], ["compraventa", "Compra/venta"], ["calendario", "Calendario"]];
    if (!PEST_M.some(([k]) => k === vistaMercado)) vistaMercado = "waivers";
    const secciones = {
      trades: () => `<div class="panel bloque">${titulo("Trades recomendados para tu equipo", `Ofertas de valor parecido (que el otro equipo podría aceptar) que más puntos por semana le suman a tu alineación.${D.liga ? "" : " Como tu liga no está conectada, puede sugerir jugadores que nadie tiene."}`)}${sug}</div>
      ${necesHTML}`,
      waivers: () => `<div class="grid2 anchas bloque">
        <div class="panel">${titulo(ico("mas") + "Agregar de waivers", `${D.liga ? "Jugadores que nadie tiene en tu liga" : "Jugadores en pocas ligas de ESPN (conecta tu liga para ver solo los libres de verdad)"}, ordenados por cuántos puntos le suman a tu alineación lo que resta de la temporada, y a quién soltarías.${fa ? " La oferta FAAB sugerida depende de cuánto te suma y de lo que te queda de presupuesto." : ""} 🔥 = de los más agregados hoy en Sleeper.`)}
          ${fa && queda !== null ? `<p class="nota">Te quedan <b>$${queda}</b> de $${fa.presupuesto} de FAAB.</p>` : ""}
          ${W && W.pl.sabe ? `<p class="nota">Roster: <b>${W.pl.activos} de ${W.pl.max}</b>${W.pl.libres ? ` · ${W.pl.libres} ${W.pl.libres === 1 ? "lugar libre" : "lugares libres"}` : " · lleno: para agregar hay que soltar"} · IR: ${W.pl.irUsados} de ${W.pl.irSlots}.${W.pl.ilegales.length ? ` <span class="malo">Activa primero a ${W.pl.ilegales.map((id) => esc(M.porId[id].n)).join(" y ")} de tu IR: ESPN no te deja agregar hasta entonces.</span>` : ""} <a href="#" data-ir="equipo">Ver Roster e IR</a></p>` : ""}
          ${sinRoster ? necesitaRoster : W ? (W.agregar.length ? `${avisoComun}<ul class="ofertas">${verMas("waivers", W.agregar).map((w) => { const of = ofertaFaab(w.gana / semanas, M.porId[w.add].pos); const j = M.porId[w.add]; return `<li class="oferta">
            <div class="of-top"><div class="of-lado clic" data-j="${w.add}">${jugHTML(j, j.espn ? j.espn.own + "% ligas" : "")} ${tSl(j)}</div>
              <div class="of-gana"><b>+${f1(w.gana / semanas)}</b><span>pts/sem</span></div></div>
            <div class="nota">Proyección semana ${SEM}: <b>${f1(j.fila.sem.pts)}</b> · resto: <b>${f0(j.fila.ros)}</b>${fa ? ` · FAAB sugerido: <b>${of ? (of.max ? `$${of.min}–${of.max}` : "$0") : "–"}</b>` : ""}</div>
            ${w.drop ? `<div class="of-suelta">Suelta a <span class="clic enlace" data-j="${w.drop}">${esc(M.porId[w.drop].n)}</span> <span class="nota">${nombrePos(M.porId[w.drop].pos)} · ${esc(M.porId[w.drop].t)}</span></div>` : avisoComun ? "" : w.ir ? `<div class="of-suelta">Mueve a <span class="clic enlace" data-j="${w.ir}">${esc(M.porId[w.ir].n)}</span> a IR (no sueltas a nadie)</div>` : `<div class="of-suelta nota">Tienes lugar: no sueltas a nadie</div>`}</li>`; }).join("")}</ul>${botonMas("waivers", W.agregar.length)}` :
            `<div class="vacio">Ningún agente libre mejora tu alineación ahora mismo.</div>`) : `<div class="vacio">Calculando…</div>`}</div>
        <div class="panel">${titulo(ico("menos") + "Candidatos para soltar", "Los jugadores de tu roster que menos puntos le aportan a tu alineación lo que resta de la temporada (casi nunca serían titulares). No incluye a los de tu IR: soltarlos no te abre lugar en el roster.")}
          ${sinRoster ? necesitaRoster : W ? (W.soltar.length ? `<div class="tabla-scroll"><table class="mini"><thead><tr><th>Jugador</th><th class="n">Aporta</th><th class="n">Valor</th></tr></thead><tbody>${verMas("soltar", W.soltar).map((w) => `<tr class="clic" data-j="${w.id}">
            <td>${jugHTML(M.porId[w.id])}</td><td class="n">${f1(w.aporta / semanas)}<div class="nota">pts/sem</div></td><td class="n">${M.porId[w.id].fila.valor}</td></tr>`).join("")}</tbody></table></div>${botonMas("soltar", W.soltar.length)}` : `<div class="vacio">Nadie.</div>`) : `<div class="vacio">Calculando…</div>`}</div>
      </div>`,
      gemas: () => gemasHTML(),
      compraventa: () => `<div class="grid2 anchas bloque">
        <div class="panel">${titulo(ico("sube") + "Comprar barato", "Jugadores cuya proyección para lo que resta es claramente mayor que lo que han hecho. Buen momento para pedirlos en un trade.")}${tablaLista(compra, (x) => filaLista(x, esc(razonesCompra(x).slice(0, 3).join("; ") || "su proyección supera lo que ha hecho")), null, "compra")}</div>
        <div class="panel">${titulo(ico("baja") + "Vender caro", "Jugadores de tu roster que han rendido más de lo que el modelo espera para lo que resta. Buen momento para ofrecerlos.")}${sinRoster ? necesitaRoster : tablaLista(ventaMia, (x) => filaLista(x, esc(razonesVenta(x).slice(0, 3).join("; ") || "su producción probablemente baje")), "Ninguno de tus jugadores está rindiendo muy por encima de lo esperado.", "venta")}</div>
        <div class="panel">${titulo(ico("estrella") + "Mis seguimientos", "Abre a cualquier jugador y toca ☆ Seguir para tenerlo aquí, con tus notas, en la computadora y en el teléfono.")}
          ${SY.estado.seguimiento.length ? `<ul class="ofertas">${SY.estado.seguimiento.filter((z) => M.porId[z.id]).map((z) => { const x = M.porId[z.id].fila; return `<li class="oferta">
            <div class="of-top"><div class="of-lado clic" data-j="${z.id}">${jugHTML(x.j, duenoDe[z.id] ? esc(duenoDe[z.id].nombre) : enRoster(z.id) ? "tuyo" : "")}</div>
              <div class="of-gana neutro"><b>${x.sem.bye ? "BYE" : f1(x.sem.pts)}</b><span>pts S${SEM}</span></div><button class="x" data-squitar="${z.id}" title="Dejar de seguir">×</button></div>
            <div class="nota">Valor <b>${x.valor}</b> ${tendenciaHTML(x)}</div>
            <input type="text" data-snota="${z.id}" value="${esc(z.nota || "")}" placeholder="Agregar nota" style="width:100%;margin-top:6px"></li>`; }).join("")}</ul>` :
            `<p class="nota">Todavía no sigues a nadie.</p>`}
          <div class="fila" style="margin-top:8px"><input type="text" id="seguirNuevo" list="listaJugadores" placeholder="Seguir a un jugador…" style="flex:1;min-width:180px"><button class="btn" id="btnSeguir">Seguir</button></div></div>
      </div>`,
      calendario: () => `<div class="panel">${titulo(ico("calendario") + "Calendario más fácil lo que resta", "Jugadores con valor de 10 o más cuyos rivales de aquí al final permiten más puntos que el promedio.", `<select id="posCal">${[["OF", "QB/RB/WR/TE"], ["QB", "QB"], ["RB", "RB"], ["WR", "WR"], ["TE", "TE"], ["DST", "D/ST"], ["TODOS", "Todas"]].map(([v, t]) => `<option value="${v}" ${v === posCalendario ? "selected" : ""}>${t}</option>`).join("")}</select>`)}
          ${tablaLista(calendario, (x) => filaLista(x, `rivales ${Math.round((x.calendario - 1) * 100)}% más fáciles que el promedio`), null, "cal")}</div>`,
    };
    el.innerHTML = soloTrades ? secciones.trades() : `<h2>Mercado ${ayuda("Proy/PJ = puntos por partido que el modelo espera el resto de la temporada. Cuando es mucho mayor que lo que ha hecho (Pts/PJ), es buen momento para pedirlo; cuando es menor, es buen momento para venderlo.")}</h2>
      <div class="seg">${PEST_M.map(([k, t]) => `<button class="${vistaMercado === k ? "on" : ""}" data-vm="${k}">${t}</button>`).join("")}</div>
      ${secciones[vistaMercado]()}`;
    el.querySelectorAll("[data-vm]").forEach((x) => (x.onclick = () => { vistaMercado = x.dataset.vm; guardar("nflf_vm", vistaMercado); repintar(); }));
    el.querySelectorAll("[data-mas]").forEach((x) => (x.onclick = () => { masMercado[x.dataset.mas] = !masMercado[x.dataset.mas]; repintar(); }));
    el.querySelectorAll("[data-nidea]").forEach((b) => (b.onclick = () => {
      const x = necesidades[+b.dataset.nidea];
      trade.doy = [x.idea.doy]; trade.recibo = [x.idea.recibo]; vistaTrades = "analizar"; abrir("trades");
    }));
    el.querySelectorAll("[data-prueba]").forEach((b) => (b.onclick = () => {
      const s = cache.sugerencias[+b.dataset.prueba];
      trade.doy = s.doy.slice(); trade.recibo = [s.objetivo]; vistaTrades = "analizar"; abrir("trades");
    }));
    el.querySelectorAll("[data-vg]").forEach((b) => (b.onclick = () => { vistaGemas = b.dataset.vg; repintar(); }));
    el.querySelectorAll("[data-gtrade]").forEach((b) => (b.onclick = () => {
      trade.recibo = [b.dataset.gtrade]; trade.doy = []; vistaTrades = "analizar"; abrir("trades");
    }));
    if ($("#posCal")) $("#posCal").onchange = (e) => { posCalendario = e.target.value; repintar(); };
    conectarClics(el);
    el.querySelectorAll("[data-snota]").forEach((inp) => (inp.onchange = () => {
      const z = SY.estado.seguimiento.find((y) => y.id === inp.dataset.snota);
      if (z) { z.nota = inp.value.trim(); SY.guardar(); }
    }));
    el.querySelectorAll("[data-squitar]").forEach((b) => (b.onclick = () => {
      SY.estado.seguimiento = SY.estado.seguimiento.filter((y) => y.id !== b.dataset.squitar); SY.guardar(); repintar();
    }));
    const seguir = () => {
      const id = desdeEntrada($("#seguirNuevo").value);
      if (id && !seguido(id)) { SY.estado.seguimiento.push({ id, nota: "", fecha: new Date().toISOString().slice(0, 10) }); SY.guardar(); repintar(); }
    };
    if ($("#btnSeguir")) $("#btnSeguir").onclick = seguir;
    if ($("#seguirNuevo")) $("#seguirNuevo").onkeydown = (e) => { if (e.key === "Enter") seguir(); };
    if (!sinRoster && (!cache.sugerencias || !cache.waivers)) setTimeout(() => {
      if (!cache.waivers) cache.waivers = calcularWaivers();
      if (!cache.sugerencias) cache.sugerencias = calcularSugerencias();
      if (actual === "objetivos" || actual === "trades") repintar();
    }, 30);
  }

  // ================= LIGA =================
  render.liga = function () {
    const el = $("#tab-liga");
    const sim = simulacion();
    const rank = rankingRosters();
    const cfgL = D.liga && D.liga.cfg;
    const posiciones = D.liga ? D.liga.equipos.slice().sort((a, b) => (b.w || 0) - (a.w || 0) || (b.pf || 0) - (a.pf || 0)) : [];
    const lugares = (cfgL && cfgL.lugaresPlayoff) || 4;
    const tablaPos = D.liga ? `<div class="panel bloque">${titulo("Tabla de posiciones y playoffs", `Récord y puntos a favor según ESPN. Playoffs y 1er lugar salen de simular ${sim ? "2,500" : ""} veces lo que resta de la temporada regular con las proyecciones de cada roster. Entran ${lugares} equipos.`)}
        <div class="tabla-scroll"><table class="mini"><thead><tr><th>#</th><th>Equipo</th><th class="n">Récord</th><th class="n ocultar-movil">Pts a favor</th>${sim ? `<th class="n">Playoffs</th><th class="n">1º lugar</th>` : ""}${rank ? `<th class="n ocultar-movil">Roster (lugar)</th>` : ""}</tr></thead><tbody>
        ${posiciones.map((e, i) => { const s = sim && sim[e.id]; const r = rank && rank.find((f) => f.e.id === e.id); return `<tr class="${e.mio ? "elegido" : ""} ${i === lugares - 1 ? "corte" : ""}"><td>${i + 1}</td><td>${e.mio ? "⭐ " : ""}<b>${esc(e.nombre)}</b><div class="nota">${esc(e.dueno || "")}</div></td>
          <td class="n">${esc(e.record || "")}</td><td class="n ocultar-movil">${f0(e.pf)}</td>
          ${sim ? `<td class="n"><div class="fila" style="gap:6px;justify-content:flex-end;flex-wrap:nowrap"><div class="barra ocultar-movil" style="width:60px"><i style="width:${(s ? s.playoffs : 0) * 100}%"></i></div><b>${s ? pct(s.playoffs) : "–"}</b></div></td><td class="n">${s ? pct(s.primero) : "–"}</td>` : ""}
          ${rank ? `<td class="n ocultar-movil">${r ? r.lugar + "º" : "–"}</td>` : ""}</tr>`; }).join("")}
        </tbody></table></div>
        ${!cfgL ? `<p class="nota">Para ver la probabilidad de playoffs con el calendario y la configuración exacta de tu liga, da clic en <b>⟳ Actualizar</b>.</p>` : ""}</div>` : "";
    el.innerHTML = `<h2>Tu liga</h2>
      ${D.liga ? tablaPos : `<div class="panel bloque">${titulo("Conecta tu liga de ESPN")}<p>Con tu liga conectada aquí verás la tabla de posiciones y tu probabilidad de llegar a playoffs.</p><a class="btn" href="#" data-ir="ajustes">🔗 Conectar mi liga</a></div>`}
      <p class="nota bloque">Tu cuenta, la conexión con ESPN, el respaldo y qué tan bien predice el modelo están en <a href="#" data-ir="ajustes">⚙ Ajustes</a>.</p>`;
  };

  // ================= AJUSTES =================
  function fechaLegible(t) {
    const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    if (!t) return "";
    const f = new Date(t.length === 16 ? t + ":00Z" : t); // la actualización automática guarda la hora en UTC
    if (isNaN(f)) return t.replace("T", " ");
    const hoy = new Date(), ayer = new Date(Date.now() - 864e5), igual = (a, b) => a.toDateString() === b.toDateString();
    const dia = igual(f, hoy) ? "hoy" : igual(f, ayer) ? "ayer" : `el ${f.getDate()} de ${MESES[f.getMonth()]}`;
    return `${dia}, ${f.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" })}`;
  }
  render.ajustes = function () {
    const el = $("#tab-ajustes");
    const cfgL = D.liga && D.liga.cfg;
    el.innerHTML = `<h2>Ajustes</h2>
      ${SY.hayCuentas ? `<div class="panel bloque" id="cuenta"></div>` : ""}
      ${conectarHTML(cfgL)}
      <div class="grid2 bloque">
        <div class="panel">${titulo("Datos")}
          <p><b>ESPN Fantasy:</b> ${D.fuenteEspn ? `<span class="tag verde">conectado${espnVivo ? " al momento" : ""}</span>` : `<span class="tag amar">sin conexión</span>`} lesiones, % en ligas, proyecciones y análisis de ESPN.</p>
          <p><b>Estadísticas:</b> nflverse (las oficiales de la NFL), snaps y jugadas en zona roja. Se actualizan solas cada mañana y el domingo antes de los partidos.</p>
          <p><b>En vivo:</b> noticias (Rotowire vía ESPN), marcadores, clima (Open-Meteo) y tendencias de Sleeper.</p>
          <p class="nota">Estadísticas actualizadas ${esc(fechaLegible(D.generado))} · <a href="#" id="verAyuda">Cómo funciona la página</a></p></div>
        <div class="panel" id="respaldo">${titulo("Tus datos")}
          <p id="txtRespaldo"></p>
          <div class="fila"><button class="sec" id="btnRespaldo">Guardar respaldo</button>
            <label class="sec" style="display:inline-block;padding:6px 10px;border:1px solid var(--borde);border-radius:8px;background:var(--panel2);cursor:pointer">Cargar respaldo <input type="file" id="archivoRespaldo" accept=".json,application/json" hidden></label></div>
          <p class="nota" id="msgRespaldo"></p></div>
      </div>
      <div class="bloque" id="sec-precision">${vistaPrecision()}</div>`;
    $("#verAyuda").onclick = (e) => { e.preventDefault(); mostrarAyuda(); };
    if ($("#btnActualizar2")) $("#btnActualizar2").onclick = () => actualizarTodo();
    conectarEspnUI();
    llaveGhUI();
    cuentaUI();
    conectarClics(el);
  };

  // Conectar y poner al día la liga: el botón ⟳ Actualizar es el camino principal;
  // el favorito de ESPN solo se necesita la primera vez o si ESPN no deja leer la liga desde aquí.
  function conectarHTML(cfgL) {
    const c = window.EspnLocal ? EspnLocal.leer() : null;
    const sabeLiga = !!(c && c.ligaId);
    const pasos = `<ol class="pasos">
          <li><b>Una sola vez:</b> muestra la barra de favoritos de Chrome (<b>Ctrl+Shift+B</b>) y <b>arrastra este botón</b> hasta ella:
            <a class="btn" style="display:inline-block;text-decoration:none;margin:6px 4px" href="${window.EspnLocal ? EspnLocal.codigoBoton(null, DESTINO) : "#"}" onclick="alert('Arrástrame a tu barra de favoritos y úsame estando en la página de tu liga en ESPN.');return false;">⬇ Bajar mi liga de ESPN</a></li>
          <li>Abre <a href="https://fantasy.espn.com/football/" target="_blank" rel="noopener">tu liga en fantasy.espn.com</a> (con tu sesión iniciada) y da clic en el favorito <b>⬇ Bajar mi liga de ESPN</b>. ${DESTINO ? "Se abre esta página con tu liga ya puesta al día." : "Se descarga el archivo <code>espn_liga.json</code>."}</li>
          <li>${DESTINO ? "Si tu navegador bloquea la ventana, el botón descarga <code>espn_liga.json</code>; cárgalo aquí:" : "Regresa aquí y cárgalo:"} <input type="file" id="archivoEspn" accept=".json,application/json"></li>
        </ol>
        <p class="nota" id="msgEspn"></p>`;
    const llave = `<details class="detalles"><summary>Bajar estadísticas al momento (opcional, solo para el dueño de la página)</summary>
        <p class="nota">Sin esto, las estadísticas se bajan solas cada mañana y el domingo antes de los partidos. Con una llave de GitHub, <b>⟳ Actualizar</b> también las baja en ese momento (tarda de 3 a 5 minutos). La llave solo se guarda en este navegador.</p>
        <ol class="pasos">
          <li>Abre <a href="${ghLinkLlave()}" target="_blank" rel="noopener">crear llave en GitHub</a>. En <b>Repository access</b> elige <b>Only select repositories</b> → <b>${esc(ghRepo().r)}</b>. En <b>Permissions</b> pon <b>Actions: Read and write</b>. Da clic en <b>Generate token</b> y copia la llave (empieza con <code>github_pat_</code>).</li>
          <li>Pégala aquí: <span class="fila" style="display:inline-flex;margin-top:6px"><input type="password" id="ghLlave" placeholder="github_pat_…" autocomplete="off" style="min-width:220px"> <button class="sec" id="ghGuardar" type="button">Guardar</button>${ghToken() ? ` <button class="sec" id="ghQuitar" type="button">Quitar llave</button>` : ""}</span></li>
        </ol>
        ${ghToken() ? `<p><span class="tag verde">Llave activada</span> en este navegador.</p>` : ""}
        <p class="nota" id="msgGh"></p></details>`;
    if (D.liga && sabeLiga) return `<div class="panel bloque" id="conectar">${titulo("Tu liga de ESPN")}
        <p><span class="tag verde">Conectada</span> ${esc(D.liga.nombre || "Tu liga")} · leída ${esc(fechaLegible(D.espnFecha || D.generado || ""))}${cfgL ? " · con su puntuación y alineación" : ""}.</p>
        <p>Para ponerla al día (rosters, titulares, lesiones, waivers) da clic en <button class="btn chico-b" type="button" id="btnActualizar2">⟳ Actualizar</button> aquí o arriba. También baja las estadísticas más nuevas.</p>
        <details class="detalles"><summary>Si el botón no puede leer tu liga (liga privada en iPhone o Safari)</summary>
          <p class="nota">Algunos navegadores no dejan que esta página lea una liga privada de ESPN. En ese caso usa el favorito desde la computadora:</p>${pasos}</details>
        ${llave}
        <button class="sec" id="desconectarEspn" style="margin-top:10px">Desconectar liga</button></div>`;
    return `<div class="panel bloque" id="conectar">${titulo("Conectar tu liga de ESPN", "Con tu liga conectada la página usa su puntuación y alineación exactas, sabe qué equipo tiene a cada jugador y quiénes están libres, calcula tu probabilidad de ganar cada semana y de llegar a playoffs, y arma trades con los rosters reales de tus rivales.")}
        ${D.liga ? `<p><span class="tag amar">Falta un paso</span> Usa el favorito una vez más para que <b>⟳ Actualizar</b> aprenda el número de tu liga. Después ya no lo necesitas.</p>` : `<p>Se hace una sola vez. Después tu liga se pone al día con el botón <b>⟳ Actualizar</b>.</p>`}
        ${pasos}
        ${llave}
        ${D.liga ? `<button class="sec" id="desconectarEspn">Desconectar liga</button>` : ""}</div>`;
  }

  // Ayuda general (lo que antes ocupaba la pestaña de datos)
  function mostrarAyuda() {
    const P = M.cfg.pts;
    abrirModalHTML(`<h2>Cómo funciona</h2>
      <h3 style="margin-top:12px">Qué hace cada pestaña</h3>
      <ul class="lista-ayuda">
        <li><b>Mi equipo:</b> lo que conviene hacer esta semana, tu probabilidad de ganar, alineación recomendada, comparador "¿A quién alineo?", noticias, marcador en vivo y cuántos puntos dejaste en la banca.</li>
        <li><b>Partidos:</b> marcador, yardas y TDs esperados de cada partido NFL, clima y defensa vs. posición.</li>
        <li><b>Jugadores:</b> proyecciones, valor de trade y su cambio semanal; filtra agentes libres.</li>
        <li><b>Trades:</b> trades recomendados y qué necesita cada equipo, analiza si un trade es justo para ti y para el otro equipo, y la tabla de valores.</li>
        <li><b>Mercado:</b> waivers (con oferta FAAB), a quién soltar, gemas, comprar barato, vender caro y calendario.</li>
        <li><b>Liga:</b> tabla de posiciones y probabilidad de playoffs.</li>
        <li><b>⚙ Ajustes:</b> tu cuenta, conexión con ESPN, respaldo y qué tan bien predice el modelo.</li>
      </ul>
      <h3 style="margin-top:12px">Puntuación ${M.cfg.deLiga ? "(de tu liga de ESPN)" : "(liga de ejemplo: conecta la tuya para usar la real)"}</h3>
      <table class="mini"><tbody>
        <tr><td>Equipos</td><td>${M.cfg.equipos}</td></tr>
        <tr><td>Pase</td><td>${f1(P.py25)} pt cada 25 yd · TD ${P.ptd} · INT ${P.int}${P.sk ? " · capturado " + P.sk : ""} · 2pt ${P.tp}</td></tr>
        <tr><td>Carrera / recepción</td><td>${f1(P.ry10)} pt cada 10 yd · TD ${P.rtd} · recepción ${P.rec}${P.tePrem ? ` (+${P.tePrem} TE)` : ""}</td></tr>
        <tr><td>Balones sueltos</td><td>${P.fum ? "fumble " + P.fum + " · " : ""}fumble perdido ${P.fl}</td></tr>
        <tr><td>Pateador</td><td>FG 0–39: ${P.fg0} · 40–49: ${P.fg40} · 50+: ${P.fg50} · fallado ${P.fgMiss} · PAT ${P.pat}</td></tr>
        <tr><td>D/ST</td><td>sack ${P.dSk} · INT ${P.dInt} · recuperado ${P.dFr} · safety ${P.dSf} · bloqueo ${P.dBlk} · TD ${P.dTd} · puntos permitidos de ${P.pa[0][1]} a ${P.pa[P.pa.length - 1][1]}</td></tr>
        <tr><td>Playoffs de fantasy</td><td>semanas ${PLAYOFFS.join(", ")}</td></tr>
      </tbody></table>
      <h3 style="margin-top:12px">Cómo predice</h3>
      <p class="nota">Cada jugador tiene un promedio por partido de esta temporada (las semanas recientes pesan más) combinado con la temporada pasada. Sus TDs se ajustan hacia lo que sugieren sus yardas y sus jugadas en zona roja, y su volumen sube o baja si está jugando más o menos snaps. Para cada partido se predice el marcador y las yardas de cada equipo con ofensivas y defensas ajustadas por rival, mezclado con la línea de las casas de apuestas, y se ajusta por el clima. Se descuentan lesiones y semanas de descanso, y para la semana actual se mezcla con la proyección de ESPN. El valor de trade es lo que aportará el resto de la temporada por encima de un jugador de waivers. Si un compañero no juega, sus targets y acarreos se reparten entre los demás; si falta el QB titular, el suplente hereda su volumen y sus receptores bajan un poco. Cada día el modelo se compara contra lo que pasó y ajusta sus parámetros (ver ⚙ Ajustes → Qué tan bien predice).</p>
      <h3 style="margin-top:12px">Cuándo se actualiza</h3>
      <p class="nota">Las estadísticas se actualizan solas cada mañana y antes de los partidos del domingo. Lesiones, proyecciones de ESPN, noticias, clima y marcadores se leen al momento cada vez que abres la página.</p>`);
  }
  $("#btnAyuda").onclick = mostrarAyuda;
  $("#btnAjustes").onclick = () => { abrir("ajustes"); window.scrollTo(0, 0); };

  // Recibir la liga directo desde el botón de ESPN (sin archivo)
  function aplicarLigaEspn(raw, miId) {
    const c = EspnLocal.compactar(raw, "", miId);
    if (!c.liga.equipos.length) throw new Error("ESPN no mandó equipos");
    SY.estado.roster = null;
    SY.guardar();
    return SY.guardarEspn(c).then(() => c);
  }
  if (new URLSearchParams(location.search).has("espn") && window.opener) {
    const aviso = document.createElement("div");
    aviso.className = "ayuda"; aviso.style.cssText = "position:fixed;left:16px;right:16px;bottom:80px;z-index:30;text-align:center";
    aviso.textContent = "Recibiendo tu liga de ESPN…";
    document.body.appendChild(aviso);
    window.addEventListener("message", (e) => {
      if (!/^https:\/\/([a-z0-9-]+\.)*espn\.com$/.test(e.origin) || !e.data || e.data.tipo !== "nflf-espn") return;
      try {
        aplicarLigaEspn(e.data.datos).then((c) => {
          aviso.textContent = "Liga actualizada: " + c.liga.equipos.length + " equipos. Cargando…";
          history.replaceState(null, "", location.pathname);
          recargarPagina("Aplicando tu liga…", 700);
        });
      } catch (err) { aviso.textContent = "No pude leer tu liga: " + err.message; }
    });
    try { window.opener.postMessage("nflf-listo", "*"); } catch (e) { /* sin ventana de ESPN */ }
    setTimeout(() => { if (aviso.isConnected && /Recibiendo/.test(aviso.textContent)) aviso.textContent = "No llegó nada de ESPN. Vuelve a dar clic en el favorito estando en tu liga."; }, 20000);
  }

  // ---------------- Botón Actualizar ----------------
  // 1) Vuelve a leer la liga de ESPN directo (si ESPN lo permite desde esta página).
  // 2) Con la llave de GitHub, corre la actualización de estadísticas (actualizar.yml) y espera el resultado.
  // 3) Revisa si hay un data.js más nuevo publicado y recarga.
  const K_GH = "nflf_gh";
  function ghToken() { try { return localStorage.getItem(K_GH) || ""; } catch (e) { return ""; } }
  function ghRepo() {
    const m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    const r = location.pathname.split("/").filter(Boolean)[0];
    return m && r ? { o: m[1], r } : { o: "jgr0901", r: "nfl-fantasy" };
  }
  function ghLinkLlave() {
    const q = new URLSearchParams({ name: "NFL Fantasy - boton Actualizar", description: "Deja que el boton Actualizar corra actualizar.yml",
      target_name: ghRepo().o, expires_in: "366", actions: "write" });
    return "https://github.com/settings/personal-access-tokens/new?" + q.toString();
  }
  function llaveGhUI() {
    const g = $("#ghGuardar"), q = $("#ghQuitar"), msg = (t, malo) => { $("#msgGh").innerHTML = malo ? `<span class="malo">${esc(t)}</span>` : esc(t); };
    if (g) g.onclick = async () => {
      const t = $("#ghLlave").value.trim();
      if (!t) { msg("Pega primero la llave.", true); return; }
      msg("Probando la llave…");
      try {
        const { o, r } = ghRepo();
        const res = await fetch(`https://api.github.com/repos/${o}/${r}/actions/workflows/actualizar.yml`, { headers: { Authorization: "Bearer " + t, Accept: "application/vnd.github+json" } });
        if (!res.ok) throw new Error(res.status === 401 ? "GitHub no reconoce esa llave." : res.status === 404 ? `Esa llave no tiene acceso al repositorio ${r}.` : "GitHub respondió " + res.status);
        localStorage.setItem(K_GH, t);
        msg("Llave guardada. Ya puedes usar ⟳ Actualizar.");
        setTimeout(() => repintar(), 1200);
      } catch (err) { msg(err.message, true); }
    };
    if (q) q.onclick = () => { try { localStorage.removeItem(K_GH); } catch (e) { /* nada */ } repintar(); };
  }

  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  async function generadoPublicado() {
    const r = await fetch("data.js?t=" + Date.now(), { cache: "no-store" });
    if (!r.ok) throw new Error("data.js " + r.status);
    const m = (await r.text()).slice(0, 400).match(/"generado":"([^"]+)"/);
    return m ? m[1] : null;
  }
  async function correrActualizacionGh(t, avance) {
    const { o, r } = ghRepo();
    const api = `https://api.github.com/repos/${o}/${r}/actions/workflows/actualizar.yml`;
    const h = { Authorization: "Bearer " + t, Accept: "application/vnd.github+json" };
    const inicio = Date.now() - 60000;
    const res = await fetch(api + "/dispatches", { method: "POST", headers: h, body: JSON.stringify({ ref: "main" }) });
    if (res.status === 401) throw new Error("la llave de GitHub ya no sirve (¿expiró?). Crea otra en Liga y datos.");
    if (!res.ok) throw new Error("GitHub respondió " + res.status + " al pedir la actualización");
    // Espera a que termine (normalmente 2 a 4 minutos)
    for (let i = 0; i < 60; i++) {
      await esperar(i ? 10000 : 4000);
      const lr = await fetch(api + "/runs?event=workflow_dispatch&per_page=5", { headers: h, cache: "no-store" });
      if (!lr.ok) continue;
      const run = ((await lr.json()).workflow_runs || []).find((x) => new Date(x.created_at).getTime() >= inicio);
      if (!run) { avance("Esperando a que GitHub empiece…"); continue; }
      if (run.status !== "completed") { avance("Bajando estadísticas nuevas… (" + Math.round((Date.now() - inicio - 60000) / 1000) + " s)"); continue; }
      if (run.conclusion !== "success") throw new Error("la actualización de estadísticas falló en GitHub");
      return true;
    }
    throw new Error("GitHub está tardando mucho; intenta en unos minutos");
  }

  let actualizando = false;
  async function actualizarTodo() {
    if (actualizando) return;
    actualizando = true;
    const btn = $("#btnActualizar");
    btn.disabled = true; btn.classList.add("girando");
    const aviso = document.createElement("div");
    aviso.className = "ayuda aviso-flotante";
    document.body.appendChild(aviso);
    const decir = (t) => { aviso.innerHTML = t; };
    const notas = [];
    let recargar = false;
    try {
      // 1) Liga de ESPN
      const c = EspnLocal.leer();
      const ligaId = (c && c.ligaId) || (window.MI_EQUIPO && window.MI_EQUIPO.ligaId);
      if (ligaId) {
        decir("Leyendo tu liga de ESPN…");
        try {
          const raw = await EspnLocal.bajarLiga(ligaId, c && c.temporada);
          const mio = c && c.liga && c.liga.equipos.find((e) => e.mio);
          await aplicarLigaEspn(raw, mio ? mio.id : null).catch(() => { /* se guardó en este dispositivo */ });
          notas.push("✅ Liga de ESPN al día");
          recargar = true;
        } catch (e) {
          notas.push(e.privada
            ? "⚠️ ESPN no dejó leer tu liga desde aquí (es privada). Usa el favorito <b>⬇ Bajar mi liga de ESPN</b> (pasos 2 y 3 en Liga y datos)."
            : "⚠️ No pude leer tu liga de ESPN: " + esc(e.message));
        }
      } else if (D.liga) {
        notas.push("⚠️ Para que este botón lea tu liga, usa una vez más el favorito <b>⬇ Bajar mi liga de ESPN</b>; así aprende el número de tu liga.");
      }
      // 2) Estadísticas
      const t = ghToken();
      if (t) {
        decir("Pidiendo estadísticas nuevas a GitHub…");
        try {
          await correrActualizacionGh(t, decir);
          decir("Publicando los datos nuevos…");
          let g = null;
          for (let i = 0; i < 24; i++) { g = await generadoPublicado().catch(() => null); if (g && g > D.generado) break; await esperar(10000); }
          if (g && g > D.generado) { notas.push("✅ Estadísticas al día"); recargar = true; }
          else notas.push("⚠️ Las estadísticas se bajaron pero la página aún no se publica. Vuelve a dar Actualizar en un par de minutos.");
        } catch (e) { notas.push("⚠️ Estadísticas: " + esc(e.message)); }
      } else {
        decir("Buscando estadísticas nuevas…");
        const g = await generadoPublicado().catch(() => null);
        if (g && g > D.generado) { notas.push("✅ Estadísticas nuevas"); recargar = true; }
        else notas.push("Estadísticas: ya tienes las más nuevas (se bajan solas martes y sábados; para bajarlas al momento activa la llave de GitHub en Liga y datos).");
      }
      if (recargar) {
        try { await Promise.all(["data.js", "historial.js"].map((f) => fetch(f, { cache: "reload" }))); } catch (e) { /* recarga normal */ }
        decir(notas.join("<br>") + "<br>Recargando…");
        await esperar(notas.some((n) => n.startsWith("⚠️")) ? 4000 : 1200);
        recargarPagina("Cargando estadísticas nuevas…");
        return;
      }
      decir(notas.join("<br>") + '<br><button class="sec" type="button" style="margin-top:8px">Cerrar</button>');
      aviso.querySelector("button").onclick = () => aviso.remove();
    } catch (e) {
      decir("No se pudo actualizar: " + esc(e.message) + '<br><button class="sec" type="button" style="margin-top:8px">Cerrar</button>');
      aviso.querySelector("button").onclick = () => aviso.remove();
    }
    actualizando = false;
    btn.disabled = false; btn.classList.remove("girando");
  }
  $("#btnActualizar").onclick = actualizarTodo;

  function respaldoUI() {
    const nube = !!window.claude;
    $("#txtRespaldo").textContent = nube
      ? "Tu roster, seguimientos, trades y tu liga se guardan en tu cuenta y se sincronizan solos con tus otros dispositivos."
      : SY.hayCuentas
        ? "Con tu sesión iniciada todo se sincroniza solo. Sin sesión se guarda solo en este navegador; también puedes pasar tus datos con un respaldo."
        : "Tu roster, seguimientos, trades y tu liga se guardan solo en este navegador. Para pasarlos a otro dispositivo, guarda un respaldo aquí y cárgalo allá.";
    const b = $("#btnRespaldo");
    if (nube) b.hidden = true;
    b.onclick = () => {
      const datos = { app: "nfl-fantasy", fecha: new Date().toISOString(), estado: SY.estado, espn: EspnLocal.leer() };
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(datos)], { type: "application/json" }));
      a.download = "nfl_fantasy_respaldo.json";
      document.body.appendChild(a); a.click(); a.remove();
      $("#msgRespaldo").textContent = "Se descargó nfl_fantasy_respaldo.json. Mándatelo (correo, WhatsApp o Drive) y cárgalo en tu otro dispositivo.";
    };
    $("#archivoRespaldo").onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = async () => {
        try {
          const d = JSON.parse(r.result);
          if (d.app !== "nfl-fantasy" || !d.estado) throw new Error("no es un respaldo de esta página");
          Object.assign(SY.estado, d.estado);
          SY.guardar();
          if (d.espn) await SY.guardarEspn(d.espn); else await SY.borrarEspn();
          $("#msgRespaldo").textContent = "Respaldo cargado. Recargando…";
          recargarPagina("Cargando…", 900);
        } catch (err) { $("#msgRespaldo").innerHTML = '<span class="malo">No pude leer ese archivo: ' + esc(err.message) + "</span>"; }
      };
      r.readAsText(f);
    };
  }

  function conectarEspnUI() {
    respaldoUI();
    const inp = $("#archivoEspn");
    if (inp) inp.onchange = () => {
      const f = inp.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const raw = JSON.parse(r.result);
          $("#msgEspn").textContent = "Guardando tu liga…";
          aplicarLigaEspn(raw).then((c) => {
            $("#msgEspn").textContent = "Liga cargada: " + c.liga.equipos.length + " equipos. Recargando…";
            recargarPagina("Cargando…", 900);
          }, () => { $("#msgEspn").innerHTML = '<span class="malo">Se guardó en este dispositivo pero no en la nube. Intenta de nuevo.</span>'; });
        } catch (e) { $("#msgEspn").innerHTML = '<span class="malo">No pude leer ese archivo: ' + esc(e.message) + "</span>"; }
      };
      r.readAsText(f);
    };
    const d = $("#desconectarEspn");
    if (d) d.onclick = () => { SY.borrarEspn().then(() => recargarPagina()); };
  }

  // Cuenta: iniciar sesión para sincronizar entre dispositivos
  function cuentaUI() {
    const el = $("#cuenta");
    if (!el) return;
    const u = SY.usuario;
    if (u) {
      el.innerHTML = `${titulo("Tu cuenta")}
        <p>Sesión iniciada como <b>${esc(u.email || "")}</b>. ${SY.modo === "nube" ? '<span class="tag verde">Sincronizado</span>' : SY.modo === "error" ? '<span class="tag rojo">Sin sincronizar</span>' : '<span class="tag gris">Conectando…</span>'}</p>
        <p class="nota">Abre esta página en tu teléfono o en otra computadora, entra con el mismo correo y verás lo mismo.</p>
        <button class="sec" id="btnSalir">Cerrar sesión</button>`;
      $("#btnSalir").onclick = () => SY.salir();
      return;
    }
    el.innerHTML = `${titulo("Tu cuenta")}
      <p>Inicia sesión para tener tu equipo, tu liga, tus trades, seguimientos y decisiones en tu computadora y tu teléfono al mismo tiempo.</p>
      <button class="sec" id="btnGoogle" type="button" style="display:inline-flex;align-items:center;gap:8px;margin-bottom:10px;font-weight:600">
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
        Continuar con Google</button>
      <p class="nota" style="margin:0 0 8px">o con tu correo:</p>
      <form id="formCuenta" class="fila" autocomplete="on">
        <input type="email" id="cCorreo" placeholder="Correo" autocomplete="email" required style="flex:1;min-width:200px">
        <input type="password" id="cClave" placeholder="Contraseña (mínimo 6)" autocomplete="current-password" required minlength="6" style="flex:1;min-width:180px">
        <button class="btn" type="submit" id="btnEntrar">Entrar</button>
        <button class="sec" type="button" id="btnCrear">Crear cuenta</button>
      </form>
      <p class="nota" id="msgCuenta">Lo que ya tienes en este dispositivo se sube a tu cuenta la primera vez que entras.</p>`;
    const msg = (t, malo) => { $("#msgCuenta").innerHTML = malo ? `<span class="malo">${esc(t)}</span>` : esc(t); };
    const datos = () => [$("#cCorreo").value.trim(), $("#cClave").value];
    $("#btnGoogle").onclick = async () => {
      msg("Abriendo Google…");
      try { await SY.entrarConGoogle(); } catch (err) { msg(err.message, true); }
    };
    $("#formCuenta").onsubmit = async (e) => {
      e.preventDefault();
      const [c, k] = datos();
      msg("Entrando…");
      try { await SY.entrar(c, k); } catch (err) { msg(err.message, true); }
    };
    $("#btnCrear").onclick = async () => {
      const [c, k] = datos();
      if (!c || k.length < 6) { msg("Escribe tu correo y una contraseña de al menos 6 caracteres.", true); return; }
      msg("Creando tu cuenta…");
      try {
        const r = await SY.crearCuenta(c, k);
        if (r.confirmar) msg("Listo. Te mandamos un correo para confirmar tu cuenta: abre el enlace y luego regresa aquí y da Entrar.");
      } catch (err) { msg(err.message, true); }
    };
  }

  // Indicador de sincronización
  function pintarSync() {
    const el = $("#sync");
    if (!el) return;
    const m = SY.modo;
    el.className = "tag " + (m === "nube" ? "verde" : m === "error" ? "rojo" : "gris");
    el.textContent = m === "nube" ? "Sincronizado" : m === "conectando" ? "Conectando…" : m === "error" ? "Sin sincronizar" : "Guardado en este dispositivo";
    el.title = m === "nube" ? "Tus cambios se guardan en tu cuenta y aparecen en tu teléfono y tu computadora." : m === "error" ? "No se pudo guardar en la nube. Tus cambios siguen en este dispositivo." : "Inicia sesión para sincronizar con tu teléfono.";
    if (SY.hayCuentas) {
      if (m === "local") { el.textContent = "Iniciar sesión"; el.className = "tag azul"; el.title = "Entra a tu cuenta para sincronizar con tu teléfono."; }
      if (m === "nube" && SY.usuario) el.textContent = "Sincronizado · " + (SY.usuario.email || "");
      el.style.cursor = "pointer";
      el.onclick = () => { abrir("ajustes"); const c = $("#cuenta"); if (c) c.scrollIntoView({ behavior: "smooth" }); };
    }
    cuentaUI();
  }
  SY.alCambiar((que) => {
    if (que === "modo" || que === "usuario") pintarSync();
    if (que === "estado") { cargarRoster(); recalcularTodo(); repintar(); }
    if (que === "espn") recargarPagina("Llegó tu liga más reciente, actualizando…");
  });
  // Alto del encabezado (para que el encabezado de las tablas se quede fijo al bajar)
  const medirTop = () => document.documentElement.style.setProperty("--alto-top", ($(".top").getBoundingClientRect().height || 0) + "px");
  window.addEventListener("resize", medirTop);
  medirTop();
  pintarSubtitulo();
  pintarSync();
  SY.iniciar();

  // Inicio
  const ICO_TAB = { equipo: "equipo", partidos: "calendario", jugadores: "lista", trades: "trade", objetivos: "mercado", liga: "trofeo" };
  document.querySelectorAll("#tabs [data-tab] .ico").forEach((x) => { x.innerHTML = ico(ICO_TAB[x.parentNode.dataset.tab]); });
  abrir(actual);
  if (window.Carga) Carga.listo();
  // Lo que se trae de internet empieza ya que la pantalla está pintada
  setTimeout(cargarEnVivo, 250);
  // Guarda una copia de la app para abrirla rápido aunque la conexión esté lenta (solo en la web)
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !window.claude) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && vivo) revisarVivo(); });
})();
