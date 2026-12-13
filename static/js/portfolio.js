const reduzirMovimento = matchMedia('(prefers-reduced-motion: reduce)');

function estabilizarAlturaMovel() {
  if (!matchMedia('(pointer: coarse)').matches) return;
  const principal = document.querySelector('.site-main');
  let largura;

  // No celular, mostrar ou ocultar as barras pode alterar até o valor de 100svh.
  // Só refazemos a medida ao girar o aparelho ou redimensionar a largura da janela.
  function medir() {
    if (largura === window.innerWidth) return;
    const altura = getComputedStyle(principal).minHeight;
    // O WebKit pode iniciar o primeiro layout com a área visível zerada.
    if (!(parseFloat(altura) > 0)) return;
    largura = window.innerWidth;
    document.body.style.setProperty('--altura-tela', altura);
  }

  requestAnimationFrame(medir);
  window.addEventListener('pageshow', medir);
  window.addEventListener('resize', medir);
}

function iniciarCeu(capa) {
  const ceu = capa.querySelector('.sky');
  const contexto = ceu.getContext('2d');
  if (!contexto) return;
  // Reserve espaço para o raio máximo de cada estrela iluminada.
  const margem = 3;
  const estrelas = Array.from({ length: 120 }, () => ({
    x: Math.random(),
    y: Math.random(),
    brilho: Math.random() * 0.65 + 0.18,
  }));
  let largura;
  let altura;
  let quadro;

  // O céu fica parado em repouso. O ponteiro une as estrelas próximas.
  function desenhar(x, y) {
    contexto.clearRect(0, 0, largura, altura);
    const alcance = Math.min(180, largura * 0.2);
    for (const estrela of estrelas) {
      const px = margem + estrela.x * (largura - 2 * margem);
      const py = margem + estrela.y * (altura - 2 * margem);
      const distancia = x === undefined ? alcance : Math.hypot(px - x, py - y);
      const luz = Math.max(0, 1 - distancia / alcance);
      if (luz > 0) {
        contexto.globalAlpha = luz * 0.5;
        contexto.beginPath();
        contexto.moveTo(x, y);
        contexto.lineTo(px, py);
        contexto.stroke();
      }
      contexto.globalAlpha = Math.min(1, estrela.brilho + luz);
      contexto.beginPath();
      contexto.arc(px, py, estrela.brilho + luz * 1.5, 0, 2 * Math.PI);
      contexto.fill();
    }
  }

  function ajustarCeu() {
    const escala = Math.min(2, window.devicePixelRatio);
    // A barra do navegador pode mudar a janela sem alterar o tamanho do céu.
    if (largura === ceu.clientWidth && altura === ceu.clientHeight) return;
    largura = ceu.clientWidth;
    altura = ceu.clientHeight;
    ceu.width = largura * escala;
    ceu.height = altura * escala;
    contexto.scale(escala, escala);
    contexto.fillStyle = getComputedStyle(capa).color;
    contexto.strokeStyle = contexto.fillStyle;
    contexto.lineWidth = 0.7;
    desenhar();
  }

  function iluminar(evento) {
    if (reduzirMovimento.matches || evento.pointerType === 'touch') return;
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(() => {
      if (evento.pageY >= altura) desenhar();
      else desenhar(evento.clientX, evento.pageY);
    });
  }

  ajustarCeu();
  window.addEventListener('resize', ajustarCeu);
  capa.addEventListener('pointerdown', iluminar);
  capa.addEventListener('pointermove', iluminar);
  capa.addEventListener('pointerleave', (evento) => {
    if (evento.pointerType === 'touch') return;
    cancelAnimationFrame(quadro);
    desenhar();
  });
}

