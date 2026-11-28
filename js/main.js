/* ---------- Preparación ---------- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
document.body.classList.add('bloqueado');

/* ---------- Menú en celular ---------- */
const botonMenu = document.querySelector('.menu-btn');
const menu = document.querySelector('.menu');

botonMenu.addEventListener('click', () => menu.classList.toggle('abierto'));
menu.querySelectorAll('a').forEach(enlace =>
  enlace.addEventListener('click', () => menu.classList.remove('abierto'))
);

/* ---------- Filtros de la galería ---------- */
const botones = document.querySelectorAll('.filtro');
const obras = document.querySelectorAll('.obra');

function filtrar(categoria) {
  botones.forEach(b => b.classList.toggle('activo', b.dataset.filtro === categoria));

  let n = 0;
  obras.forEach(obra => {
    const ocultar = categoria !== 'todo' && obra.dataset.categoria !== categoria;
    obra.classList.toggle('oculto', ocultar);

    if (!ocultar) {
      obra.classList.remove('reaparece');
      void obra.offsetWidth;
      obra.style.animationDelay = (n * 0.1) + 's';
      obra.classList.add('reaparece');
      n++;
    }
  });
}

botones.forEach(boton => boton.addEventListener('click', () => filtrar(boton.dataset.filtro)));
document.querySelectorAll('.enlace-filtro').forEach(enlace =>
  enlace.addEventListener('click', () => filtrar(enlace.dataset.ir))
);

/* ---------- Visor de imágenes (zoom) ---------- */
const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox.querySelector('img');

document.querySelectorAll('img.zoom').forEach(img => {
  img.addEventListener('click', () => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add('abierto');
  });
});

lightbox.addEventListener('click', () => lightbox.classList.remove('abierto'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') lightbox.classList.remove('abierto');
});

/* ---------- Letras animadas ---------- */
function separarLetras(el) {
  const texto = el.textContent.trim();
  el.setAttribute('aria-label', texto);
  el.textContent = '';

  let i = 0;
  const palabras = texto.split(' ');
  palabras.forEach((palabra, n) => {
    const contenedor = document.createElement('span');
    contenedor.className = 'palabra';
    contenedor.setAttribute('aria-hidden', 'true');

    [...palabra].forEach(caracter => {
      const letra = document.createElement('span');
      letra.className = 'letra';
      letra.style.setProperty('--i', i++);
      letra.textContent = caracter;
      contenedor.appendChild(letra);
    });

    el.appendChild(contenedor);
    if (n < palabras.length - 1) el.appendChild(document.createTextNode(' '));
  });
  el.classList.add('letras');
}

const hero = document.querySelector('.hero');
const tituloHero = document.querySelector('.hero h1');
const nombreEntrada = document.querySelector('.entrada-nombre');

separarLetras(tituloHero);
separarLetras(nombreEntrada);
document.querySelectorAll('.seccion h2').forEach(separarLetras);

setTimeout(() => nombreEntrada.classList.add('visible'), 400);

/* ---------- Aparición suave al hacer scroll ---------- */
const aparecen = document.querySelectorAll(
  '.seccion > *:not(.calco), .obra, .sticker, .servicio, .paso, .pregunta, .red'
);
aparecen.forEach(el => el.classList.add('aparece'));

const observador = new IntersectionObserver(entradas => {
  entradas.forEach(entrada => {
    if (!entrada.isIntersecting) return;
    const el = entrada.target;

    // las tarjetas de una misma fila aparecen una tras otra
    if (!el.parentElement.classList.contains('seccion')) {
      const pos = [...el.parentElement.children].indexOf(el);
      el.style.transitionDelay = (pos * 0.12) + 's';
      setTimeout(() => { el.style.transitionDelay = ''; }, 1500 + pos * 120);
    }

    el.classList.add('visible');
    observador.unobserve(el);
  });
}, { threshold: 0.1 });

aparecen.forEach(el => observador.observe(el));
document.querySelectorAll('.calco:not(.hero .calco)').forEach(el => observador.observe(el));

/* ---------- Pantalla de entrada (cortinas) ---------- */
const entrada = document.getElementById('entrada');

function entrar(conMusica) {
  if (conMusica) iniciarMusica();
  entrada.classList.add('abierto');
  document.body.classList.remove('bloqueado');

  setTimeout(() => {
    hero.classList.add('listo');
    tituloHero.classList.add('visible');
    hero.querySelectorAll('.calco').forEach(el => observador.observe(el));
  }, 700);

  setTimeout(() => entrada.remove(), 2000);
}

document.getElementById('entrarConMusica').addEventListener('click', () => entrar(true));
document.getElementById('entrarSilencio').addEventListener('click', () => entrar(false));
document.getElementById('entrarConMusica').focus({ preventScroll: true });

/* ---------- Inclinación 3D de las tarjetas ---------- */
obras.forEach(obra => {
  const marco = obra.querySelector('.marco');

  obra.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const caja = marco.getBoundingClientRect();
    const x = (e.clientX - caja.left) / caja.width - 0.5;
    const y = (e.clientY - caja.top) / caja.height - 0.5;
    marco.style.setProperty('--rx', (-y * 8) + 'deg');
    marco.style.setProperty('--ry', (x * 10) + 'deg');
  });

  obra.addEventListener('pointerleave', () => {
    marco.style.setProperty('--rx', '0deg');
    marco.style.setProperty('--ry', '0deg');
  });
});

