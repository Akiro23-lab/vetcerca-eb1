/* VetCerca – flujo principal: reservar una cita veterinaria
   Rutas: #/inicio · #/reservar/1 · #/reservar/2 · #/reservar/3 · #/confirmada · #/mascotas · #/citas · #/perfil */

const SERVICIOS = [
  { id: 'consulta', nombre: 'Consulta general', desc: 'Chequeo, diagnóstico y tratamiento.', precio: 60, dur: '30 min', ic: 'C' },
  { id: 'vacuna', nombre: 'Vacunación', desc: 'Vacunas y desparasitación al día.', precio: 45, dur: '15 min', ic: 'V' },
  { id: 'grooming', nombre: 'Baño y grooming', desc: 'Baño, corte y limpieza de oídos.', precio: 70, dur: '60 min', ic: 'B' },
  { id: 'emergencia', nombre: 'Emergencias 24 h', desc: 'Atención inmediata, todos los días.', precio: 120, dur: 'Sin cita', ic: 'E', alerta: true }
];
const SEDES = [
  { id: 'surco', nombre: 'Surco', dir: 'Av. Primavera 1250', horario: 'Lun–Sáb 8:00–20:00', dist: '1,2 km', distrito: 'Surco' },
  { id: 'miraflores', nombre: 'Miraflores', dir: 'Av. Larco 845', horario: 'Lun–Dom 8:00–22:00', dist: '4,8 km', distrito: 'Miraflores' },
  { id: 'sanborja', nombre: 'San Borja', dir: 'Av. Aviación 2890', horario: 'Lun–Sáb 9:00–19:00', dist: '5,5 km', distrito: 'San Borja' },
  { id: 'olivos', nombre: 'Los Olivos', dir: 'Av. Carlos Izaguirre 410', horario: 'Lun–Sáb 8:00–20:00', dist: '15 km', distrito: 'Los Olivos' }
];
const DIAS = [
  { id: '14', dia: 'Lun', largo: 'lunes 14 de diciembre' }, { id: '15', dia: 'Mar', largo: 'martes 15 de diciembre' },
  { id: '16', dia: 'Mié', largo: 'miércoles 16 de diciembre' }, { id: '17', dia: 'Jue', largo: 'jueves 17 de diciembre' },
  { id: '18', dia: 'Vie', largo: 'viernes 18 de diciembre' }, { id: '19', dia: 'Sáb', largo: 'sábado 19 de diciembre' }
];
const HORAS = { manana: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'], tarde: ['15:00', '15:30', '16:00', '16:30', '17:00', '17:30'] };
const OCUPADAS = { '14': ['09:00', '15:30'], '15': ['10:00', '11:30', '16:00'], '16': ['09:30', '17:00'], '17': ['10:30', '11:00', '16:30'], '18': ['09:00', '09:30'], '19': ['15:00', '15:30', '16:00'] };
const MASCOTAS = [
  { id: 'toby', nombre: 'Toby', especie: 'Perro', raza: 'Mestizo', sexo: 'Macho', edad: '4 años', peso: '18,5 kg', chip: '604 0981 2234', inicial: 'T', color: 'acc',
    vacunas: [
      ['Antirrábica', '20 dic 2025', '20 dic 2026', 'Por vencer'], ['Séxtuple (DHPPI-L)', '10 mar 2026', '10 mar 2027', 'Al día'],
      ['Bordetella', '10 mar 2026', '10 sep 2026', 'Vencida'], ['Desparasitación', '05 nov 2026', '05 feb 2027', 'Al día']],
    alerta: 'La vacuna antirrábica de Toby vence el 20 de diciembre. Reserva tu cita de vacunación.' },
  { id: 'mishi', nombre: 'Mishi', especie: 'Gata', raza: 'Siamés', sexo: 'Hembra', edad: '2 años', peso: '4,1 kg', chip: '604 0981 7781', inicial: 'M', color: 'pri',
    vacunas: [['Triple felina', '02 jun 2026', '02 jun 2027', 'Al día'], ['Antirrábica', '02 jun 2026', '02 jun 2027', 'Al día'], ['Desparasitación', '01 oct 2026', '01 ene 2027', 'Al día']],
    alerta: null }
];

const STORE_KEY = 'vetcerca_citas';
const estado = { servicio: 'consulta', sede: 'surco', dia: '15', hora: null, mascota: 'toby', motivo: '', recWA: true, recVac: true, mascotaVista: 'toby', filtro: 'Todos' };

const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const sol = n => `S/ ${n}`;
const byId = (arr, id) => arr.find(x => x.id === id);

function leerCitas() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { return []; }
}
function guardarCitas(c) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(c)); } catch (e) { /* sin almacenamiento */ }
}
let citas = leerCitas();
if (!citas.length) {
  citas = [{ codigo: 'VC-4821', servicio: 'consulta', sede: 'surco', dia: '15', hora: '10:30', mascota: 'toby', estado: 'Programada' }];
}

