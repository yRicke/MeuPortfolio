document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('[data-site-nav]');
  const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const atualizarNav = () => {
    nav?.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  atualizarNav();
  window.addEventListener('scroll', atualizarNav, { passive: true });

  document.querySelectorAll('[data-image-frame]').forEach((moldura) => {
    const imagem = moldura.querySelector('[data-project-image]');
    if (!imagem) {
      moldura.classList.add('is-missing');
      return;
    }

    const mostrarFallback = () => moldura.classList.add('is-missing');
    const mostrarImagem = () => moldura.classList.remove('is-missing');
    imagem.addEventListener('error', mostrarFallback);
    imagem.addEventListener('load', mostrarImagem);

    if (imagem.complete) {
      imagem.naturalWidth ? mostrarImagem() : mostrarFallback();
    }
  });

  iniciarCarrosselProjeto({ movimentoReduzido });

  if (document.querySelector('[data-project-detail]')) {
    nav?.querySelector('[data-nav-link="projetos"]')?.setAttribute('aria-current', 'location');
  }

  if (!movimentoReduzido && window.IntersectionObserver) {
    const revelacao = new IntersectionObserver((entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        revelacao.unobserve(entrada.target);
        entrada.target.animate([
          { opacity: 0, transform: 'translateY(28px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 720, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
    });
    document.querySelectorAll('[data-reveal]').forEach((item) => revelacao.observe(item));
  }
});

function iniciarCarrosselProjeto({ movimentoReduzido }) {
  const carrossel = document.querySelector('[data-project-carousel]');
  const slides = Array.from(carrossel?.querySelectorAll('[data-project-slide]') || []);
  const anterior = carrossel?.querySelector('[data-project-carousel-previous]');
  const proximo = carrossel?.querySelector('[data-project-carousel-next]');
  const contador = carrossel?.querySelector('[data-project-carousel-current]');
  const ampliar = carrossel?.querySelector('[data-project-image-link]');

  if (!carrossel || slides.length < 2 || !anterior || !proximo) {
    return;
  }

  let indiceAtual = 0;
  let ponteiroAtivo = null;
  let origemX = 0;
  let origemY = 0;
  let deslocamentoX = 0;
  let arrasteHorizontal = false;

  carrossel.classList.add('is-draggable');

  const atualizarContador = () => {
    if (contador) {
      contador.textContent = String(indiceAtual + 1).padStart(2, '0');
    }
    const imagem = slides[indiceAtual].querySelector('[data-project-image]');
    if (ampliar && imagem) ampliar.setAttribute('href', imagem.getAttribute('src'));
  };

  const navegar = (direcao) => {
    const proximoIndice = (indiceAtual + direcao + slides.length) % slides.length;
    const slideAtual = slides[indiceAtual];
    const slideSeguinte = slides[proximoIndice];

    indiceAtual = proximoIndice;
    atualizarContador();
    slideAtual.setAttribute('aria-hidden', 'true');
    slideSeguinte.setAttribute('aria-hidden', 'false');

    slideAtual.classList.remove('is-active');
    slideSeguinte.classList.add('is-active');
    if (!movimentoReduzido && slideSeguinte.animate) {
      slideSeguinte.animate([
        { transform: `translateX(${direcao * 10}%)`, opacity: 0 },
        { transform: 'translateX(0)', opacity: 1 },
      ], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  };

  anterior.addEventListener('click', () => navegar(-1));
  proximo.addEventListener('click', () => navegar(1));
  carrossel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      navegar(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      navegar(1);
    }
  });

  carrossel.addEventListener('dragstart', (event) => event.preventDefault());
  carrossel.addEventListener('pointerdown', (event) => {
    const iniciouEmControle = event.target.closest('button, a');
    const botaoInvalido = event.pointerType === 'mouse' && event.button !== 0;

    if (iniciouEmControle || botaoInvalido) {
      return;
    }

    ponteiroAtivo = event.pointerId;
    origemX = event.clientX;
    origemY = event.clientY;
    deslocamentoX = 0;
    arrasteHorizontal = false;
  });

  carrossel.addEventListener('pointermove', (event) => {
    if (event.pointerId !== ponteiroAtivo) {
      return;
    }

    const distanciaX = event.clientX - origemX;
    const distanciaY = event.clientY - origemY;

    if (!arrasteHorizontal) {
      if (Math.abs(distanciaX) < 10 && Math.abs(distanciaY) < 10) {
        return;
      }

      if (Math.abs(distanciaY) >= Math.abs(distanciaX)) {
        ponteiroAtivo = null;
        return;
      }

      arrasteHorizontal = true;
      carrossel.classList.add('is-dragging');
      carrossel.setPointerCapture(event.pointerId);
    }

    event.preventDefault();
    deslocamentoX = distanciaX;
    if (!movimentoReduzido) {
      slides[indiceAtual].style.transform = `translateX(${deslocamentoX * 0.22}px)`;
    }
  });

  const finalizarArraste = (event, permitirNavegacao) => {
    if (event.pointerId !== ponteiroAtivo) {
      return;
    }

    const slideAtual = slides[indiceAtual];
    const limite = Math.min(90, carrossel.clientWidth * 0.14);
    const deveNavegar = (
      permitirNavegacao
      && arrasteHorizontal
      && Math.abs(deslocamentoX) >= limite
    );

    if (carrossel.hasPointerCapture(event.pointerId)) {
      carrossel.releasePointerCapture(event.pointerId);
    }

    carrossel.classList.remove('is-dragging');
    ponteiroAtivo = null;
    arrasteHorizontal = false;

    slideAtual.style.removeProperty('transform');
    if (deveNavegar) navegar(deslocamentoX < 0 ? 1 : -1);
    deslocamentoX = 0;
  };

  carrossel.addEventListener('pointerup', (event) => {
    finalizarArraste(event, true);
  });
  carrossel.addEventListener('pointercancel', (event) => {
    finalizarArraste(event, false);
  });
}
