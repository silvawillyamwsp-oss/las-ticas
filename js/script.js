(() => {
  // Configurações do Estúdio (troque pelo WhatsApp oficial com DDI + DDD)
  const STUDIO_WHATSAPP = '551146474632';

  // Ano atual no rodapé
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Menu mobile
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('active');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Acordeão de Cuidados Essenciais (em tópicos)
  const accordionHeaders = document.querySelectorAll('.accordion-header');

  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.accordion-item');
      const body = header.nextElementSibling;
      const icon = header.querySelector('.toggle-icon');
      const isExpanded = header.getAttribute('aria-expanded') === 'true';

      accordionHeaders.forEach(otherHeader => {
        if (otherHeader !== header) {
          otherHeader.setAttribute('aria-expanded', 'false');
          otherHeader.closest('.accordion-item')?.classList.remove('active');
          if (otherHeader.nextElementSibling) {
            otherHeader.nextElementSibling.style.maxHeight = null;
          }
          otherHeader.querySelector('.toggle-icon')?.classList.replace('fa-minus', 'fa-plus');
        }
      });

      header.setAttribute('aria-expanded', String(!isExpanded));
      if (!isExpanded) {
        item?.classList.add('active');
        body.style.maxHeight = `${body.scrollHeight}px`;
        icon?.classList.replace('fa-plus', 'fa-minus');
      } else {
        item?.classList.remove('active');
        body.style.maxHeight = null;
        icon?.classList.replace('fa-minus', 'fa-plus');
      }
    });
  });

  // Pré-selecionar serviço nos cards de especialidades
  const serviceSelect = document.getElementById('servico');
  document.querySelectorAll('[data-preset-service]').forEach(link => {
    link.addEventListener('click', () => {
      const preset = link.getAttribute('data-preset-service');
      if (serviceSelect && preset) {
        serviceSelect.value = preset;
      }
    });
  });

  // Formulário de Orçamento -> WhatsApp
  const whatsappForm = document.getElementById('whatsappForm');
  const whatsappFloat = document.getElementById('whatsappFloat');

  if (whatsappFloat) {
    whatsappFloat.href = `https://wa.me/${STUDIO_WHATSAPP}`;
  }

  if (whatsappForm) {
    whatsappForm.addEventListener('submit', e => {
      e.preventDefault();
      const nome = document.getElementById('nome')?.value.trim() || '';
      const servico = document.getElementById('servico')?.value || '';
      const detalhes = document.getElementById('detalhes')?.value.trim() || '';

      const texto = `Olá, LAS TICAS! Meu nome é *${nome}*.\nGostaria de um orçamento para: *${servico}*.\n\n*Detalhes:* ${detalhes}`;
      const url = `https://wa.me/${STUDIO_WHATSAPP}?text=${encodeURIComponent(texto)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // Galeria dinâmica via data/galeria.json (com fallback local) + Lightbox
  const LOCAL_DRAFT_KEY = 'lasticas_gallery_draft_v1';
  const galleryGrid = document.getElementById('galleryGrid');
  const filterBtns = document.querySelectorAll('.filter-btn');

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxQuoteBtn = document.getElementById('lightboxQuoteBtn');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let currentIndex = 0;

  function renderGalleryItems(items) {
    if (!galleryGrid || !Array.isArray(items) || !items.length) return;

    galleryGrid.innerHTML = items.map(item => `
      <article class="gallery-card" data-category="${item.category}" data-service="${item.service || 'Tatuagem'}" data-title="${item.title}" data-desc="${item.desc}">
        <img src="${item.image}" alt="${item.alt || item.title}" loading="lazy" />
        <div class="gallery-hover">
          <span class="badge-cat">${item.badge || ''}</span>
          <h4>${item.title}</h4>
          <i class="fas fa-expand-alt"></i>
        </div>
      </article>
    `).join('');
  }

  async function loadGallery() {
    try {
      const localDraft = localStorage.getItem(LOCAL_DRAFT_KEY);
      if (localDraft) {
        const draftItems = JSON.parse(localDraft);
        if (Array.isArray(draftItems) && draftItems.length) {
          renderGalleryItems(draftItems);
        }
      }

      const res = await fetch(`data/galeria.json?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const remoteItems = await res.json();
        if (Array.isArray(remoteItems) && remoteItems.length) {
          renderGalleryItems(remoteItems);
        }
      }
    } catch {
      // Mantém os cards padrão do HTML se abrir via file://
    }
  }

  loadGallery();

  function getAllCards() {
    return Array.from(document.querySelectorAll('.gallery-card'));
  }

  function getVisibleCards() {
    return getAllCards().filter(card => !card.classList.contains('hide'));
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      getAllCards().forEach(card => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('hide', !match);
      });
    });
  });

  function openLightbox(index) {
    const visible = getVisibleCards();
    if (!visible.length) return;

    currentIndex = (index + visible.length) % visible.length;
    const card = visible[currentIndex];
    const img = card.querySelector('img');
    const title = card.getAttribute('data-title') || '';
    const desc = card.getAttribute('data-desc') || '';
    const presetService = card.getAttribute('data-service');

    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    lightboxTitle.textContent = title;
    lightboxDesc.textContent = desc;

    lightboxQuoteBtn.onclick = () => {
      closeLightbox();
      if (serviceSelect && presetService) {
        serviceSelect.value = presetService;
      }
      const detalhes = document.getElementById('detalhes');
      if (detalhes) {
        detalhes.value = `Vi a referência "${title}" na galeria do site e quero algo nesse estilo.`;
      }
    };

    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (galleryGrid) {
    galleryGrid.addEventListener('click', e => {
      const card = e.target.closest('.gallery-card');
      if (!card) return;
      const visible = getVisibleCards();
      openLightbox(visible.indexOf(card));
    });
  }

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => openLightbox(currentIndex - 1));
  lightboxNext?.addEventListener('click', () => openLightbox(currentIndex + 1));

  lightbox?.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', e => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(currentIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(currentIndex + 1);
  });
})();