/* ---------- Componentes ---------- */
const icono = (letra, alerta) => `<span class="ic ${alerta ? 'ic--red' : ''}" aria-hidden="true">${letra}</span>`;

function stepper(actual) {
  const pasos = ['Servicio y sede', 'Fecha y hora', 'Mascota y confirmación'];
  return `<ol class="stepper" aria-label="Pasos de la reserva">${pasos.map((p, i) => {
    const cls = i < actual ? 'done' : i === actual ? 'active' : '';
    return `<li class="${cls}" ${i === actual ? 'aria-current="step"' : ''}><span class="stepper__n">${i < actual ? '✓' : i + 1}</span><span class="stepper__t">${p}</span></li>`;
  }).join('')}</ol>
  <div class="progress" aria-hidden="true"><span style="width:${(actual + 1) / 3 * 100}%"></span></div>
  <p class="progress__label">Paso ${actual + 1} de 3</p>`;
}

function resumen(boton, paso) {
  const s = byId(SERVICIOS, estado.servicio), se = byId(SEDES, estado.sede), d = byId(DIAS, estado.dia), m = byId(MASCOTAS, estado.mascota);
  const filas = [['Servicio', s ? s.nombre : null], ['Sede', se ? 'VetCerca ' + se.nombre : null], ['Fecha', paso >= 1 && d ? `${d.dia} ${d.id} dic 2026` : null], ['Hora', paso >= 1 ? estado.hora : null], ['Mascota', paso >= 2 && m ? m.nombre : null]];
  return `<aside class="summary card" aria-label="Resumen de tu cita">
    <h2 class="summary__title">Resumen de tu cita</h2>
    <dl>${filas.map(([k, v]) => `<div><dt>${k}</dt><dd class="${v ? '' : 'empty'}">${v || '—'}</dd></div>`).join('')}</dl>
    <div class="summary__total"><span>Total a pagar en clínica</span><strong>${s ? sol(s.precio) : 'S/ 0'}</strong></div>
    ${boton}
  </aside>`;
}

function barraMovil(label, accion, disabled) {
  const s = byId(SERVICIOS, estado.servicio);
  return `<div class="actionbar"><div><small>Total</small><strong>${sol(s.precio)}</strong></div>
    <button class="btn btn--acc" data-action="${accion}" ${disabled ? 'disabled' : ''}>${label}</button></div>`;
}