function iniciarPaisagem() {
  const capa = document.querySelector('.summit');
  const titulo = capa.querySelector('.summit-title');
  const paralaxe = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const secoes = Array.from(document.querySelectorAll('.portfolio-section'));
  const links = document.querySelectorAll('[data-nav-link]');
  const relogio = document.querySelector('[data-clock]');
  const horario = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    timeStyle: 'medium',
  });

  function marcarHora() {
    relogio.textContent = horario.format(new Date());
  }

  marcarHora();
  setInterval(marcarHora, 1000);

  iniciarCeu(capa);

  let atual;
  function acompanharRolagem() {
    const limite = (paralaxe.matches ? window.innerHeight : capa.offsetHeight) * 0.4;
    const ativa = secoes.find((secao) => secao.getBoundingClientRect().bottom > limite);
    if (ativa !== atual) {
      atual = ativa;
      for (const link of links) {
        if (link.dataset.navLink === ativa?.id) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }
    if (paralaxe.matches && window.scrollY < capa.offsetHeight) {
      titulo.style.setProperty('--descent', Math.max(0, window.scrollY) * 0.4 + 'px');
    }
  }

  acompanharRolagem();
  window.addEventListener('scroll', acompanharRolagem, { passive: true });
  window.addEventListener('resize', acompanharRolagem);
  paralaxe.addEventListener('change', () => {
    titulo.style.removeProperty('--descent');
    acompanharRolagem();
  });
}

