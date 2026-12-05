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

  // IDs exatos do admin.html
  const loginSection = document.getElementById('loginSection');
  const dashboardSection = document.getElementById('dashboardSection');
  const loginForm = document.getElementById('loginForm');
  const adminPasswordInput = document.getElementById('adminPassword');
  const loginError = document.getElementById('loginError');
  const logoutBtn = document.getElementById('logoutBtn');

  const downloadJsonBtn = document.getElementById('downloadJsonBtn');
  const categoryForm = document.getElementById('categoryForm');
  const newCategoryNameInput = document.getElementById('newCategoryName');
  const categoryChipsEl = document.getElementById('categoryChips');

  const galleryForm = document.getElementById('galleryForm');
  const formHeading = document.getElementById('formHeading');
  const editIdInput = document.getElementById('editId');
  const itemImageInput = document.getElementById('itemImage');
  const itemCategorySelect = document.getElementById('itemCategory');
  const itemTitleInput = document.getElementById('itemTitle');
  const itemFileInput = document.getElementById('itemFile');
  const itemDescInput = document.getElementById('itemDesc');
  const saveItemBtn = document.getElementById('saveItemBtn');
  const publishOnlineBtn = document.getElementById('publishOnlineBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const statusBanner = document.getElementById('statusBanner');
  const categoriesContainer = document.getElementById('categoriesContainer');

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

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Mensagem centralizada no meio da tela
  function showCenterAlert(message, type = 'success', duration = 3200) {
    let backdrop = document.getElementById('centerAlertBackdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'centerAlertBackdrop';
      backdrop.className = 'center-alert-backdrop';

      const box = document.createElement('div');
      box.id = 'centerAlertBox';
      box.className = 'center-alert-box';

      backdrop.appendChild(box);
      backdrop.addEventListener('click', () => {
        backdrop.classList.remove('show');
      });
      document.body.appendChild(backdrop);
    }

    const box = document.getElementById('centerAlertBox');
    if (box) {
      box.textContent = message;
      box.className = `center-alert-box ${type === 'error' ? 'error' : ''}`;
    }

    backdrop.classList.add('show');
    clearTimeout(backdrop._timer);
    backdrop._timer = setTimeout(() => {
      backdrop.classList.remove('show');
    }, duration);
  }

  function showStatus(message, isError = false) {
    if (!statusBanner) return;
    statusBanner.textContent = message;
    statusBanner.style.display = 'block';
    statusBanner.classList.toggle('error', Boolean(isError));
  }

  function hideStatus() {
    if (!statusBanner) return;
    statusBanner.textContent = '';
    statusBanner.style.display = 'none';
    statusBanner.classList.remove('error');
  }

  function enableControls() {
    [
      newCategoryNameInput,
      itemCategorySelect,
      itemTitleInput,
      itemFileInput,
      itemDescInput,
      saveItemBtn,
      publishOnlineBtn,
      cancelEditBtn,
      downloadJsonBtn
    ].forEach((el) => {
      if (!el) return;
      el.disabled = false;
      el.removeAttribute('disabled');
      el.removeAttribute('readonly');
    });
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
      // Ignora erro de armazenamento local
    }
  }

  async function loadInitialState() {
    const saved = localStorage.getItem(DATA_KEY);
    if (saved) {
      try {
        state = normalizeState(JSON.parse(saved));
        return;
      } catch {
        // Segue para tentar carregar data/galeria.json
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

  function renderCategoriesUI() {
    if (itemCategorySelect) {
      const prev = itemCategorySelect.value;
      itemCategorySelect.innerHTML = state.categories
        .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`)
        .join('');
      if (state.categories.some((c) => c.id === prev)) {
        itemCategorySelect.value = prev;
      }
    }

    if (categoryChipsEl) {
      categoryChipsEl.innerHTML = state.categories
        .map((cat) => {
          const count = state.items.filter((i) => i.category === cat.id).length;
          const canDelete = state.categories.length > 1;
          return `
            <span class="category-chip">
              <span>${escapeHtml(cat.label)} (${count})</span>
              <button type="button" class="category-chip-edit" data-edit-cat="${escapeHtml(cat.id)}" title="Editar categoria">Editar</button>
              ${
                canDelete
                  ? `<button type="button" class="category-chip-remove" data-del-cat="${escapeHtml(cat.id)}" title="Excluir categoria">&times;</button>`
                  : ''
              }
            </span>
          `;
        })
        .join('');
    }
  }

  function moveItem(itemId, direction) {
    const idx = state.items.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= state.items.length) return;

    const [moved] = state.items.splice(idx, 1);
    state.items.splice(targetIdx, 0, moved);
    saveLocalState();
    renderCategoriesContainer();
    showStatus('Ordem das fotos atualizada. Clique em "Publicar Online" para aplicar no site.');
    showCenterAlert('ORDEM ATUALIZADA!', 'success', 2000);
  }

  function renderCategoriesContainer() {
    if (!categoriesContainer) return;

    categoriesContainer.innerHTML = state.categories
      .map((cat) => {
        const catItems = state.items.filter((i) => i.category === cat.id);

        const itemsHtml = catItems.length
          ? catItems
              .map((item) => {
                const globalIdx = state.items.findIndex((i) => i.id === item.id);
                const imgSrc = item.pendingFile
                  ? `data:image/jpeg;base64,${item.pendingFile}`
                  : item.image;
                const isFirst = globalIdx === 0;
                const isLast = globalIdx === state.items.length - 1;

                return `
                  <div class="admin-item" data-id="${escapeHtml(item.id)}">
                    <div class="admin-item-info">
                      <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.alt)}" class="admin-thumb" loading="lazy" onerror="this.src='assets/logo-lasticas.jpg'" />
                      <div class="admin-item-meta">
                        <h3 class="admin-item-title">#${globalIdx + 1} • ${escapeHtml(item.title)}</h3>
                        ${item.description ? `<p class="admin-item-desc">${escapeHtml(item.description)}</p>` : ''}
                        <p class="admin-item-path">${escapeHtml(item.image)}</p>
                      </div>
                    </div>
                    <div class="admin-item-actions">
                      <button type="button" class="btn-outline btn-sm" data-move-up="${escapeHtml(item.id)}" ${isFirst ? 'disabled' : ''} title="Subir posição">↑</button>
                      <button type="button" class="btn-outline btn-sm" data-move-down="${escapeHtml(item.id)}" ${isLast ? 'disabled' : ''} title="Descer posição">↓</button>
                      <button type="button" class="btn-outline btn-sm" data-edit-item="${escapeHtml(item.id)}">Editar</button>
                      <button type="button" class="btn-outline btn-sm" data-del-item="${escapeHtml(item.id)}">Excluir</button>
                    </div>
                  </div>
                `;
              })
              .join('')
          : '<p class="admin-item-desc">Nenhuma foto nesta categoria.</p>';

        return `
          <section class="category-section" data-cat-id="${escapeHtml(cat.id)}">
            <div class="category-header">
              <div class="category-header-left">
                <h2 class="category-title">${escapeHtml(cat.label)}</h2>
                <span class="category-count">${catItems.length}</span>
              </div>
            </div>
            <div class="items-list">${itemsHtml}</div>
          </section>
        `;
      })
      .join('');
  }

  function updateAutoImagePath() {
    const hasFile = Boolean(itemFileInput?.files?.length);
    const isEditing = Boolean(editIdInput?.value);
    if (!hasFile && !isEditing) {
      const slug = slugify(itemTitleInput?.value || 'nova-arte');
      generatedImagePath = `assets/galeria/${slug}.jpg`;
      if (itemImageInput) {
        itemImageInput.value = generatedImagePath;
      }
    }
  }

  function resetItemForm() {
    if (editIdInput) editIdInput.value = '';
    galleryForm?.reset();
    pendingImageBase64 = null;
    if (formHeading) formHeading.textContent = 'Adicionar Nova Foto';
    if (cancelEditBtn) cancelEditBtn.style.display = 'none';
    updateAutoImagePath();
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
          resolve(dataUrl.split(',')[1] || '');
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
      showCenterAlert('SESSÃO EXPIRADA. FAÇA LOGIN NOVAMENTE.', 'error');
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

    const payload = {
      updatedAt: new Date().toISOString(),
      categories: state.categories,
      items: state.items.map(({ pendingFile, ...rest }) => rest)
    };

    const jsonString = JSON.stringify(payload, null, 2);
    const jsonBase64 = btoa(unescape(encodeURIComponent(jsonString)));

    filesToUpload.push({
      path: 'data/galeria.json',
      contentBase64: jsonBase64
    });

    if (publishOnlineBtn) {
      publishOnlineBtn.disabled = true;
      publishOnlineBtn.textContent = 'Publicando...';
    }
    showStatus('Enviando alterações para o GitHub e Netlify...');

    try {
      const res = await fetch(PUBLISH_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          commitMessage: 'Atualiza galeria, categorias e ordem via painel LAS TICAS',
          files: filesToUpload
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `Erro na publicação (${res.status}).`);
      }

      state.items = state.items.map((item) => ({ ...item, pendingFile: null }));
      saveLocalState();
      renderCategoriesContainer();

      showStatus('NOVA IMAGEM ADICIONADA');
      showCenterAlert('NOVA IMAGEM ADICIONADA', 'success', 3500);
    } catch (err) {
      showStatus(`Erro ao publicar: ${err.message}`, true);
      showCenterAlert(`ERRO: ${err.message}`, 'error', 4200);
    } finally {
      if (publishOnlineBtn) {
        publishOnlineBtn.disabled = false;
        publishOnlineBtn.textContent = 'Publicar Online';
      }
    }
  }

  function unlockDashboard(passwordUsed) {
    sessionStorage.setItem(AUTH_KEY, '1');
    if (passwordUsed) {
      sessionStorage.setItem(PASS_KEY, passwordUsed);
    }

    if (loginSection) loginSection.style.display = 'none';
    if (dashboardSection) dashboardSection.style.display = 'block';
    if (logoutBtn) logoutBtn.style.display = 'inline-flex';

    enableControls();
    hideStatus();
    renderCategoriesUI();
    renderCategoriesContainer();
    updateAutoImagePath();
  }

  function exitPanel() {
    sessionStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(PASS_KEY);
    window.location.href = 'index.html';
  }

  // Login e Sair
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const typed = (adminPasswordInput?.value || '').trim();
    if (typed !== ADMIN_PASS) {
      if (loginError) loginError.style.display = 'block';
      showCenterAlert('SENHA INCORRETA.', 'error', 2400);
      return;
    }
    if (loginError) loginError.style.display = 'none';
    await loadInitialState();
    unlockDashboard(typed);
  });

  logoutBtn?.addEventListener('click', exitPanel);

  // Adicionar, Editar e Excluir Categorias
  categoryForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const label = (newCategoryNameInput?.value || '').trim();
    if (!label) return;

    const id = slugify(label);
    if (state.categories.some((c) => c.id === id)) {
      showCenterAlert('ESSA CATEGORIA JÁ EXISTE.', 'error', 2400);
      return;
    }

    state.categories.push({
      id,
      label,
      badge: label,
      service: label.toLowerCase().includes('piercing') ? 'Piercing' : 'Tatuagem'
    });

    saveLocalState();
    renderCategoriesUI();
    renderCategoriesContainer();
    categoryForm.reset();
    showStatus(`Categoria "${label}" adicionada. Clique em "Publicar Online" para salvar no site.`);
    showCenterAlert('CATEGORIA ADICIONADA!', 'success', 2400);
  });

  categoryChipsEl?.addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit-cat]');
    if (editBtn) {
      const catId = editBtn.getAttribute('data-edit-cat');
      const cat = state.categories.find((c) => c.id === catId);
      if (!cat) return;

      const updatedName = prompt('Novo nome da categoria:', cat.label);
      if (updatedName === null) return;
      const trimmed = updatedName.trim();
      if (!trimmed) return;

      cat.label = trimmed;
      cat.badge = trimmed;
      saveLocalState();
      renderCategoriesUI();
      renderCategoriesContainer();
      showStatus(`Categoria atualizada para "${trimmed}". Clique em "Publicar Online".`);
      showCenterAlert('CATEGORIA ATUALIZADA!', 'success', 2400);
      return;
    }

    const delBtn = e.target.closest('[data-del-cat]');
    if (delBtn) {
      const catId = delBtn.getAttribute('data-del-cat');
      if (state.categories.length <= 1) {
        showCenterAlert('É PRECISO MANTER AO MENOS UMA CATEGORIA.', 'error', 2600);
        return;
      }

      const cat = state.categories.find((c) => c.id === catId);
      const linkedItems = state.items.filter((i) => i.category === catId);
      const fallbackCat = state.categories.find((c) => c.id !== catId);

      const promptText = linkedItems.length
        ? `A categoria "${cat?.label}" tem ${linkedItems.length} foto(s). Elas serão movidas para "${fallbackCat?.label}". Deseja excluir?`
        : `Excluir a categoria "${cat?.label}"?`;

      if (!confirm(promptText)) return;

      state.categories = state.categories.filter((c) => c.id !== catId);
      if (fallbackCat && linkedItems.length) {
        state.items = state.items.map((item) =>
          item.category === catId
            ? { ...item, category: fallbackCat.id, service: fallbackCat.service }
            : item
        );
      }

      saveLocalState();
      renderCategoriesUI();
      renderCategoriesContainer();
      showStatus('Categoria excluída. Clique em "Publicar Online" para salvar no site.');
      showCenterAlert('CATEGORIA EXCLUÍDA!', 'success', 2400);
    }
  });

  // Formulário de Adicionar / Editar Foto
  itemTitleInput?.addEventListener('input', updateAutoImagePath);

  itemFileInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      pendingImageBase64 = await fileToJpegBase64(file);
      const slug = slugify(itemTitleInput?.value || file.name.replace(/\.[^.]+$/, ''));
      const suffix = Date.now().toString().slice(-4);
      generatedImagePath = `assets/galeria/${slug}-${suffix}.jpg`;
      if (itemImageInput) itemImageInput.value = generatedImagePath;
      showStatus('Imagem carregada em .jpg. Clique em "Salvar Foto" e depois em "Publicar Online".');
    } catch {
      showCenterAlert('ERRO AO CARREGAR A IMAGEM.', 'error', 2600);
    }
  });

  galleryForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = (itemTitleInput?.value || '').trim();
    if (!title) {
      showCenterAlert('PREENCHA O TÍTULO DA FOTO.', 'error', 2400);
      return;
    }

    const catId = itemCategorySelect?.value || state.categories[0]?.id;
    const catObj = state.categories.find((c) => c.id === catId) || state.categories[0];
    const slug = slugify(title);
    const rawPath = (
      itemImageInput?.value ||
      generatedImagePath ||
      `assets/galeria/${slug}.jpg`
    ).trim();
    const finalPath = rawPath.replace(/\.[^/.]+$/, '.jpg');
    const desc = (itemDescInput?.value || '').trim();
    const editingId = editIdInput?.value || '';

    if (editingId) {
      const idx = state.items.findIndex((i) => i.id === editingId);
      if (idx !== -1) {
        state.items[idx] = {
          ...state.items[idx],
          title,
          category: catObj.id,
          service: catObj.service,
          image: finalPath,
          alt: title,
          description: desc,
          pendingFile: pendingImageBase64 || state.items[idx].pendingFile || null
        };
        saveLocalState();
        renderCategoriesUI();
        renderCategoriesContainer();
        resetItemForm();
        showStatus('Foto editada. Clique em "Publicar Online" para enviar ao site.');
        showCenterAlert('FOTO ATUALIZADA!', 'success', 2600);
        return;
      }
    }

    const newItem = {
      id: `${slug}-${Date.now().toString().slice(-4)}`,
      title,
      category: catObj.id,
      service: catObj.service,
      image: finalPath,
      alt: title,
      description: desc,
      pendingFile: pendingImageBase64 || null
    };

    state.items.unshift(newItem);
    saveLocalState();
    renderCategoriesUI();
    renderCategoriesContainer();
    resetItemForm();
    showStatus('Foto salva localmente. Clique em "Publicar Online" para publicar no site.');
    showCenterAlert('NOVA IMAGEM ADICIONADA', 'success', 2800);
  });

  cancelEditBtn?.addEventListener('click', resetItemForm);

  // Ações nos itens (↑ / ↓, Editar, Excluir)
  categoriesContainer?.addEventListener('click', (e) => {
    const upBtn = e.target.closest('[data-move-up]');
    if (upBtn) {
      moveItem(upBtn.getAttribute('data-move-up'), -1);
      return;
    }

    const downBtn = e.target.closest('[data-move-down]');
    if (downBtn) {
      moveItem(downBtn.getAttribute('data-move-down'), 1);
      return;
    }

    const editBtn = e.target.closest('[data-edit-item]');
    if (editBtn) {
      const id = editBtn.getAttribute('data-edit-item');
      const item = state.items.find((i) => i.id === id);
      if (!item) return;

      if (editIdInput) editIdInput.value = item.id;
      if (itemCategorySelect) itemCategorySelect.value = item.category;
      if (itemTitleInput) itemTitleInput.value = item.title;
      if (itemImageInput) itemImageInput.value = item.image;
      if (itemDescInput) itemDescInput.value = item.description;
      generatedImagePath = item.image;
      pendingImageBase64 = item.pendingFile || null;

      if (formHeading) formHeading.textContent = `Editando: ${item.title}`;
      if (cancelEditBtn) cancelEditBtn.style.display = 'inline-flex';
      galleryForm?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const delBtn = e.target.closest('[data-del-item]');
    if (delBtn) {
      const id = delBtn.getAttribute('data-del-item');
      const item = state.items.find((i) => i.id === id);
      if (!item) return;

      if (!confirm(`Excluir "${item.title}"?`)) return;

      state.items = state.items.filter((i) => i.id !== id);
      saveLocalState();
      renderCategoriesUI();
      renderCategoriesContainer();
      showStatus('Foto excluída. Clique em "Publicar Online" para salvar no site.');
      showCenterAlert('FOTO EXCLUÍDA!', 'success', 2400);
    }
  });

  // Baixar JSON e Publicar Online
  downloadJsonBtn?.addEventListener('click', () => {
    const exportObj = {
      updatedAt: new Date().toISOString(),
      categories: state.categories,
      items: state.items.map(({ pendingFile, ...rest }) => rest)
    };
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'galeria.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  publishOnlineBtn?.addEventListener('click', publishToServer);

  // Restaura sessão se já estiver logado
  (async () => {
    if (sessionStorage.getItem(AUTH_KEY) === '1') {
      await loadInitialState();
      unlockDashboard(sessionStorage.getItem(PASS_KEY) || ADMIN_PASS);
    }
  })();
})();