/* ---------- Vistas ---------- */
function vistaInicio() {
  const proxima = citas.find(c => c.estado === 'Programada');
  return `
  <section class="hero">
    <div class="hero__inner">
      <div class="hero__text">
        <p class="eyebrow">Red de 6 clínicas en Lima</p>
        <h1>Agenda la cita de tu mascota en 3 pasos</h1>
        <p class="hero__lead">Elige el servicio, la sede y el horario que te acomode. Sin llamadas ni esperas: recibes la confirmación al instante.</p>
        <form class="search card" id="buscador" aria-label="Buscar horarios">
          <label><span>Servicio</span>
            <select id="b-servicio">${SERVICIOS.filter(s => !s.alerta).map(s => `<option value="${s.id}" ${s.id === estado.servicio ? 'selected' : ''}>${s.nombre}</option>`).join('')}</select></label>
          <label><span>Sede</span>
            <select id="b-sede">${SEDES.map(s => `<option value="${s.id}" ${s.id === estado.sede ? 'selected' : ''}>${s.nombre}</option>`).join('')}</select></label>
          <button class="btn btn--acc" type="submit">Ver horarios</button>
        </form>
      </div>
      <div class="hero__art" aria-hidden="true"><div class="hero__circle"><span>🐾</span></div>
        <a class="note card" href="#/mascotas"><span class="ic ic--acc">V</span><span><strong>Toby · Vacuna antirrábica</strong><small>Vence el 20 de diciembre</small></span></a>
      </div>
    </div>
  </section>

  <section class="m-home container">
    <h1 class="m-home__hi">Hola, Lucía 👋</h1>
    <p class="muted">¿Qué necesita tu mascota hoy?</p>
    ${proxima ? `<a class="nextcard" href="#/citas"><small>PRÓXIMA CITA</small><strong>${byId(MASCOTAS, proxima.mascota).nombre} · ${byId(SERVICIOS, proxima.servicio).nombre}</strong>
      <span>${byId(DIAS, proxima.dia).dia} ${proxima.dia} dic, ${proxima.hora} · VetCerca ${byId(SEDES, proxima.sede).nombre}</span><em>${proxima.codigo}</em></a>` : ''}
    <a class="alert" href="#/mascotas"><span aria-hidden="true">⚠</span><span><strong>Antirrábica de Toby vence el 20 dic</strong><small>Reservar vacunación →</small></span></a>
  </section>

  <section class="container section" id="servicios">
    <h2 class="h2">Servicios</h2>
    <p class="muted sub">Todo lo que tu mascota necesita, con veterinarios colegiados.</p>
    <div class="grid grid--4">${SERVICIOS.map(s => `
      <button class="card service" data-servicio="${s.id}">
        ${icono(s.ic, s.alerta)}<span class="service__name">${s.nombre}</span>
        <span class="service__desc">${s.desc}</span>
        <span class="service__foot"><strong>${sol(s.precio)}</strong><small>${s.dur}</small></span>
      </button>`).join('')}</div>
  </section>

  <section class="container section" id="sedes">
    <div class="section__head"><h2 class="h2">Sedes cerca de ti</h2><a class="link" href="#/reservar/1">Ver todas las clínicas →</a></div>
    <div class="grid grid--3">${SEDES.slice(0, 3).map(s => `
      <article class="card sede">
        <div class="sede__map" aria-hidden="true">📍</div>
        <div class="sede__body"><h3>VetCerca ${s.nombre}</h3><p>${s.dir}</p><p class="small">${s.horario}</p>
          <div class="sede__foot"><span class="pill">${s.dist}</span><button class="link link--acc" data-sede="${s.id}">Reservar →</button></div></div>
      </article>`).join('')}</div>
  </section>

  <section class="container section">
    <div class="card how">
      <h2 class="h2">Reserva en 3 pasos</h2>
      <ol class="how__steps">
        <li><span>1</span><strong>Elige servicio y sede</strong><p>Filtra por distrito y servicio.</p></li>
        <li><span>2</span><strong>Escoge fecha y hora</strong><p>Solo ves horarios libres.</p></li>
        <li><span>3</span><strong>Confirma con tu mascota</strong><p>Recibe tu código al instante.</p></li>
      </ol>
      <a class="btn btn--pri" href="#/reservar/1">Reservar ahora</a>
    </div>
  </section>`;
}

