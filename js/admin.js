(() => {
  'use strict';

  const AUTH_KEY = 'lasticas_admin_auth_v1';
  const PASS_KEY = 'lasticas_admin_pass_v1';
  const DATA_KEY = 'lasticas_galeria_data_v1';
  const ADMIN_PASS = 'lasticas2026';
  const PUBLISH_ENDPOINT = '/.netlify/functions/publish';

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
      image: 'assets/galeria/tattoo-floral.jpg',
      alt: 'Tatuagem floral no braço',
      description: 'Composição orgânica com traços delicados.',
      pendingFile: null
    },
    {
      id: 'daith-coracao-helix',
      title: 'Daith Coração & Helix',
      category: 'piercing',
      service: 'Piercing',
      image: 'assets/galeria/piercing-daith.jpg',
      alt: 'Piercing daith coração e helix',
      description: 'Perfuração auricular com joia em formato de coração e argola.',
      pendingFile: null
    },
    {
      id: 'ilustracao-sombras',
      title: 'Ilustração & Sombras',
      category: 'blackwork',
      service: 'Tatuagem',
      image: 'assets/galeria/tattoo-mulan.jpg',
      alt: 'Tatuagem estilo ilustração sombreada',
      description: 'Traço marcante com sombreado expressivo.',
      pendingFile: null
    },
    {
      id: 'septo-medusa',
      title: 'Septo & Medusa',
      category: 'piercing',
      service: 'Piercing',
      image: 'assets/galeria/piercing-septo.jpg',
      alt: 'Piercing no septo e medusa',
      description: 'Combinação facial com joias delicadas.',
      pendingFile: null
    },
    {
      id: 'mandala-simetrica',
      title: 'Mandala Simétrica',
      category: 'blackwork',
      service: 'Tatuagem',
      image: 'assets/galeria/tattoo-mandala.jpg',
      alt: 'Tatuagem de mandala no braço',
      description: 'Detalhes geométricos e preenchimento em preto.',
      pendingFile: null
    },
    {
      id: 'serpente-flores',
      title: 'Serpente & Flores',
      category: 'fineline',
      service: 'Tatuagem',
      image: 'assets/galeria/tattoo-serpente.jpg',
      alt: 'Tatuagem de serpente com flores',
      description: 'Movimento, traço fino e contraste equilibrado.',
      pendingFile: null
    },
    {
      id: 'piercing-umbigo',
      title: 'Piercing no Umbigo',
      category: 'piercing',
      service: 'Piercing',
      image: 'assets/galeria/piercing-umbigo.jpg',
      alt: 'Piercing no umbigo',
      description: 'Joia delicada com ponto de brilho.',
      pendingFile: null
    },
    {
      id: 'composicao-auricular',
      title: 'Composição Auricular',
      category: 'piercing',
      service: 'Piercing',
      image: 'assets/galeria/piercing-orelha.jpg',
      alt: 'Composição de piercings na orelha',
      description: 'Argolas e pontos de luz para o dia a dia.',
      pendingFile: null
    }
  ];

  // Referências alinhadas com o admin.html
  const loginSection = document.getElementById('loginSection') || document.getElementById('loginScreen');
  const dashboardSection =
    document.getElementById('dashboardSection') ||
    document.getElementById('adminPanel') ||
    document.getElementById('adminPanelContainer');

  const loginForm = document.getElementById('loginForm');
  const adminPasswordInput = document.getElementById('adminPassword');
  const loginError = document.getElementById('loginError');
  const logoutBtn = document.getElementById('logoutBtn');

  const statusBanner = document.getElementById('statusBanner');
  const itemForm = document.getElementById('galleryForm') || document.getElementById('itemForm');
  const itemIdInput = document.getElementById('editId') || document.getElementById('itemId');
  const itemTitleInput = document.getElementById('itemTitle');
  const itemCategorySelect = document.getElementById('itemCategory');
  const itemServiceSelect = document.getElementById('itemService');
  const itemImageFileInput = document.getElementById('itemFile') || document.getElementById('itemImageFile');
  const itemImagePathInput = document.getElementById('itemImage') || document.getElementById('itemImagePath');
  const itemDescInput = document.getElementById('itemDesc');
  const formTitle = document.getElementById('formHeading') || document.getElementById('formTitle');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const previewImg = document.getElementById('previewImg');
  const previewBadge = document.getElementById('previewBadge');
  const previewTitle = document.getElementById('previewTitle');
  const previewDesc = document.getElementById('previewDesc');

  const categoryForm = document.getElementById('categoryForm');
  const newCatLabelInput = document.getElementById('newCategoryName') || document.getElementById('newCatLabel');
  const newCatBadgeInput = document.getElementById('newCatBadge');
  const newCatServiceSelect = document.getElementById('newCatService');
  const categoryListEl =
    document.getElementById('categoryChips') ||
    document.getElementById('categoriesContainer') ||
    document.getElementById('categoryList');

  const adminCardsGrid = document.getElementById('adminCardsGrid');
  const adminFilterSelect = document.getElementById('adminFilterCategory');
  const adminSearchInput = document.getElementById('adminSearch');
  const totalCountEl = document.getElementById('totalCount');

  const exportJsonBtn = document.getElementById('downloadJsonBtn') || document.getElementById('exportJsonBtn');
  const importJsonInput = document.getElementById('importJsonInput');
  const publishGitHubBtn =
    document.getElementById('publishOnlineBtn') || document.getElementById('publishGitHubBtn');
  const resetDefaultBtn = document.getElementById('resetDefaultBtn');

  let state = {
    categories: [...DEFAULT_CATEGORIES],
    items: [...DEFAULT_ITEMS]
  };
  let pendingImageBase64 = null;
  let generatedImagePath = 'assets/galeria/nova-arte.jpg';

  function slugify(text) {
    return (
      String(text || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'item'
    );
  }

  function showToast(message, type = 'success') {
    let toast = document.getElementById('adminToastNotice');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'adminToastNotice';
      Object.assign(toast.style, {
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: '9999',
        padding: '14px 20px',
        borderRadius: '10px',
        fontWeight: '700',
        fontSize: '0.95rem',
        letterSpacing: '0.03em',
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.45)',
        transition: 'opacity 0.25s ease, transform 0.25s ease',
        maxWidth: '90vw'
      });
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.background = type === 'error' ? '#b91c1c' : '#15803d';
    toast.style.color = '#ffffff';
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';

    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
    }, 5000);
  }

  function showStatus(message, type = 'info') {
    if (!statusBanner) return;
    statusBanner.textContent = message;
    statusBanner.className = `status-banner show ${type}`;
  }

  function clearStatus() {
    if (!statusBanner) return;
    statusBanner.textContent = '';
    statusBanner.className = 'status-banner';
  }

  function normalizeState(raw) {
    const categories =
      Array.isArray(raw?.categories) && raw.categories.length
        ? raw.categories.map((c) => ({
            id: slugify(c.id || c.label),
            label: String(c.label || c.id || 'Categoria').trim(),
            badge: String(c.badge || c.label || 'Categoria').trim(),
            service: c.service === 'Piercing' ? 'Piercing' : 'Tatuagem'
          }))
        : [...DEFAULT_CATEGORIES];

    const validCatIds = new Set(categories.map((c) => c.id));
    const fallbackCat = categories[0]?.id || 'fineline';

    const items = Array.isArray(raw?.items)
      ? raw.items.map((item, idx) => {
          const catId = validCatIds.has(item.category) ? item.category : fallbackCat;
          const catObj = categories.find((c) => c.id === catId);
          const slug = slugify(item.title || `foto-${idx + 1}`);
          const image = String(item.image || `assets/galeria/${slug}.jpg`).trim();
          return {
            id: String(item.id || `${slug}-${idx + 1}`),
            title: String(item.title || 'Sem título').trim(),
            category: catId,
            service: item.service || catObj?.service || 'Tatuagem',
            image,
            alt: String(item.alt || item.title || 'Foto da galeria LAS TICAS').trim(),
            description: String(item.description || '').trim(),
            pendingFile: null
          };
        })
      : [...DEFAULT_ITEMS];

    return { categories, items };
  }

  function saveLocalState() {
    try {
      const serializable = {
        categories: state.categories,
        items: state.items.map(({ pendingFile, ...rest }) => rest)
      };
      localStorage.setItem(DATA_KEY, JSON.stringify(serializable));
    } catch {
      // Ignora erro de quota no localStorage
    }
  }

  async function loadInitialState() {
    const saved = localStorage.getItem(DATA_KEY);
    if (saved) {
      try {
        state = normalizeState(JSON.parse(saved));
        return;
      } catch {
        // Continua para data/galeria.json
      }
    }

    try {
      const res = await fetch(`data/galeria.json?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        state = normalizeState(json);
        saveLocalState();
        return;
      }
    } catch {
      // Fallback para dados padrão
    }

    state = normalizeState({ categories: DEFAULT_CATEGORIES, items: DEFAULT_ITEMS });
  }

  function renderCategoryOptions() {
    const optionsHtml = state.categories
      .map((c) => `<option value="${c.id}">${c.label}</option>`)
      .join('');

    if (itemCategorySelect) {
      const currentVal = itemCategorySelect.value;
      itemCategorySelect.innerHTML = optionsHtml;
      if (state.categories.some((c) => c.id === currentVal)) {
        itemCategorySelect.value = currentVal;
      }
    }

    if (adminFilterSelect) {
      const currentFilter = adminFilterSelect.value;
      adminFilterSelect.innerHTML = `<option value="all">Todas as categorias</option>${optionsHtml}`;
      if (currentFilter === 'all' || state.categories.some((c) => c.id === currentFilter)) {
        adminFilterSelect.value = currentFilter || 'all';
      }
    }

    if (categoryListEl) {
      categoryListEl.innerHTML = state.categories
        .map((c) => {
          const count = state.items.filter((i) => i.category === c.id).length;
          const canDelete = state.categories.length > 1 && count === 0;
          return `
            <div class="category-chip">
              <span><strong>${c.label}</strong> (${c.badge} • ${c.service}) — ${count}</span>
              ${
                canDelete
                  ? `<button type="button" class="chip-remove" data-remove-cat="${c.id}" title="Remover categoria">&times;</button>`
                  : ''
              }
            </div>
          `;
        })
        .join('');
    }
  }

  function updateAutoPath() {
    const hasFile = Boolean(itemImageFileInput?.files?.length);
    const isEditing = Boolean(itemIdInput?.value);

    if (!hasFile && !isEditing) {
      const titleSlug = slugify(itemTitleInput?.value || 'nova-arte');
      generatedImagePath = `assets/galeria/${titleSlug}.jpg`;
      if (itemImagePathInput) {
        itemImagePathInput.value = generatedImagePath;
      }
    }
  }

  function updatePreview() {
    const title = (itemTitleInput?.value || '').trim() || 'Título da Obra';
    const desc = (itemDescInput?.value || '').trim();
    const catId = itemCategorySelect?.value || state.categories[0]?.id;
    const catObj = state.categories.find((c) => c.id === catId) || state.categories[0];

    if (previewTitle) previewTitle.textContent = title;
    if (previewDesc) {
      previewDesc.textContent = desc;
      previewDesc.style.display = desc ? 'block' : 'none';
    }
    if (previewBadge) previewBadge.textContent = catObj?.badge || 'Galeria';

    if (previewImg) {
      const pathFromInput = (itemImagePathInput?.value || '').trim();
      const src = pendingImageBase64
        ? `data:image/jpeg;base64,${pendingImageBase64}`
        : pathFromInput || generatedImagePath || 'assets/logo-lasticas.jpg';
      previewImg.src = src;
    }
  }

  function renderCards() {
    if (!adminCardsGrid) return;
    const filterCat = adminFilterSelect?.value || 'all';
    const query = (adminSearchInput?.value || '').trim().toLowerCase();

    const filtered = state.items.filter((item) => {
      const matchCat = filterCat === 'all' || item.category === filterCat;
      const matchQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.image.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    if (totalCountEl) {
      totalCountEl.textContent = String(state.items.length);
    }

    if (!filtered.length) {
      adminCardsGrid.innerHTML =
        '<p class="empty-msg">Nenhum item encontrado com os filtros atuais.</p>';
      return;
    }

    adminCardsGrid.innerHTML = filtered
      .map((item) => {
        const catObj = state.categories.find((c) => c.id === item.category);
        const badgeLabel = catObj?.badge || item.category;
        const hasPendingBadge = item.pendingFile
          ? '<span class="tag-pending">Nova imagem pendente</span>'
          : '';

        return `
          <article class="admin-item-card" data-id="${item.id}">
            <div class="admin-item-thumb">
              <img src="${item.image}" alt="${item.alt}" loading="lazy" onerror="this.src='assets/logo-lasticas.jpg'" />
              <span class="badge-cat">${badgeLabel}</span>
              ${hasPendingBadge}
            </div>
            <div class="admin-item-body">
              <h4>${item.title}</h4>
              ${item.description ? `<p>${item.description}</p>` : ''}
              <small class="item-path">${item.image}</small>
              <div class="admin-item-actions">
                <button type="button" class="btn btn-sm btn-outline" data-edit="${item.id}">Editar</button>
                <button type="button" class="btn btn-sm btn-danger" data-delete="${item.id}">Excluir</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function resetForm() {
    if (itemIdInput) itemIdInput.value = '';
    itemForm?.reset();
    pendingImageBase64 = null;
    if (formTitle) formTitle.textContent = 'Adicionar Novo Item';
    if (cancelEditBtn) cancelEditBtn.style.display = 'none';
    updateAutoPath();
    updatePreview();
  }

  function fileToJpegBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 1600;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          const base64 = dataUrl.split(',')[1] || '';
          resolve(base64);
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function getActivePassword() {
    return sessionStorage.getItem(PASS_KEY) || adminPasswordInput?.value || ADMIN_PASS;
  }

  async function publishToServer() {
    const password = getActivePassword();
    if (!password) {
      showStatus('Sessão expirada. Faça login novamente para publicar.', 'error');
      return;
    }

    const filesToUpload = [];

    for (const item of state.items) {
      if (item.pendingFile) {
        filesToUpload.push({
          path: item.image,
          contentBase64: item.pendingFile
        });
      }
    }

    const galleryPayload = {
      updatedAt: new Date().toISOString(),
      categories: state.categories,
      items: state.items.map(({ pendingFile, ...rest }) => rest)
    };

    const jsonString = JSON.stringify(galleryPayload, null, 2);
    const jsonBase64 = btoa(unescape(encodeURIComponent(jsonString)));

    filesToUpload.push({
      path: 'data/galeria.json',
      contentBase64: jsonBase64
    });

    if (publishGitHubBtn) {
      publishGitHubBtn.disabled = true;
      publishGitHubBtn.dataset.originalHtml = publishGitHubBtn.innerHTML;
      publishGitHubBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publicando...';
    }
    showStatus('Enviando alterações para o servidor e GitHub...', 'info');

    try {
      const response = await fetch(PUBLISH_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          commitMessage: 'Atualiza galeria e categorias via painel LAS TICAS',
          files: filesToUpload
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.ok) {
        throw new Error(data.error || `Falha na publicação (${response.status}).`);
      }

      state.items = state.items.map((item) => ({ ...item, pendingFile: null }));
      saveLocalState();
      renderCards();

      showStatus('NOVA IMAGEM ADICIONADA', 'success');
      showToast('NOVA IMAGEM ADICIONADA', 'success');
    } catch (err) {
      showStatus(`Erro ao publicar: ${err.message}`, 'error');
      showToast(`Erro ao publicar: ${err.message}`, 'error');
    } finally {
      if (publishGitHubBtn) {
        publishGitHubBtn.disabled = false;
        if (publishGitHubBtn.dataset.originalHtml) {
          publishGitHubBtn.innerHTML = publishGitHubBtn.dataset.originalHtml;
        }
      }
    }
  }

  function unlockPanel(passwordUsed) {
    sessionStorage.setItem(AUTH_KEY, '1');
    if (passwordUsed) {
      sessionStorage.setItem(PASS_KEY, passwordUsed);
    }

    if (loginSection) {
      loginSection.style.setProperty('display', 'none', 'important');
      loginSection.classList.add('hidden');
    }

    if (dashboardSection) {
      dashboardSection.style.setProperty('display', 'block', 'important');
      dashboardSection.classList.remove('hidden');
    }

    clearStatus();
    renderCategoryOptions();
    renderCards();
    updateAutoPath();
    updatePreview();
  }

  function exitToHomePage(e) {
    if (e) e.preventDefault();
    sessionStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(PASS_KEY);
    window.location.href = 'index.html';
  }

  // Eventos de autenticação
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const typedPass = (adminPasswordInput?.value || '').trim();
    if (typedPass !== ADMIN_PASS) {
      if (loginError) {
        loginError.textContent = 'Senha incorreta.';
        loginError.style.display = 'block';
      } else {
        alert('Senha incorreta.');
      }
      return;
    }
    if (loginError) loginError.style.display = 'none';
    await loadInitialState();
    unlockPanel(typedPass);
  });

  logoutBtn?.addEventListener('click', exitToHomePage);

  // Eventos do formulário de itens
  itemTitleInput?.addEventListener('input', () => {
    updateAutoPath();
    updatePreview();
  });

  itemCategorySelect?.addEventListener('change', () => {
    const selected = state.categories.find((c) => c.id === itemCategorySelect.value);
    if (selected && itemServiceSelect) {
      itemServiceSelect.value = selected.service;
    }
    updatePreview();
  });

  itemDescInput?.addEventListener('input', updatePreview);

  itemImageFileInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      pendingImageBase64 = await fileToJpegBase64(file);
      const baseSlug = slugify(itemTitleInput?.value || file.name.replace(/\.[^.]+$/, ''));
      const uniqueSuffix = Date.now().toString().slice(-4);
      generatedImagePath = `assets/galeria/${baseSlug}-${uniqueSuffix}.jpg`;
      if (itemImagePathInput) {
        itemImagePathInput.value = generatedImagePath;
      }
      updatePreview();
      showStatus('Imagem otimizada em .jpg pronta para publicação.', 'info');
    } catch {
      showStatus('Não foi possível processar a imagem selecionada.', 'error');
    }
  });

  itemForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = (itemTitleInput?.value || '').trim();
    if (!title) {
      showStatus('Informe o título da obra.', 'error');
      return;
    }

    const catId = itemCategorySelect?.value || state.categories[0]?.id;
    const catObj = state.categories.find((c) => c.id === catId) || state.categories[0];
    const slug = slugify(title);
    const rawPath = (
      itemImagePathInput?.value ||
      generatedImagePath ||
      `assets/galeria/${slug}.jpg`
    ).trim();
    const imagePath = rawPath.replace(/\.[^/.]+$/, '.jpg');
    const serviceVal = itemServiceSelect?.value || catObj?.service || 'Tatuagem';
    const descVal = (itemDescInput?.value || '').trim();
    const existingId = itemIdInput?.value || '';

    if (existingId) {
      const idx = state.items.findIndex((i) => i.id === existingId);
      if (idx !== -1) {
        state.items[idx] = {
          ...state.items[idx],
          title,
          category: catObj.id,
          service: serviceVal,
          image: imagePath,
          alt: title,
          description: descVal,
          pendingFile: pendingImageBase64 || state.items[idx].pendingFile || null
        };
        showStatus('Item atualizado localmente. Clique em "Publicar Online" para enviar ao site.', 'info');
      }
    } else {
      const uniqueId = `${slug}-${Date.now().toString().slice(-4)}`;
      state.items.unshift({
        id: uniqueId,
        title,
        category: catObj.id,
        service: serviceVal,
        image: imagePath,
        alt: title,
        description: descVal,
        pendingFile: pendingImageBase64 || null
      });
      showStatus('Novo item adicionado localmente. Clique em "Publicar Online" para enviar ao site.', 'info');
    }

    saveLocalState();
    renderCategoryOptions();
    renderCards();
    resetForm();
  });

  cancelEditBtn?.addEventListener('click', resetForm);

  // Ações nos cartões (Editar / Excluir)
  adminCardsGrid?.addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit]');
    if (editBtn) {
      const id = editBtn.getAttribute('data-edit');
      const item = state.items.find((i) => i.id === id);
      if (!item) return;

      if (itemIdInput) itemIdInput.value = item.id;
      if (itemTitleInput) itemTitleInput.value = item.title;
      if (itemCategorySelect) itemCategorySelect.value = item.category;
      if (itemServiceSelect) itemServiceSelect.value = item.service;
      if (itemImagePathInput) itemImagePathInput.value = item.image;
      if (itemDescInput) itemDescInput.value = item.description;
      generatedImagePath = item.image;
      pendingImageBase64 = item.pendingFile || null;

      if (formTitle) formTitle.textContent = 'Editar Item';
      if (cancelEditBtn) cancelEditBtn.style.display = 'inline-flex';
      updatePreview();
      itemForm?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const delBtn = e.target.closest('[data-delete]');
    if (delBtn) {
      const id = delBtn.getAttribute('data-delete');
      const item = state.items.find((i) => i.id === id);
      if (!item) return;

      if (confirm(`Excluir "${item.title}" da galeria?`)) {
        state.items = state.items.filter((i) => i.id !== id);
        saveLocalState();
        renderCategoryOptions();
        renderCards();
        showStatus('Item removido localmente. Clique em "Publicar Online" para salvar no site.', 'info');
      }
    }
  });

  // Gestão de categorias
  categoryForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const label = (newCatLabelInput?.value || '').trim();
    const badge = (newCatBadgeInput?.value || '').trim() || label;
    const service = newCatServiceSelect?.value === 'Piercing' ? 'Piercing' : 'Tatuagem';

    if (!label) return;

    const id = slugify(label);
    if (state.categories.some((c) => c.id === id)) {
      showStatus('Essa categoria já existe.', 'error');
      return;
    }

    state.categories.push({ id, label, badge, service });
    saveLocalState();
    renderCategoryOptions();
    renderCards();
    categoryForm.reset();
    showStatus(`Categoria "${label}" criada.`, 'success');
  });

  categoryListEl?.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-remove-cat]');
    if (!removeBtn) return;
    const catId = removeBtn.getAttribute('data-remove-cat');
    const inUse = state.items.some((i) => i.category === catId);
    if (inUse || state.categories.length <= 1) return;

    state.categories = state.categories.filter((c) => c.id !== catId);
    saveLocalState();
    renderCategoryOptions();
    renderCards();
    showStatus('Categoria removida.', 'info');
  });

  // Filtros e pesquisa
  adminFilterSelect?.addEventListener('change', renderCards);
  adminSearchInput?.addEventListener('input', renderCards);

  // Exportar / Importar JSON / Reset / Publicar
  exportJsonBtn?.addEventListener('click', () => {
    const exportData = {
      updatedAt: new Date().toISOString(),
      categories: state.categories,
      items: state.items.map(({ pendingFile, ...rest }) => rest)
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'galeria.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  importJsonInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      state = normalizeState(JSON.parse(text));
      saveLocalState();
      renderCategoryOptions();
      renderCards();
      showStatus('JSON importado com sucesso.', 'success');
    } catch {
      showStatus('Arquivo JSON inválido.', 'error');
    } finally {
      importJsonInput.value = '';
    }
  });

  resetDefaultBtn?.addEventListener('click', () => {
    if (!confirm('Restaurar categorias e itens iniciais padrão?')) return;
    localStorage.removeItem(DATA_KEY);
    state = normalizeState({ categories: DEFAULT_CATEGORIES, items: DEFAULT_ITEMS });
    renderCategoryOptions();
    renderCards();
    showStatus('Dados restaurados para o padrão inicial.', 'info');
  });

  publishGitHubBtn?.addEventListener('click', publishToServer);

  // Inicialização
  (async () => {
    if (sessionStorage.getItem(AUTH_KEY) === '1') {
      await loadInitialState();
      unlockPanel(sessionStorage.getItem(PASS_KEY) || ADMIN_PASS);
    }
  })();
})();