function iniciarCatalogo(catalogo) {
  const obras = Array.from(catalogo.querySelectorAll('[data-project-card]'));
  const trilho = catalogo.querySelector('.collection');
  const modos = document.querySelector('.mode');
  const legenda = catalogo.querySelector('.gallery-caption');
  const linkAtual = legenda.querySelector('[data-selected-link]');
  const nome = legenda.querySelector('[data-selected-title]');
  const contador = legenda.querySelector('[data-position]');
  const total = obras.length;
  const parametros = new URLSearchParams(location.search);
  const idInicial = history.state?.projeto || parametros.get('projeto') || catalogo.dataset.featured;
  let indice = Math.max(0, obras.findIndex((obra) => obra.dataset.projectCard === idInicial));
  let galeria = history.state?.modo !== 'lista';
  let posicao = indice;
  let destino = indice;
  let quadro;
  let arraste;

  function guardarSelecao() {
    const projeto = obras[indice].dataset.projectCard;
    const endereco = new URL(location.href);
    if (endereco.searchParams.has('projeto')) endereco.searchParams.set('projeto', projeto);
    history.replaceState({
      ...history.state,
      projeto,
      modo: galeria ? 'galeria' : 'lista',
    }, '', endereco);
  }

  // O arco tem cinco posições visíveis. Coleções menores preservam as duas extremidades.
  function distanciaNoArco(distancia) {
    if (total <= 5) return distancia;
    return distancia - Math.round(distancia / total) * total;
  }

  function desenhar() {
    obras.forEach((obra, i) => {
      const distancia = distanciaNoArco(i - posicao);
      const afastamento = Math.abs(distancia);
      const visivel = afastamento < 3;
      obra.classList.toggle('is-visible', visivel);
      if (!visivel) return;
      const lado = Math.sign(distancia);
      const angulo = Math.min(afastamento, 1.6) * 26;
      obra.style.setProperty('--x', (distancia * 105) + '%');
      obra.style.setProperty('--z', (-afastamento * 225) + 'px');
      obra.style.setProperty('--angle', (-lado * angulo) + 'deg');
      obra.style.zIndex = Math.round(300 - afastamento * 100);
      obra.style.setProperty('--shade', Math.min(1, afastamento / 3));
      obra.style.opacity = Math.min(1, 3 - afastamento);
    });
  }

  function atualizarLegenda() {
    const selecionada = obras[indice];
    linkAtual.href = selecionada.querySelector('.work-link').href;
    nome.textContent = selecionada.querySelector('h3').textContent;
    contador.textContent = String(indice + 1).padStart(2, '0');
    obras.forEach((obra, i) => {
      obra.classList.toggle('is-current', i === indice);
      obra.querySelector('.work-link').inert = galeria && i !== indice;
    });
  }

  function selecionar(novoDestino) {
    cancelAnimationFrame(quadro);
    destino = novoDestino;
    indice = ((destino % total) + total) % total;
    if (total <= 5) destino = indice;
    const moverFoco = trilho.contains(document.activeElement);
    atualizarLegenda();
    if (moverFoco) {
      obras[indice].classList.add('is-visible');
      obras[indice].querySelector('.work-link').focus({ preventScroll: true });
    }
    guardarSelecao();

    const inicio = performance.now();
    const origem = posicao;
    function animar(agora) {
      const tempo = reduzirMovimento.matches ? 1 : Math.max(0, Math.min(1, (agora - inicio) / 540));
      posicao = destino + (origem - destino) * (1 - tempo) ** 4;
      desenhar();
      if (tempo < 1) quadro = requestAnimationFrame(animar);
    }
    animar(inicio);
  }

  function mostrarModo() {
    catalogo.classList.toggle('is-gallery', galeria);
    legenda.hidden = !galeria;
    modos.hidden = false;
    for (const botao of modos.querySelectorAll('button')) {
      botao.setAttribute('aria-pressed', String(galeria === (botao.dataset.mode === 'galeria')));
    }
    cancelarArraste();
    atualizarLegenda();
    if (galeria) {
      desenhar();
    } else {
      obras.forEach((obra) => obra.removeAttribute('style'));
    }
  }

  modos.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button');
    if (!botao) return;
    galeria = botao.dataset.mode === 'galeria';
    mostrarModo();
    guardarSelecao();
  });

  catalogo.querySelectorAll('[data-step]').forEach((botao) => {
    botao.addEventListener('click', () => selecionar(destino + Number(botao.dataset.step)));
  });

  catalogo.addEventListener('keydown', (evento) => {
    if (!galeria || total < 2 || evento.altKey || evento.metaKey || evento.ctrlKey) return;
    if (evento.key === 'ArrowLeft' || evento.key === 'ArrowRight') {
      evento.preventDefault();
      selecionar(destino + (evento.key === 'ArrowRight' ? 1 : -1));
    }
  });

  trilho.addEventListener('click', (evento) => {
    const obra = evento.target.closest('[data-project-card]');
    if (!obra) return;
    const alvo = obras.indexOf(obra);
    if (!galeria) {
      indice = alvo;
      posicao = alvo;
      destino = alvo;
      guardarSelecao();
    } else if (alvo !== indice) {
      evento.preventDefault();
      selecionar(destino + distanciaNoArco(alvo - indice));
    }
  });

  function cancelarArraste() {
    cancelAnimationFrame(quadro);
    arraste = null;
    posicao = destino;
    catalogo.classList.remove('is-dragging');
  }

  trilho.addEventListener('dragstart', (evento) => {
    if (galeria) evento.preventDefault();
  });

  trilho.addEventListener('pointerdown', (evento) => {
    if (!galeria || total < 2 || evento.button !== 0 || !evento.isPrimary) return;
    arraste = {
      id: evento.pointerId,
      x: evento.clientX,
      y: evento.clientY,
      largura: obras[indice].offsetWidth,
      ativo: false,
    };
  });

  trilho.addEventListener('pointermove', (evento) => {
    if (evento.pointerId !== arraste?.id) return;
    const dx = arraste.x - evento.clientX;
    if (!arraste.ativo) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(arraste.y - evento.clientY)) return;
      arraste.ativo = true;
      cancelAnimationFrame(quadro);
      trilho.setPointerCapture(evento.pointerId);
      catalogo.classList.add('is-dragging');
    }
    if (!reduzirMovimento.matches) {
      posicao = destino + Math.max(-1, Math.min(1, dx / arraste.largura));
      desenhar();
    }
  });

  function soltar(evento) {
    if (evento.pointerId !== arraste?.id) return;
    const gesto = arraste;
    arraste = null;
    catalogo.classList.remove('is-dragging');
    if (!gesto.ativo) return;
    const dx = gesto.x - evento.clientX;
    const trocar = evento.type === 'pointerup' && Math.abs(dx) > gesto.largura * 0.15;
    selecionar(destino + (trocar ? Math.sign(dx) : 0));
  }

  trilho.addEventListener('pointerup', soltar);
  trilho.addEventListener('pointercancel', soltar);
  mostrarModo();
}

function adiarImagens() {
  const areas = document.querySelectorAll('.outside-view');
  if (!window.IntersectionObserver) {
    areas.forEach((area) => area.classList.remove('outside-view'));
    return;
  }
  const observador = new IntersectionObserver((entradas) => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      entrada.target.classList.remove('outside-view');
      observador.unobserve(entrada.target);
    }
  }, { rootMargin: '120px' });
  areas.forEach((area) => observador.observe(area));
}

estabilizarAlturaMovel();
adiarImagens();
iniciarPaisagem();
const catalogo = document.querySelector('[data-catalog]');
if (catalogo) iniciarCatalogo(catalogo);