function encabezadoReserva(paso) {
  return `<div class="container resv__head">
    <a class="back" href="${paso === 0 ? '#/inicio' : '#/reservar/' + paso}">← Volver</a>
    <h1 class="h1">Reservar cita</h1>${stepper(paso)}</div>`;
}

function opcion(sel, contenido, attrs) {
  return `<button class="option ${sel ? 'is-selected' : ''}" role="radio" aria-checked="${sel}" ${attrs}>${contenido}<span class="radio" aria-hidden="true"></span></button>`;
}

function vistaPaso1() {
  const sedes = estado.filtro === 'Todos' ? SEDES : SEDES.filter(s => s.distrito === estado.filtro);
  return `${encabezadoReserva(0)}
  <div class="container resv">
    <div class="resv__main">
      <h2 class="h3">1. ¿Qué servicio necesita tu mascota?</h2>
      <div class="options" role="radiogroup" aria-label="Servicio">${SERVICIOS.map(s => opcion(s.id === estado.servicio,
        `${icono(s.ic, s.alerta)}<span><strong>${s.nombre}</strong><small>${s.dur} · ${sol(s.precio)}</small></span>`, `data-set="servicio" data-val="${s.id}"`)).join('')}</div>
      <div class="row-between"><h2 class="h3">2. Elige la sede</h2>
        <label class="filter"><span class="sr">Distrito</span><select id="filtro">${['Todos', ...SEDES.map(s => s.distrito)].map(d => `<option ${d === estado.filtro ? 'selected' : ''}>${d === 'Todos' ? 'Distrito: Todos' : d}</option>`).join('')}</select></label></div>
      <div class="options" role="radiogroup" aria-label="Sede">${sedes.map(s => opcion(s.id === estado.sede,
        `<span><strong>VetCerca ${s.nombre}</strong><small>${s.dir} · ${s.dist}</small><small class="xs">${s.horario}</small></span>`, `data-set="sede" data-val="${s.id}"`)).join('')}</div>
    </div>
    ${resumen(`<button class="btn btn--acc btn--block" data-action="paso2">Continuar</button>`, 0)}
  </div>${barraMovil('Continuar', 'paso2')}`;
}

function vistaPaso2() {
  const d = byId(DIAS, estado.dia);
  const ocup = OCUPADAS[estado.dia] || [];
  const slot = h => { const off = ocup.includes(h), sel = h === estado.hora;
    return `<button class="slot ${sel ? 'is-selected' : ''}" data-set="hora" data-val="${h}" ${off ? 'disabled aria-label="' + h + ' ocupado"' : ''} aria-pressed="${sel}">${h}</button>`; };
  return `${encabezadoReserva(1)}
  <div class="container resv">
    <div class="resv__main">
      <h2 class="h3">Elige el día</h2>
      <div class="days" role="radiogroup" aria-label="Día">${DIAS.map(x => `<button class="day ${x.id === estado.dia ? 'is-selected' : ''}" role="radio" aria-checked="${x.id === estado.dia}" data-set="dia" data-val="${x.id}"><small>${x.dia}</small><strong>${x.id}</strong><small>dic</small></button>`).join('')}</div>
      <h2 class="h3">Horarios disponibles · ${d.largo}</h2>
      <p class="label">Mañana</p><div class="slots">${HORAS.manana.map(slot).join('')}</div>
      <p class="label">Tarde</p><div class="slots">${HORAS.tarde.map(slot).join('')}</div>
      <ul class="legend"><li><i class="lg lg--free"></i>Disponible</li><li><i class="lg lg--sel"></i>Seleccionado</li><li><i class="lg lg--off"></i>Ocupado</li></ul>
      ${estado.hora ? '' : '<p class="hint" role="status">Selecciona un horario para continuar.</p>'}
    </div>
    ${resumen(`<button class="btn btn--acc btn--block" data-action="paso3" ${estado.hora ? '' : 'disabled'}>Continuar</button>`, 1)}
  </div>${barraMovil('Continuar', 'paso3', !estado.hora)}`;
}

