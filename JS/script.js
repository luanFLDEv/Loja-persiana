/* ==========================================================================
   Persianas Lua — Interactive UI & WhatsApp Quote Flows
   ========================================================================== */

const WHATSAPP_PHONE = '5511998717330';

function openWhatsApp(message) {
  const url = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

/* Direct service actions (kept backward-compatible with previous names) */
function orcamento(assunto) {
  const msg = assunto
    ? `Olá! Gostaria de solicitar um orçamento para ${assunto}.`
    : 'Olá! Gostaria de solicitar um orçamento com a Persianas Lua.';
  openWhatsApp(msg);
}

function agendarPedidoInstalacaoPersiana() {
  openWhatsApp('Olá! Gostaria de agendar uma instalação de cortinas ou persianas.');
}

function agendarPedidoLixamento() {
  openWhatsApp('Olá! Gostaria de agendar o serviço de lixamento de piso e aplicação de Bona.');
}

function agendarPedidoInstalacaoPisolo() {
  openWhatsApp('Olá! Gostaria de agendar a instalação de piso laminado ou vinílico.');
}

/* Unified quote form handler */
function enviarPedido(event) {
  if (event) event.preventDefault();

  const form = event ? event.target.closest('form') : document.querySelector('[data-quote-form]');
  if (!form) return;

  const feedback = form.querySelector('.form-feedback');
  const requiredFields = form.querySelectorAll('[required]');
  let valid = true;

  requiredFields.forEach((field) => {
    const isEmpty = !field.value.trim();
    field.classList.toggle('is-invalid', isEmpty);
    if (isEmpty) valid = false;
  });

  if (!valid) {
    if (feedback) {
      feedback.textContent = 'Por favor, preencha os campos obrigatórios destacados para montar seu orçamento.';
      feedback.className = 'form-feedback is-error';
    }
    return;
  }

  const categoria = form.dataset.category || 'produto';
  const tipo = form.querySelector('#tipo')?.value.trim();
  const acabamento = form.querySelector('#acabamento')?.value.trim();
  const cor = form.querySelector('#cor')?.value.trim();
  const largura = form.querySelector('#largura')?.value.trim();
  const altura = form.querySelector('#altura')?.value.trim();
  const area = form.querySelector('#area')?.value.trim();
  const ambiente = form.querySelector('#ambiente')?.value.trim();
  const observacoes = form.querySelector('#observacoes')?.value.trim();

  const linhas = [`Olá! Gostaria de um orçamento de *${categoria}*:`];
  if (tipo) linhas.push(`• Modelo: ${tipo}`);
  if (acabamento) linhas.push(`• Tecido/Acabamento: ${acabamento}`);
  if (cor) linhas.push(`• Cor desejada: ${cor}`);
  if (largura || altura) {
    linhas.push(`• Medidas aproximadas: ${largura || '—'} (largura) x ${altura || '—'} (altura)`);
  }
  if (area) linhas.push(`• Metragem aproximada: ${area}`);
  if (ambiente) linhas.push(`• Ambiente: ${ambiente}`);
  if (observacoes) linhas.push(`• Observações: ${observacoes}`);

  if (feedback) {
    feedback.textContent = 'Tudo certo! Abrindo o WhatsApp com os dados do seu orçamento...';
    feedback.className = 'form-feedback is-success';
  }

  openWhatsApp(linhas.join('\n'));
}

/* Pre-select a product card model into the quote form */
function selecionarModelo(modelo) {
  const select = document.getElementById('tipo');
  const target = document.getElementById('orcamento') || document.getElementById('pedido');

  if (select) {
    const match = Array.from(select.options).find(
      (opt) => opt.value.toLowerCase() === modelo.toLowerCase() || opt.text.toLowerCase() === modelo.toLowerCase()
    );
    if (match) {
      select.value = match.value;
    }
  }

  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const card = target.querySelector('.quote-card');
    if (card) {
      card.classList.add('is-highlighted');
      setTimeout(() => card.classList.remove('is-highlighted'), 1600);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  /* Sticky header elevation */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Mobile navigation drawer */
  const navToggle = document.querySelector('.nav-toggle');
  const navMobile = document.querySelector('.nav-mobile');
  if (navToggle && navMobile) {
    navToggle.addEventListener('click', () => {
      const open = navMobile.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    navMobile.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navMobile.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* Quote form bindings */
  document.querySelectorAll('[data-quote-form]').forEach((form) => {
    form.addEventListener('submit', enviarPedido);
    form.querySelectorAll('.form-control').forEach((input) => {
      input.addEventListener('input', () => input.classList.remove('is-invalid'));
    });
  });

  /* Model pre-selection buttons */
  document.querySelectorAll('[data-select-model]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selecionarModelo(btn.dataset.selectModel);
    });
  });

  /* Subtle scroll reveal */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* Gallery Lightbox */
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lbImg = lightbox.querySelector('img');
    const lbCaption = lightbox.querySelector('.lightbox-caption');
    const lbClose = lightbox.querySelector('.lightbox-close');

    const closeLightbox = () => {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        lbImg.src = trigger.dataset.lightboxSrc;
        lbImg.alt = trigger.dataset.lightboxCaption || 'Projeto Persianas Lua';
        lbCaption.textContent = trigger.dataset.lightboxCaption || '';
        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      });
    });

    lbClose?.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }
});