/* ---------- Calcomanías que se pueden arrastrar ---------- */
document.querySelectorAll('.calco').forEach(calco => {
  let activo = false;
  let dx = 0, dy = 0;

  calco.addEventListener('pointerdown', e => {
    activo = true;
    calco.setPointerCapture(e.pointerId);
    const caja = calco.getBoundingClientRect();
    dx = e.clientX - caja.left;
    dy = e.clientY - caja.top;
    calco.classList.add('arrastrando');
  });

  calco.addEventListener('pointermove', e => {
    if (!activo) return;
    const padre = calco.offsetParent.getBoundingClientRect();
    calco.style.right = 'auto';
    calco.style.left = (e.clientX - padre.left - dx) + 'px';
    calco.style.top = (e.clientY - padre.top - dy) + 'px';
  });

  const soltar = () => {
    activo = false;
    calco.classList.remove('arrastrando');
  };
  calco.addEventListener('pointerup', soltar);
  calco.addEventListener('pointercancel', soltar);
});

/* ---------- Cinta dorada (se duplica para que sea infinita) ---------- */
const pista = document.querySelector('.cinta-pista');
pista.innerHTML += pista.innerHTML;

/* ---------- Preguntas frecuentes: solo una abierta a la vez ---------- */
const preguntas = document.querySelectorAll('.pregunta');
preguntas.forEach(pregunta => {
  pregunta.addEventListener('toggle', () => {
    if (!pregunta.open) return;
    preguntas.forEach(otra => { if (otra !== pregunta) otra.open = false; });
  });
});

/* ---------- Barra de progreso al hacer scroll ---------- */
const barra = document.getElementById('progreso');
function actualizarBarra() {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  const avance = total > 0 ? (window.scrollY / total) * 100 : 0;
  barra.style.width = avance + '%';
}
window.addEventListener('scroll', actualizarBarra, { passive: true });
actualizarBarra();

/* ---------- Polvo dorado y chispas (canvas) ---------- */
const lienzo = document.getElementById('polvo');
const ctx = lienzo.getContext('2d');
const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function ajustar() {
  lienzo.width = window.innerWidth;
  lienzo.height = window.innerHeight;
}
ajustar();
window.addEventListener('resize', ajustar);

const motas = Array.from({ length: 50 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight,
  r: Math.random() * 2 + 0.8,
  v: Math.random() * 0.4 + 0.15,
  fase: Math.random() * Math.PI * 2
}));

const chispas = [];

window.addEventListener('pointermove', e => {
  if (reducirMovimiento || e.pointerType === 'touch') return;
  if (Math.random() < 0.5) {
    chispas.push({
      x: e.clientX,
      y: e.clientY,
      vx: (Math.random() - 0.5) * 1.2,
      vy: Math.random() * 1 + 0.3,
      vida: 1,
      tam: Math.random() * 10 + 8
    });
  }
});

function dibujar(t) {
  ctx.clearRect(0, 0, lienzo.width, lienzo.height);

  motas.forEach(m => {
    m.y += m.v;
    m.x += Math.sin(m.y / 40) * 0.3;
    if (m.y > lienzo.height) { m.y = -5; m.x = Math.random() * lienzo.width; }
    const brillo = 0.45 + 0.35 * Math.sin(t / 600 + m.fase);
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(236, 212, 143, ${brillo})`;
    ctx.fill();
  });

  for (let i = chispas.length - 1; i >= 0; i--) {
    const c = chispas[i];
    c.x += c.vx;
    c.y += c.vy;
    c.vida -= 0.02;
    if (c.vida <= 0) { chispas.splice(i, 1); continue; }
    ctx.globalAlpha = c.vida;
    ctx.fillStyle = '#ecd48f';
    ctx.font = `${c.tam}px serif`;
    ctx.fillText('✦', c.x, c.y);
    ctx.globalAlpha = 1;
  }

  requestAnimationFrame(dibujar);
}

if (!reducirMovimiento) requestAnimationFrame(dibujar);

/* =====================================================
   MÚSICA DE FONDO (Army Dreamers)
   ===================================================== */
const pistaAudio = new Audio('musica.mp3/musica.mp3.mpeg');
pistaAudio.loop = true;
pistaAudio.volume = 0.6;

const botonSonido = document.getElementById('sonido');
let sonando = false;

function actualizarBoton() {
  if (!botonSonido) return;
  botonSonido.classList.toggle('activo', sonando);
  botonSonido.setAttribute('aria-pressed', sonando ? 'true' : 'false');
}

function iniciarMusica() {
  pistaAudio.play().then(() => {
    sonando = true;
    actualizarBoton();
  }).catch(err => {
    console.error("Error al reproducir audio:", err);
    alert("No se pudo cargar el archivo de audio. Revisa que esté dentro de la carpeta musica.mp3");
  });
}

function pausarMusica() {
  pistaAudio.pause();
  sonando = false;
  actualizarBoton();
}

if (botonSonido) {
  botonSonido.addEventListener('click', () => {
    if (sonando) pausarMusica(); else iniciarMusica();
  });
}

document.addEventListener('visibilitychange', () => {
  if (!sonando) return;
  if (document.hidden) pistaAudio.pause(); else pistaAudio.play();
});

const elAnio = document.getElementById('anio');
if (elAnio) elAnio.textContent = new Date().getFullYear();