function vistaPaso3() {
  return `${encabezadoReserva(2)}
  <div class="container resv">
    <div class="resv__main">
      <h2 class="h3">¿Para qué mascota es la cita?</h2>
      <div class="options options--pets" role="radiogroup" aria-label="Mascota">${MASCOTAS.map(m => opcion(m.id === estado.mascota,
        `<span class="pet-av pet-av--${m.color}" aria-hidden="true">${m.inicial}</span><span><strong>${m.nombre}</strong><small>${m.especie} · ${m.raza} · ${m.edad}</small></span>`, `data-set="mascota" data-val="${m.id}"`)).join('')}</div>
      <button class="link add-pet" type="button" data-action="addpet">+ Agregar otra mascota</button>
      <label class="field"><span>Motivo de la consulta (opcional)</span>
        <textarea id="motivo" rows="3" placeholder="Ej.: Toby cojea de la pata trasera derecha desde ayer.">${estado.motivo}</textarea></label>
      <fieldset class="checks"><legend>Recordatorios</legend>
        <label><input type="checkbox" id="recWA" ${estado.recWA ? 'checked' : ''}> Enviarme un recordatorio por WhatsApp 24 h antes</label>
        <label><input type="checkbox" id="recVac" ${estado.recVac ? 'checked' : ''}> Avisarme cuando toque la próxima vacuna</label>
      </fieldset>
      <div class="m-summary">${resumen('', 2)}</div>
    </div>
    ${resumen(`<button class="btn btn--acc btn--block" data-action="confirmar">Confirmar cita</button>`, 2)}
  </div>${barraMovil('Confirmar cita', 'confirmar')}`;
}

function vistaConfirmada() {
  const c = citas[citas.length - 1];
  if (!c) { location.hash = '#/inicio'; return ''; }
  const s = byId(SERVICIOS, c.servicio), se = byId(SEDES, c.sede), d = byId(DIAS, c.dia), m = byId(MASCOTAS, c.mascota);
  return `<div class="container confirm">
    <div class="card confirm__card" role="status" aria-live="polite">
      <div class="confirm__ok" aria-hidden="true">✓</div>
      <h1 class="h1">¡Cita confirmada!</h1>
      <p class="muted">Te enviamos los detalles por WhatsApp y correo a lucia.ramirez@gmail.com</p>
      <div class="code"><small>Código de cita</small><strong>${c.codigo}</strong></div>
      <dl class="confirm__dl">
        <div><dt>Servicio</dt><dd>${s.nombre}</dd></div>
        <div><dt>Mascota</dt><dd>${m.nombre} (${m.especie.toLowerCase()}, ${m.edad})</dd></div>
        <div><dt>Sede</dt><dd>VetCerca ${se.nombre} · ${se.dir}</dd></div>
        <div><dt>Fecha y hora</dt><dd>${d.largo[0].toUpperCase() + d.largo.slice(1)}, ${c.hora}</dd></div>
        <div><dt>Total</dt><dd>${sol(s.precio)} · pago en clínica</dd></div>
      </dl>
      <div class="confirm__btns"><a class="btn btn--pri" href="#/citas">Ver mis citas</a><a class="btn btn--ghost" href="#/inicio">Volver al inicio</a></div>
    </div></div>`;
}

