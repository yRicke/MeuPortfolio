function iniciarTinta(canvas) {
  const contexto = canvas.getContext('2d');
  if (!contexto || !window.ResizeObserver || !window.IntersectionObserver) return;

  const secao = canvas.parentElement;
  const reduzirMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  let largura, altura, imagem, fundo, tinta, proxima, vx, vy;
  let anterior, quadro, ultimaInteracao, ultimoQuadro;
  let visivel = false;

  // Um veio de tinta dobrado pela corrente, com bordas de espessuras diferentes.
  function veio(x, y, giro) {
    x += 0.05 * Math.sin(14 * y + giro) + 0.014 * Math.sin(30 * y);
    y += 0.045 * Math.sin(16 * x - giro) + 0.014 * Math.cos(31 * x);
    const angulo = giro * Math.exp(-13 * (x * x + y * y));
    const u = x * Math.cos(angulo) - y * Math.sin(angulo);
    const v = x * Math.sin(angulo) + y * Math.cos(angulo);
    const d = v + 0.06 * Math.sin(10 * u) - 0.09 + 0.01 * Math.cos(28 * u);
    const espessura = 0.025 + 0.016 * Math.cos(16 * u);
    return Math.exp(-6 * u * u) * (
      0.55 * Math.exp(-((d / espessura) ** 2)) +
      0.16 * Math.exp(-90 * d * d) +
      0.25 * Math.exp(-2000 * (d - 0.06) ** 2)
    );
  }

  function desenhar() {
    for (let i = 0; i < tinta.length; i++) {
      imagem.data[4 * i + 3] = 255 * tinta[i];
    }
    contexto.putImageData(imagem, 0, 0);
  }

  function repousar() {
    cancelAnimationFrame(quadro);
    quadro = anterior = null;
    tinta.set(fundo);
    vx.fill(0);
    vy.fill(0);
    desenhar();
  }

  function ajustar() {
    // A simulação independe da densidade de pixels do dispositivo.
    const escala = Math.min(0.35, 380 / Math.max(secao.clientWidth, secao.clientHeight));
    const novaLargura = Math.max(2, Math.round(secao.clientWidth * escala));
    const novaAltura = Math.max(2, Math.round(secao.clientHeight * escala));
    if (largura === novaLargura && altura === novaAltura) return;
    largura = canvas.width = novaLargura;
    altura = canvas.height = novaAltura;
    imagem = contexto.createImageData(largura, altura);
    fundo = new Float32Array(largura * altura);
    tinta = new Float32Array(fundo.length);
    proxima = new Float32Array(fundo.length);
    vx = new Float32Array(fundo.length);
    vy = new Float32Array(fundo.length);
    const tamanho = Math.min(largura, altura);
    for (let i = 0; i < fundo.length; i++) {
      const x = i % largura;
      const y = Math.floor(i / largura);
      fundo[i] = veio((x - 0.83 * largura) / tamanho, (y - 0.16 * altura) / tamanho, 5.8)
        + veio((0.19 * largura - x) / tamanho, (0.86 * altura - y) / tamanho, -4.1);
      imagem.data[4 * i] = 100;
      imagem.data[4 * i + 1] = 58;
      imagem.data[4 * i + 2] = 140;
    }
    repousar();
  }

  function animar(agora) {
    const intervalo = agora - ultimoQuadro;
    if (agora - ultimaInteracao > 5400) return repousar();
    quadro = requestAnimationFrame(animar);
    if (intervalo < 1000 / 50) return;
    ultimoQuadro = agora;
    const passo = Math.min(2, intervalo / 30);
    const atrito = 0.94 ** passo;
    const mistura = 0.97 ** passo;

    // Segue a corrente de volta e interpola entre os quatro pontos de origem.
    for (let y = 0, i = 0; y < altura; y++) {
      for (let x = 0; x < largura; x++, i++) {
        const px = Math.max(0, Math.min(largura - 1.001, x - vx[i] * passo));
        const py = Math.max(0, Math.min(altura - 1.001, y - vy[i] * passo));
        const j = Math.floor(py) * largura + Math.floor(px);
        const fx = px - Math.floor(px);
        const fy = py - Math.floor(py);
        const a = tinta[j] * (1 - fx) + tinta[j + 1] * fx;
        const b = tinta[j + largura] * (1 - fx) + tinta[j + largura + 1] * fx;
        proxima[i] = (a * (1 - fy) + b * fy) * mistura + fundo[i] * (1 - mistura);
        vx[i] *= atrito;
        vy[i] *= atrito;
      }
    }
    [tinta, proxima] = [proxima, tinta];
    desenhar();
  }

  function agitar(cx, cy, dx, dy, gota) {
    const raio = Math.max(13, Math.min(largura, altura) * 0.08);
    const limite = 2.5 * raio;
    const fimX = Math.min(largura, cx + limite);
    const fimY = Math.min(altura, cy + limite);
    for (let y = Math.max(0, Math.floor(cy - limite)); y < fimY; y++) {
      for (let x = Math.max(0, Math.floor(cx - limite)); x < fimX; x++) {
        const i = y * largura + x;
        const u = (x - cx) / raio;
        const v = (y - cy) / raio;
        const r2 = u * u + v * v;
        const peso = Math.exp(-r2);
        // Dois redemoinhos em sentidos opostos enrolam a tinta nas laterais do gesto.
        const giro = 2 * (dx * v - dy * u) + (gota ? raio * 0.2 : 0);
        vx[i] += peso * (dx - giro * v);
        vy[i] += peso * (dy + giro * u);
        const carga = gota ? 1.7 * Math.exp(-6 * r2) : 0.32 * Math.exp(-22 * r2);
        tinta[i] = Math.min(1.4, tinta[i] + carga);
      }
    }
  }

  function interagir(evento) {
    if (!visivel || !tinta || reduzirMovimento.matches || !evento.isPrimary) return;
    // A rolagem nativa cancela o ponteiro antes do pointerup.
    const toque = evento.pointerType === 'touch';
    if (toque && evento.type !== 'pointerup') return;
    if (!toque && evento.type === 'pointerup') return;
    const area = secao.getBoundingClientRect();
    const x = (evento.clientX - area.left) * largura / area.width;
    const y = (evento.clientY - area.top) * altura / area.height;
    const agora = performance.now();
    if (toque || evento.type === 'pointerdown') {
      agitar(x, y, 0.35, -0.65, true);
    } else if (anterior && agora - anterior.tempo < 150) {
      const dx = x - anterior.x;
      const dy = y - anterior.y;
      const distancia = Math.hypot(dx, dy);
      if (distancia < 1) return;
      const passos = Math.min(16, Math.ceil(distancia / 4));
      for (let i = 1; i <= passos; i++) {
        agitar(anterior.x + dx * i / passos, anterior.y + dy * i / passos,
          dx * 0.13 / passos, dy * 0.13 / passos, false);
      }
    } else {
      anterior = { x, y, tempo: agora };
      return;
    }
    anterior = { x, y, tempo: agora };
    ultimaInteracao = agora;
    if (!quadro) {
      ultimoQuadro = agora - 30;
      quadro = requestAnimationFrame(animar);
    }
  }

  const tamanho = new ResizeObserver(ajustar);
  new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    if (visivel) {
      tamanho.observe(secao);
    } else {
      tamanho.disconnect();
      if (quadro) repousar();
    }
  }).observe(secao);
  secao.addEventListener('pointermove', interagir, { passive: true });
  secao.addEventListener('pointerdown', interagir, { passive: true });
  secao.addEventListener('pointerup', interagir, { passive: true });
  secao.addEventListener('pointerleave', () => { anterior = null; });
  reduzirMovimento.addEventListener('change', () => { if (quadro) repousar(); });
}

document.querySelectorAll('.bio-ink').forEach(iniciarTinta);
