(() => {
  'use strict';

  const AUTH_KEY = 'lasticas_admin_auth_v1';
  const PASS_KEY = 'lasticas_admin_pass_v1';
  const DATA_KEY = 'lasticas_galeria_data_v1';
  const GIST_TOKEN_KEY = 'lasticas_gist_token_v1';
  const ADMIN_PASS = 'lasticas2026';

  // Configuração Cloudinary
  const CLOUDINARY_CLOUD_NAME = 'bkgyh0p3';
  const CLOUDINARY_UPLOAD_PRESET = 'lasticas_unsigned';
  const CLOUDINARY_FOLDER = 'las-ticas/galeria';

  // Configuração GitHub Gist
  const GITHUB_GIST_ID = '82731b403c55fdda7db762575f5bf26b';
  const GITHUB_GIST_FILENAME = 'galeria.json';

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

  // IDs do admin.html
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
  let selectedFileObj = null;
  let uploadedCloudinaryUrl = '';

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

  function applyCloudinaryTransforms(url, transforms = 'f_auto,q_auto') {
    const clean = String(url || '').trim();
    if (!clean) return '';
    if (!clean.includes('res.cloudinary.com') || !clean.includes('/image/upload/')) {
      return clean;
    }
    if (clean.includes(`/image/upload/${transforms}/`)) {
      return clean;
    }
    return clean.replace('/image/upload/', `/image/upload/${transforms}/`);
  }

  function getStoredGistToken() {
    try {
      return (localStorage.getItem(GIST_TOKEN_KEY) || sessionStorage.getItem(GIST_TOKEN_KEY) || '').trim();
    } catch {
      return '';
    }
  }

  function setStoredGistToken(token) {
    const clean = String(token || '').trim();
    try {
      if (clean) {
        localStorage.setItem(GIST_TOKEN_KEY, clean);
        sessionStorage.setItem(GIST_TOKEN_KEY, clean);
      } else {
        localStorage.removeItem(GIST_TOKEN_KEY);
        sessionStorage.removeItem(GIST_TOKEN_KEY);
      }
    } catch {
      // Ignora erro de armazenamento
    }
  }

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
      backdrop.addEventListener('click', () => backdrop.classList.remove('show'));
      document.body.appendChild(backdrop);
    }

    const box = document.getElementById('centerAlertBox');
    if (box) {
      box.textContent = message;
      box.className = `center-alert-box ${type === 'error' ? 'error' : ''}`;
    }

    backdrop.classList.add('show');
    clearTimeout(backdrop._timer);
    backdrop._timer = setTimeout(() => backdrop.classList.remove('show'), duration);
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
        ? raw.categories.map((c) => {
            const label = String(c.label || c.id || 'Categoria').trim();
            return {
              id: slugify(c.id || label),
              label,
              badge: String(c.badge || label).trim(),
              service: c.service === 'Piercing' ? 'Piercing' : 'Tatuagem'
            };
          })
        : [...DEFAULT_CATEGORIES];

    const categoryBySlug = new Map();
    categories.forEach((c) => {
      categoryBySlug.set(c.id, c);
      categoryBySlug.set(slugify(c.label), c);
    });

    const fallbackCat = categories[0]?.id || 'fineline';

    const items = Array.isArray(raw?.items)
      ? raw.items.map((item, idx) => {
          const rawCat = String(item.category || '').trim();
          const matchedCat =
            categoryBySlug.get(rawCat) || categoryBySlug.get(slugify(rawCat));
          const catId = matchedCat ? matchedCat.id : fallbackCat;
          const catObj = categories.find((c) => c.id === catId);
          const slug = slugify(item.title || `foto-${idx + 1}`);
          const image = applyCloudinaryTransforms(
            String(item.image || `assets/galeria/${slug}.jpg`).trim()
          );
          return {
            id: String(item.id || `${slug}-${idx + 1}`),
            title: String(item.title || 'Sem título').trim(),
            category: catId,
            service: item.service || catObj?.service || 'Tatuagem',
            image,
            alt: String(item.alt || item.title || 'Foto da galeria LAS TICAS').trim(),
            description: String(item.description || '').trim()
          };
        })
      : [...DEFAULT_ITEMS];

    return { categories, items };
  }

  function buildPayload() {
    return {
      updatedAt: new Date().toISOString(),
      categories: state.categories,
      items: state.items
    };
  }

  function saveLocalState() {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(buildPayload()));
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
        // Segue para galeria.json local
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
      // Fallback padrão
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
    showStatus('Ordem atualizada localmente. Clique em "Publicar Online" para atualizar o Gist sem deploy.');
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
                const isFirst = globalIdx === 0;
                const isLast = globalIdx === state.items.length - 1;

                return `
                  <div class="admin-item" data-id="${escapeHtml(item.id)}">
                    <div class="admin-item-info">
                      <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" class="admin-thumb" loading="lazy" onerror="this.src='assets/logo-lasticas.jpg'" />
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

  async function uploadToCloudinary(file, titleText) {
    const formData = new FormData();
    const rawName = String(file?.name || 'foto-ios').replace(/\.[^.]+$/, '');
    const extMatch = String(file?.name || '').match(/\.([a-zA-Z0-9]+)$/);
    const ext = extMatch ? extMatch[1].toLowerCase() : '';
    const safeFileName = `${slugify(rawName || 'foto')}${ext ? `.${ext}` : ''}`;

    formData.append('file', file, safeFileName);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    if (CLOUDINARY_FOLDER) {
      formData.append('folder', CLOUDINARY_FOLDER);
    }
    const baseName = `${slugify(titleText || rawName || 'foto')}-${Date.now().toString().slice(-5)}`;
    formData.append('public_id', baseName);

    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUDINARY_CLOUD_NAME)}/image/upload`;
    const res = await fetch(endpoint, {
      method: 'POST',
      body: formData
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.secure_url) {
      throw new Error(data.error?.message || `Falha no upload Cloudinary (${res.status}).`);
    }

    return applyCloudinaryTransforms(data.secure_url, 'f_auto,q_auto');
  }

  async function publishToGist() {
    const jsonText = JSON.stringify(buildPayload(), null, 2);

    let token = getStoredGistToken();
    if (!token) {
      token = (
        prompt('Informe seu GitHub Token (escopo gist) — ele será salvo neste dispositivo:') || ''
      ).trim();
      if (!token) {
        showCenterAlert('ATUALIZAÇÃO CANCELADA.', 'error', 2200);
        return;
      }
      setStoredGistToken(token);
    }

    if (publishOnlineBtn) {
      publishOnlineBtn.disabled = true;
      publishOnlineBtn.textContent = 'Publicando...';
    }
    showStatus('Atualizando galeria no GitHub Gist...');

    try {
      const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(GITHUB_GIST_ID)}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          files: {
            [GITHUB_GIST_FILENAME]: {
              content: jsonText
            }
          }
        })
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setStoredGistToken('');
        }
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Erro ao atualizar Gist (${res.status}).`);
      }

      setStoredGistToken(token);
      showStatus('Galeria publicada no Gist sem disparar deploy na Netlify!');
      showCenterAlert('GIST ATUALIZADO!', 'success', 3200);
    } catch (err) {
      showStatus(`Erro no Gist: ${err.message}`, true);
      showCenterAlert(`ERRO: ${err.message}`, 'error', 4000);
    } finally {
      if (publishOnlineBtn) {
        publishOnlineBtn.disabled = false;
        publishOnlineBtn.textContent = 'Publicar Online';
      }
    }
  }

  function resetItemForm() {
    if (editIdInput) editIdInput.value = '';
    galleryForm?.reset();
    selectedFileObj = null;
    uploadedCloudinaryUrl = '';
    if (formHeading) formHeading.textContent = 'Adicionar Nova Foto';
    if (cancelEditBtn) cancelEditBtn.style.display = 'none';
    if (itemImageInput) itemImageInput.value = '';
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
  }

  function exitPanel() {
    sessionStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(PASS_KEY);
    window.location.href = 'index.html';
  }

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
    showStatus(`Categoria "${label}" salva localmente. Clique em "Publicar Online" para atualizar o Gist.`);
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
      showStatus(`Categoria atualizada para "${trimmed}". Clique em "Publicar Online" para atualizar o Gist.`);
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
      showStatus('Categoria excluída localmente. Clique em "Publicar Online" para atualizar o Gist.');
      showCenterAlert('CATEGORIA EXCLUÍDA!', 'success', 2400);
    }
  });

  itemFileInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      selectedFileObj = null;
      return;
    }

    selectedFileObj = file;
    try {
      if (saveItemBtn) saveItemBtn.disabled = true;
      showStatus('Enviando imagem para o Cloudinary...');
      const url = await uploadToCloudinary(file, itemTitleInput?.value || file.name);
      uploadedCloudinaryUrl = url;
      selectedFileObj = null;
      if (itemImageInput) itemImageInput.value = url;
      showStatus('Imagem enviada ao Cloudinary com f_auto,q_auto. Clique em "Salvar Foto".');
      showCenterAlert('UPLOAD CONCLUÍDO!', 'success', 2200);
    } catch (err) {
      showStatus(`Erro no upload: ${err.message}`, true);
      showCenterAlert(`ERRO: ${err.message}`, 'error', 3600);
    } finally {
      if (saveItemBtn) saveItemBtn.disabled = false;
    }
  });

  galleryForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = (itemTitleInput?.value || '').trim();
    if (!title) {
      showCenterAlert('PREENCHA O TÍTULO DA FOTO.', 'error', 2400);
      return;
    }

    try {
      if (saveItemBtn) saveItemBtn.disabled = true;

      if (selectedFileObj && !uploadedCloudinaryUrl) {
        showStatus('Enviando imagem para o Cloudinary...');
        uploadedCloudinaryUrl = await uploadToCloudinary(selectedFileObj, title);
        selectedFileObj = null;
      }

      const catId = itemCategorySelect?.value || state.categories[0]?.id;
      const catObj = state.categories.find((c) => c.id === catId) || state.categories[0];
      const slug = slugify(title);
      const editingId = editIdInput?.value || '';
      const existingItem = editingId ? state.items.find((i) => i.id === editingId) : null;

      const rawImage =
        uploadedCloudinaryUrl ||
        itemImageInput?.value ||
        existingItem?.image ||
        `assets/galeria/${slug}.jpg`;
      const finalImage = applyCloudinaryTransforms(rawImage.trim());
      const desc = (itemDescInput?.value || '').trim();

      if (existingItem) {
        const idx = state.items.findIndex((i) => i.id === editingId);
        state.items[idx] = {
          ...existingItem,
          title,
          category: catObj.id,
          service: catObj.service,
          image: finalImage,
          alt: title,
          description: desc
        };
        saveLocalState();
        renderCategoriesUI();
        renderCategoriesContainer();
        resetItemForm();
        showStatus('Foto atualizada localmente. Clique em "Publicar Online" para atualizar o Gist.');
        showCenterAlert('FOTO ATUALIZADA!', 'success', 2600);
        return;
      }

      const newItem = {
        id: `${slug}-${Date.now().toString().slice(-4)}`,
        title,
        category: catObj.id,
        service: catObj.service,
        image: finalImage,
        alt: title,
        description: desc
      };

      state.items.unshift(newItem);
      saveLocalState();
      renderCategoriesUI();
      renderCategoriesContainer();
      resetItemForm();
      showStatus('Foto adicionada localmente. Clique em "Publicar Online" para atualizar o Gist sem deploy.');
      showCenterAlert('NOVA IMAGEM ADICIONADA', 'success', 2800);
    } catch (err) {
      showStatus(`Erro ao salvar foto: ${err.message}`, true);
      showCenterAlert(`ERRO: ${err.message}`, 'error', 3600);
    } finally {
      if (saveItemBtn) saveItemBtn.disabled = false;
    }
  });

  cancelEditBtn?.addEventListener('click', resetItemForm);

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
      uploadedCloudinaryUrl = item.image;
      selectedFileObj = null;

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
      showStatus('Foto removida localmente. Clique em "Publicar Online" para atualizar o Gist.');
      showCenterAlert('FOTO EXCLUÍDA!', 'success', 2400);
    }
  });

  downloadJsonBtn?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(buildPayload(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'galeria.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  publishOnlineBtn?.addEventListener('click', publishToGist);

  (async () => {
    if (sessionStorage.getItem(AUTH_KEY) === '1') {
      await loadInitialState();
      unlockDashboard(sessionStorage.getItem(PASS_KEY) || ADMIN_PASS);
    }
  })();
})();