function vistaMascotas() {
  const m = byId(MASCOTAS, estado.mascotaVista);
  const est = { 'Al día': 'ok', 'Por vencer': 'warn', 'Vencida': 'bad' };
  return `<div class="container pets">
    <h1 class="h1">Mis mascotas</h1>
    <div class="tabs" role="tablist">${MASCOTAS.map(x => `<button role="tab" aria-selected="${x.id === m.id}" class="tab ${x.id === m.id ? 'is-selected' : ''}" data-set="mascotaVista" data-val="${x.id}">
      <span class="pet-av pet-av--sm">${x.inicial}</span><span><strong>${x.nombre}</strong><small>${x.especie} · ${x.edad}</small></span></button>`).join('')}</div>
    <div class="pets__grid">
      <section class="card profile">
        <span class="pet-av pet-av--xl pet-av--${m.color}" aria-hidden="true">${m.inicial}</span>
        <h2>${m.nombre}</h2><p class="muted">${m.especie} ${m.raza.toLowerCase()} · ${m.sexo}</p>
        <dl>${[['Edad', m.edad], ['Peso', m.peso], ['Sede habitual', 'Surco'], ['Microchip', m.chip]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        <button class="btn btn--acc btn--block" data-action="reservarPara" data-val="${m.id}">Reservar cita para ${m.nombre}</button>
      </section>
      <div class="pets__right">
        <section class="card vaccines">
          <h2 class="h3">Carnet de vacunas</h2>
          ${m.alerta ? `<p class="alert alert--inline">⚠ ${m.alerta}</p>` : ''}
          <table><thead><tr><th>Vacuna</th><th>Aplicada</th><th>Próxima dosis</th><th>Estado</th></tr></thead>
          <tbody>${m.vacunas.map(v => `<tr><td><strong>${v[0]}</strong></td><td data-l="Aplicada">${v[1]}</td><td data-l="Próxima">${v[2]}</td><td><span class="badge badge--${est[v[3]]}">${v[3]}</span></td></tr>`).join('')}</tbody></table>
        </section>
        <section class="card history">
          <h2 class="h3">Últimas atenciones</h2>
          <ul>${citas.filter(c => c.mascota === m.id).map(c => `<li><strong>${c.dia} dic 2026</strong><span>${byId(SERVICIOS, c.servicio).nombre} · ${byId(SEDES, c.sede).nombre}</span><em class="ok">${c.estado}</em></li>`).join('')}
            ${m.id === 'toby' ? '<li><strong>05 nov 2026</strong><span>Desparasitación · Surco</span><em>Atendida</em></li>' : '<li><strong>01 oct 2026</strong><span>Desparasitación · Miraflores</span><em>Atendida</em></li>'}</ul>
        </section>
      </div>
    </div>
    <a class="btn btn--acc btn--block m-only" href="#/reservar/1" data-action="reservarPara" data-val="${m.id}">Reservar vacunación</a>
  </div>`;
}

function vistaCitas() {
  return `<div class="container pets"><h1 class="h1">Mis citas</h1>
    <div class="list">${citas.slice().reverse().map(c => { const s = byId(SERVICIOS, c.servicio), se = byId(SEDES, c.sede), d = byId(DIAS, c.dia), m = byId(MASCOTAS, c.mascota);
      return `<article class="card appt"><div><span class="badge badge--ok">${c.estado}</span><h2>${m.nombre} · ${s.nombre}</h2>
        <p class="muted">${d.largo[0].toUpperCase() + d.largo.slice(1)}, ${c.hora} · VetCerca ${se.nombre}</p></div><div class="code code--sm"><small>Código</small><strong>${c.codigo}</strong></div></article>`; }).join('')}</div>
    <a class="btn btn--acc" href="#/reservar/1">Reservar otra cita</a></div>`;
}

function vistaPerfil() {
  return `<div class="container pets"><h1 class="h1">Perfil</h1>
    <section class="card profile profile--row"><span class="pet-av pet-av--xl pet-av--pri">LR</span><div><h2>Lucía Ramírez</h2><p class="muted">lucia.ramirez@gmail.com · 987 654 321</p></div></section>
    <ul class="card menu"><li>Mis datos</li><li>Notificaciones y recordatorios</li><li>Clínicas y contacto</li><li>Cerrar sesión</li></ul></div>`;
}

