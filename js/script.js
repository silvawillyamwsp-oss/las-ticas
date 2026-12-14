(() => {
  'use strict';

  const WHATSAPP_TATTOO_NUMBER = '5511913286730';
  const WHATSAPP_PIERCING_NUMBER = '5511951186414';
  const GIST_RAW_URL =
    'https://gist.githubusercontent.com/silvawillyamwsp-oss/82731b403c55fdda7db762575f5bf26b/raw/galeria.json';
  const DATA_URL = 'data/galeria.json';
  const FALLBACK_IMAGE = 'assets/logo-lasticas.jpg';
  const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'heic', 'heif', 'svg', 'bmp'];

  const DEFAULT_CATEGORIES = [
    { id: 'fineline', label: 'Fine Line & Floral', badge: 'Fine Line', service: 'Tatuagem' },
    { id: 'blackwork', label: 'Blackwork & Sombras', badge: 'Blackwork', service: 'Tatuagem' },
    { id: 'piercing', label: 'Piercing', badge: 'Piercing', service: 'Piercing' }
  ];

  const DEFAULT_ITEMS = [
    {
      id: 'floral-folhagens',
      title: 'Floral & Folhagens',
      category: 'fineline',
      service: 'Tatuagem',
      image: 'assets/galeria/floral-folhagens-2040.jpg',
      alt: 'Tatuagem floral no braço',
      description: 'Composição orgânica com traços delicados.'
    },
    {
      id: 'daith-coracao-helix',
      title: 'Daith Coração & Helix',
      category: 'piercing',
      service: 'Piercing',
      image: 'assets/galeria/daith-coracao-helix-7067.jpg',
      alt: 'Piercing daith coração e helix',
      description: 'Perfuração auricular com joia em formato de coração e argola.'
    },
    {
      id: 'ilustracao-sombras',
      title: 'Ilustração & Sombras',
      category: 'blackwork',
      service: 'Tatuagem',
      image: 'assets/galeria/ilustracao-sombras-6681.jpg',
      alt: 'Tatuagem estilo ilustração sombreada',
      description: 'Traço marcante com sombreado expressivo.'
    },
    {
      id: 'septo-medusa',
      title: 'Septo & Medusa',
      category: 'piercing',
      service: 'Piercing',
      image: 'assets/galeria/septo-medusa-2600.jpg',
      alt: 'Piercing no septo e medusa',
      description: 'Combinação facial com joias delicadas.'
    },
    {
      id: 'mandala-simetrica',
      title: 'Mandala Simétrica',
      category: 'blackwork',
      service: 'Tatuagem',
      image: 'assets/galeria/mandala-simetrica-4151.jpg',
      alt: 'Tatuagem de mandala no braço',
      description: 'Detalhes geométricos e preenchimento em preto.'
    },
    {
      id: 'serpente-flores',
      title: 'Serpente & Flores',
      category: 'fineline',
      service: 'Tatuagem',
      image: 'assets/galeria/serpente-flores-6829.jpg',
      alt: 'Tatuagem de serpente com flores',
      description: 'Movimento, traço fino e contraste equilibrado.'
    },
    {
      id: 'piercing-umbigo',
      title: 'Piercing no Umbigo',
      category: 'piercing',
      service: 'Piercing',
      image: 'assets/logo-lasticas.jpg',
      alt: 'Piercing no umbigo',
      description: 'Joia delicada com ponto de brilho.'
    },
    {
      id: 'composicao-auricular',
      title: 'Composição Auricular',
      category: 'piercing',
      service: 'Piercing',
      image: 'assets/galeria/composicao-auricular-6004.jpg',
      alt: 'Composição de piercings na orelha',
      description: 'Argolas e pontos de luz para o dia a dia.'
    }
  ];

  // Menu mobile
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  menuToggle?.addEventListener('click', () => {
    const isOpen = navLinks?.classList.toggle('active');
    menuToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Ano no rodapé
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Acordeão de cuidados
  document.querySelectorAll('.accordion-header').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.accordion-item');
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      item?.classList.toggle('active', !expanded);
    });
  });

  // Pré-seleção de serviço nos cartões de especialidades
  const servicoSelect = document.getElementById('servico');
  const detalhesTextarea = document.getElementById('detalhes');

  document.querySelectorAll('[data-preset-service]').forEach((link) => {
    link.addEventListener('click', () => {
      const preset = link.getAttribute('data-preset-service');
      if (servicoSelect && preset) {
        const hasOption = Array.from(servicoSelect.options).some((opt) => opt.value === preset);
        if (hasOption) {
          servicoSelect.value = preset;
        }
      }
    });
  });

  function normalizeTextKey(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function resolveCategoryId(rawCategory, categories) {
    const raw = String(rawCategory || '').trim();
    if (!raw) return '';

    const normalizedRaw = normalizeTextKey(raw);
    const matched = categories.find(
      (c) =>
        c.id === raw ||
        normalizeTextKey(c.id) === normalizedRaw ||
        normalizeTextKey(c.label) === normalizedRaw
    );

    return matched ? matched.id : normalizedRaw || raw;
  }

  function getWhatsappNumberForService(servicoText) {
    const normalized = String(servicoText || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

    if (
      normalized.includes('piercing') ||
      normalized.includes('troca') ||
      normalized.includes('joia')
    ) {
      return WHATSAPP_PIERCING_NUMBER;
    }
    return WHATSAPP_TATTOO_NUMBER;
  }

  // Envio do formulário para o WhatsApp
  const whatsappForm = document.getElementById('whatsappForm');
  whatsappForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = (document.getElementById('nome')?.value || '').trim();
    const servico = (servicoSelect?.value || 'Tatuagem').trim();
    const detalhes = (detalhesTextarea?.value || '').trim();
    const targetNumber = getWhatsappNumberForService(servico);

    const lines = [
      'Olá! Vim pelo site da *LAS TICAS Tattoo & Piercing*.',
      nome ? `*Nome:* ${nome}` : '',
      `*Serviço:* ${servico}`,
      detalhes ? `*Detalhes:* ${detalhes}` : ''
    ].filter(Boolean);

    const url = `https://wa.me/${targetNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  // Galeria dinâmica + Filtros + Carrossel estático no Lightbox
  const filterButtonsContainer = document.getElementById('filterButtons');
  const galleryGrid = document.getElementById('galleryGrid');

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxQuoteBtn = document.getElementById('lightboxQuoteBtn');

  let galleryState = {
    categories: [...DEFAULT_CATEGORIES],
    items: [...DEFAULT_ITEMS]
  };
  let activeFilter = 'all';
  let visibleItems = [...DEFAULT_ITEMS];
  let currentLightboxIndex = 0;

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isValidImageSource(src) {
    const value = String(src || '').trim();
    if (!value) return false;
    return !value.toLowerCase().startsWith('javascript:');
  }

  function buildImageCandidates(rawSrc, itemId, index) {
    const clean = String(rawSrc || '').trim();
    if (!isValidImageSource(clean)) {
      return [FALLBACK_IMAGE];
    }

    if (
      clean.startsWith('data:image/') ||
      clean.startsWith('blob:') ||
      clean.startsWith('http://') ||
      clean.startsWith('https://')
    ) {
      return [clean, FALLBACK_IMAGE];
    }

    const [pathWithoutQuery, existingQuery] = clean.split('?');
    const querySuffix = existingQuery
      ? `?${existingQuery}`
      : `?v=${encodeURIComponent(itemId || index)}`;

    const candidates = [`${pathWithoutQuery}${querySuffix}`];
    const match = pathWithoutQuery.match(/^(.*)\.([a-zA-Z0-9]+)$/);

    if (match) {
      const basePath = match[1];
      const currentExt = match[2].toLowerCase();

      for (const ext of IMAGE_EXTENSIONS) {
        if (ext !== currentExt) {
          candidates.push(`${basePath}.${ext}${querySuffix}`);
        }
      }
    }

    candidates.push(FALLBACK_IMAGE);
    return [...new Set(candidates)];
  }

  function applyImageWithFallback(imgEl, candidates, altText) {
    if (!imgEl) return;
    const queue = [...candidates];
    let step = 0;

    function tryNext() {
      if (step >= queue.length) {
        imgEl.onerror = null;
        imgEl.src = FALLBACK_IMAGE;
        return;
      }
      const nextSrc = queue[step++];
      imgEl.onerror = tryNext;
      imgEl.src = nextSrc;
    }

    imgEl.alt = altText || 'Imagem da galeria LAS TICAS';
    tryNext();
  }

  function normalizeGalleryData(raw) {
    const categories =
      Array.isArray(raw?.categories) && raw.categories.length
        ? raw.categories.map((c) => {
            const label = String(c.label || c.id || 'Categoria').trim();
            const id = normalizeTextKey(c.id || label) || String(c.id || '').trim();
            return {
              id,
              label,
              badge: String(c.badge || label).trim(),
              service: c.service === 'Piercing' ? 'Piercing' : 'Tatuagem'
            };
          })
        : [...DEFAULT_CATEGORIES];

    const items = Array.isArray(raw?.items)
      ? raw.items.map((item, idx) => ({
          id: String(item.id || `item-${idx}`),
          title: String(item.title || 'Sem título').trim(),
          category: resolveCategoryId(item.category, categories),
          service: item.service === 'Piercing' ? 'Piercing' : 'Tatuagem',
          image: String(item.image || '').trim(),
          alt: String(item.alt || item.title || 'Foto da galeria LAS TICAS').trim(),
          description: String(item.description || '').trim()
        }))
      : [...DEFAULT_ITEMS];

    return { categories, items };
  }

  function renderFilters() {
    if (!filterButtonsContainer) return;

    const buttonsHtml = [
      `<button class="filter-btn ${activeFilter === 'all' ? 'active' : ''}" type="button" data-filter="all">Todos</button>`,
      ...galleryState.categories.map(
        (cat) =>
          `<button class="filter-btn ${activeFilter === cat.id ? 'active' : ''}" type="button" data-filter="${escapeHtml(cat.id)}">${escapeHtml(cat.label)}</button>`
      )
    ].join('');

    filterButtonsContainer.innerHTML = buttonsHtml;
  }

  function renderGallery() {
    if (!galleryGrid) return;

    const activeKey = normalizeTextKey(activeFilter);
    visibleItems =
      activeFilter === 'all'
        ? [...galleryState.items]
        : galleryState.items.filter(
            (item) =>
              item.category === activeFilter || normalizeTextKey(item.category) === activeKey
          );

    if (!visibleItems.length) {
      galleryGrid.innerHTML =
        '<p class="gallery-empty">Nenhuma obra cadastrada nesta categoria no momento.</p>';
      return;
    }

    const categoryMap = new Map(galleryState.categories.map((c) => [c.id, c]));

    galleryGrid.innerHTML = visibleItems
      .map((item, index) => {
        const catObj = categoryMap.get(item.category);
        const badge = catObj?.badge || item.category || 'Galeria';

        return `
          <article class="gallery-card" data-index="${index}" data-category="${escapeHtml(item.category)}" data-service="${escapeHtml(item.service)}" data-title="${escapeHtml(item.title)}" data-desc="${escapeHtml(item.description)}">
            <img data-gallery-img="true" src="${escapeHtml(FALLBACK_IMAGE)}" alt="${escapeHtml(item.alt)}" loading="lazy" />
            <div class="gallery-hover">
              <span class="badge-cat">${escapeHtml(badge)}</span>
              <h4>${escapeHtml(item.title)}</h4>
              <i class="fas fa-expand-alt"></i>
            </div>
          </article>
        `;
      })
      .join('');

    galleryGrid.querySelectorAll('.gallery-card').forEach((card, index) => {
      const item = visibleItems[index];
      const imgEl = card.querySelector('img[data-gallery-img="true"]');
      const candidates = buildImageCandidates(item?.image, item?.id, index);
      applyImageWithFallback(imgEl, candidates, item?.alt || item?.title);
    });
  }

  function openLightbox(index) {
    if (!lightbox || !visibleItems.length) return;
    currentLightboxIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentLightboxIndex];

    if (lightboxImg) {
      const candidates = buildImageCandidates(item.image, item.id, currentLightboxIndex);
      applyImageWithFallback(lightboxImg, candidates, item.alt || item.title);
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentLightboxIndex + 1} / ${visibleItems.length}`;
    }
    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxDesc) lightboxDesc.textContent = item.description;

    const showNav = visibleItems.length > 1;
    if (lightboxPrev) lightboxPrev.style.display = showNav ? 'flex' : 'none';
    if (lightboxNext) lightboxNext.style.display = showNav ? 'flex' : 'none';

    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  filterButtonsContainer?.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    activeFilter = btn.getAttribute('data-filter') || 'all';
    renderFilters();
    renderGallery();
  });

  galleryGrid?.addEventListener('click', (e) => {
    const card = e.target.closest('.gallery-card');
    if (!card) return;
    const idx = Number(card.getAttribute('data-index'));
    openLightbox(Number.isNaN(idx) ? 0 : idx);
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => openLightbox(currentLightboxIndex - 1));
  lightboxNext?.addEventListener('click', () => openLightbox(currentLightboxIndex + 1));

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox?.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(currentLightboxIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(currentLightboxIndex + 1);
  });

  lightboxQuoteBtn?.addEventListener('click', () => {
    const item = visibleItems[currentLightboxIndex];
    if (!item) return;

    if (servicoSelect) {
      const targetService = item.service === 'Piercing' ? 'Piercing' : 'Tatuagem';
      const exists = Array.from(servicoSelect.options).some((opt) => opt.value === targetService);
      if (exists) servicoSelect.value = targetService;
    }

    if (detalhesTextarea) {
      const refText = `Referência da galeria: ${item.title}${item.description ? ` (${item.description})` : ''}`;
      if (!detalhesTextarea.value.includes(item.title)) {
        detalhesTextarea.value = detalhesTextarea.value
          ? `${detalhesTextarea.value}\n${refText}`
          : refText;
      }
    }

    closeLightbox();
  });

  function withCacheBust(url) {
    const clean = String(url || '').trim();
    if (!clean) return '';
    return `${clean}${clean.includes('?') ? '&' : '?'}t=${Date.now()}`;
  }

  async function loadPublicGallery() {
    const endpoints = [
      withCacheBust(GIST_RAW_URL),
      withCacheBust(DATA_URL)
    ].filter(Boolean);

    for (const endpoint of endpoints) {
      try {
        const res = await fetch(endpoint, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          galleryState = normalizeGalleryData(json);
          break;
        }
      } catch {
        // Tenta a próxima fonte se o Gist ou JSON local falhar
      }
    }

    renderFilters();
    renderGallery();
  }

  loadPublicGallery();
})();