/* ---------- Router ---------- */
const RUTAS = {
  inicio: { v: vistaInicio, nav: 'inicio', tab: 'inicio' },
  'reservar/1': { v: vistaPaso1, tab: 'reservar', flujo: true },
  'reservar/2': { v: vistaPaso2, tab: 'reservar', flujo: true },
  'reservar/3': { v: vistaPaso3, tab: 'reservar', flujo: true },
  confirmada: { v: vistaConfirmada, nav: 'citas', tab: 'citas' },
  mascotas: { v: vistaMascotas, nav: 'mascotas', tab: 'mascotas' },
  citas: { v: vistaCitas, nav: 'citas', tab: 'citas' },
  perfil: { v: vistaPerfil, tab: 'perfil' }
};

function render() {
  const raw = location.hash.replace(/^#\/?/, '') || 'inicio';
  const [ruta, ancla] = raw.split('#');
  const r = RUTAS[ruta] || RUTAS.inicio;
  if (ruta === 'reservar/3' && !estado.hora) { location.hash = '#/reservar/2'; return; }
  app.innerHTML = r.v();
  document.body.classList.toggle('in-flow', !!r.flujo);
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('is-active', a.dataset.nav === r.nav && !ancla));
  document.querySelectorAll('[data-tab]').forEach(a => a.classList.toggle('is-active', a.dataset.tab === r.tab));
  if (ancla) { const el = document.getElementById(ancla); if (el) el.scrollIntoView({ behavior: 'smooth' }); }
  else window.scrollTo(0, 0);
  bind();
}

function nuevoCodigo() { return 'VC-' + String(Math.floor(1000 + Math.random() * 9000)); }

function bind() {
  const form = $('#buscador');
  if (form) form.addEventListener('submit', e => { e.preventDefault(); estado.servicio = $('#b-servicio').value; estado.sede = $('#b-sede').value; location.hash = '#/reservar/2'; });
  const filtro = $('#filtro');
  if (filtro) filtro.addEventListener('change', e => { estado.filtro = e.target.value.replace('Distrito: ', ''); render(); });
  const motivo = $('#motivo');
  if (motivo) motivo.addEventListener('input', e => { estado.motivo = e.target.value; });
  ['recWA', 'recVac'].forEach(id => { const el = $('#' + id); if (el) el.addEventListener('change', e => { estado[id] = e.target.checked; }); });
}

document.addEventListener('click', e => {
  const set = e.target.closest('[data-set]');
  if (set && !set.disabled) {
    estado[set.dataset.set] = set.dataset.val;
    if (set.dataset.set === 'dia') estado.hora = null;
    const y = window.scrollY; render(); window.scrollTo(0, y); return;
  }
  const sv = e.target.closest('[data-servicio]');
  if (sv) { estado.servicio = sv.dataset.servicio; location.hash = '#/reservar/1'; return; }
  const sd = e.target.closest('[data-sede]');
  if (sd) { estado.sede = sd.dataset.sede; location.hash = '#/reservar/1'; return; }
  const act = e.target.closest('[data-action]');
  if (!act || act.disabled) return;
  const a = act.dataset.action;
  if (a === 'paso2') location.hash = '#/reservar/2';
  if (a === 'paso3') location.hash = '#/reservar/3';
  if (a === 'addpet') alert('Función en desarrollo: aquí se registrará una nueva mascota.');
  if (a === 'reservarPara') { e.preventDefault(); estado.mascota = act.dataset.val; estado.servicio = 'vacuna'; location.hash = '#/reservar/1'; }
  if (a === 'confirmar') {
    citas.push({ codigo: nuevoCodigo(), servicio: estado.servicio, sede: estado.sede, dia: estado.dia, hora: estado.hora, mascota: estado.mascota, estado: 'Programada', motivo: estado.motivo });
    guardarCitas(citas);
    estado.hora = null; estado.motivo = '';
    location.hash = '#/confirmada';
  }
});

window.addEventListener('hashchange', render);
render();
