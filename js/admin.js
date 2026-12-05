const ADMIN_PASS = 'lasticas2026';
const AUTH_KEY = 'lasticas_admin_auth_v1';
const DRAFT_KEY = 'lasticas_gallery_draft_v1';
const CATEGORIES_KEY = 'lasticas_gallery_categories_v1';
const CONFIG_KEY = 'lasticas_github_config_v1';

// Nunca coloque o token real aqui; guarde-o apenas no localStorage do navegador
const DEFAULT_GH_CONFIG = {
  owner: 'silvawillyamwsp-oss',
  repo: 'las-ticas',
  branch: 'main',
  token: ''
};

const DEFAULT_CATEGORIES = [
  { id: 'fine-line', label: 'Fine Line & Floral' },
  { id: 'blackwork', label: 'Blackwork & Sombras' },
  { id: 'piercing', label: 'Piercing' }
];

let categories = [...DEFAULT_CATEGORIES];
let galleryItems = [];
let pendingUploads = {}; // { 'assets/galeria/arquivo.jpg': { base64, previewUrl } }

const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const adminPassword = document.getElementById('adminPassword');
const loginError = document.getElementById('loginError');
const logoutBtn = document.getElementById('logoutBtn');

const ghOwnerInput = document.getElementById('ghOwner');
const ghRepoInput = document.getElementById('ghRepo');
const ghBranchInput = document.getElementById('ghBranch');
const ghTokenInput = document.getElementById('ghToken');

const publishOnlineBtn = document.getElementById('publishOnlineBtn');
const downloadJsonBtn = document.getElementById('downloadJsonBtn');
const statusBanner = document.getElementById('statusBanner');

const categoryForm = document.getElementById('categoryForm');
const newCategoryNameInput = document.getElementById('newCategoryName');
const categoryChipsEl = document.getElementById('categoryChips');

const galleryForm = document.getElementById('galleryForm');
const formHeading = document.getElementById('formHeading');
const editIdInput = document.getElementById('editId');
const itemCategoryInput = document.getElementById('itemCategory');
const itemTitleInput = document.getElementById('itemTitle');
const itemImageInput = document.getElementById('itemImage');
const itemFileInput = document.getElementById('itemFile');
const itemDescInput = document.getElementById('itemDesc');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const categoriesContainer = document.getElementById('categoriesContainer');

function showStatus(message, isError = false) {
  statusBanner.textContent = message;
  statusBanner.classList.toggle('error', Boolean(isError));
  statusBanner.style.display = 'block';
}

function getGhConfig() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}');
  } catch (_) {
    saved = {};
  }

  const inputToken = typeof ghTokenInput?.value === 'string' ? ghTokenInput.value.trim() : '';
  const savedToken = typeof saved.token === 'string' ? saved.token.trim() : '';
  const defaultToken = typeof DEFAULT_GH_CONFIG.token === 'string' ? DEFAULT_GH_CONFIG.token.trim() : '';

  return {
    owner: (saved.owner || ghOwnerInput?.value || DEFAULT_GH_CONFIG.owner).trim(),
    repo: (saved.repo || ghRepoInput?.value || DEFAULT_GH_CONFIG.repo).trim(),
    branch: (saved.branch || ghBranchInput?.value || DEFAULT_GH_CONFIG.branch).trim(),
    token: savedToken || inputToken || defaultToken
  };
}

function slugify(text) {
  return (
    String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  );
}

function humanizeCategoryId(catId) {
  const clean = String(catId || '').trim();
  if (!clean) return 'Geral';
  return clean
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function saveState() {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(galleryItems));
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  } catch (err) {
    console.warn('Não foi possível salvar no localStorage:', err);
  }
}

function syncCategoriesWithItems() {
  const knownIds = new Set(categories.map((c) => c.id));
  galleryItems.forEach((item) => {
    const catId = String(item.category || '').trim();
    if (catId && !knownIds.has(catId)) {
      knownIds.add(catId);
      categories.push({
        id: catId,
        label: item.categoryLabel || humanizeCategoryId(catId)
      });
    }
  });
  if (categories.length === 0) {
    categories = [...DEFAULT_CATEGORIES];
  }
}

function renderCategorySelect(selectedId) {
  const current = selectedId || itemCategoryInput.value || categories[0]?.id || 'fine-line';
  itemCategoryInput.innerHTML = '';
  categories.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat.id;
    opt.textContent = cat.label;
    itemCategoryInput.appendChild(opt);
  });
  itemCategoryInput.value = categories.some((c) => c.id === current)
    ? current
    : categories[0]?.id || '';
}

function renderCategoryChips() {
  categoryChipsEl.innerHTML = '';
  categories.forEach((cat) => {
    const chip = document.createElement('span');
    chip.className = 'category-chip';

    const labelSpan = document.createElement('span');
    labelSpan.textContent = cat.label;

    chip.appendChild(labelSpan);

    if (categories.length > 1) {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'category-chip-remove';
      removeBtn.title = `Excluir categoria ${cat.label}`;
      removeBtn.setAttribute('aria-label', `Excluir categoria ${cat.label}`);
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', () => deleteCategory(cat.id));
      chip.appendChild(removeBtn);
    }

    categoryChipsEl.appendChild(chip);
  });
}

function addCategory(name) {
  const cleanLabel = String(name || '').trim();
  if (!cleanLabel) {
    showStatus('Digite um nome para a categoria.', true);
    return;
  }

  let id = slugify(cleanLabel) || `categoria-${Date.now()}`;
  if (categories.some((c) => c.id === id)) {
    id = `${id}-${Date.now().toString().slice(-3)}`;
  }

  categories.push({ id, label: cleanLabel });
  saveState();
  renderCategorySelect(id);
  renderCategoryChips();
  renderCategories();
  showStatus(`Categoria "${cleanLabel}" adicionada. Clique em "Publicar Online" para aplicar no site.`);
}

function deleteCategory(catId) {
  const target = categories.find((c) => c.id === catId);
  if (!target) return;
  if (categories.length <= 1) {
    showStatus('É necessário manter ao menos uma categoria na galeria.', true);
    return;
  }

  const count = galleryItems.filter((item) => item.category === catId).length;
  const fallback = categories.find((c) => c.id !== catId);
  const confirmMsg =
    count > 0
      ? `Excluir a categoria "${target.label}"? As ${count} foto(s) nela serão movidas para "${fallback.label}".`
      : `Deseja excluir a categoria "${target.label}"?`;

  if (!confirm(confirmMsg)) return;

  if (count > 0 && fallback) {
    galleryItems = galleryItems.map((item) =>
      item.category === catId ? { ...item, category: fallback.id } : item
    );
  }

  categories = categories.filter((c) => c.id !== catId);
  saveState();
  renderCategorySelect(fallback?.id);
  renderCategoryChips();
  renderCategories();
  showStatus(`Categoria "${target.label}" removida. Clique em "Publicar Online" para aplicar no site.`);
}

categoryForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addCategory(newCategoryNameInput.value);
  newCategoryNameInput.value = '';
});

async function loadInitialGallery() {
  try {
    const savedCats = localStorage.getItem(CATEGORIES_KEY);
    if (savedCats) {
      const parsedCats = JSON.parse(savedCats);
      if (Array.isArray(parsedCats) && parsedCats.length > 0) {
        categories = parsedCats;
      }
    }
  } catch (_) {}

  try {
    const draftRaw = localStorage.getItem(DRAFT_KEY);
    if (draftRaw) {
      const parsedDraft = JSON.parse(draftRaw);
      if (Array.isArray(parsedDraft) && parsedDraft.length > 0) {
        galleryItems = parsedDraft;
        syncCategoriesWithItems();
        renderCategorySelect();
        renderCategoryChips();
        renderCategories();
        return;
      }
    }
  } catch (_) {}

  try {
    const response = await fetch(`data/galeria.json?t=${Date.now()}`, { cache: 'no-store' });
    if (response.ok) {
      const data = await response.json();
      galleryItems = Array.isArray(data) ? data : [];
      syncCategoriesWithItems();
      saveState();
      renderCategorySelect();
      renderCategoryChips();
      renderCategories();
      return;
    }
  } catch (err) {
    console.warn('Falha ao carregar data/galeria.json:', err);
  }

  galleryItems = [];
  syncCategoriesWithItems();
  renderCategorySelect();
  renderCategoryChips();
  renderCategories();
}

function fileToJpgBase64(file, quality = 0.86, maxWidth = 1600) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo selecionado.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.split(',')[1];
        resolve({ base64, dataUrl });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function buildAutoImagePath(titleText, fileName) {
  const rawBase = titleText || (fileName ? fileName.replace(/\.[^.]+$/, '') : 'foto');
  const slug = slugify(rawBase) || 'foto';
  return `assets/galeria/${slug}-${Date.now()}.jpg`;
}

itemFileInput.addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;

  try {
    showStatus('Convertendo imagem para .jpg e gerando caminho automático...');
    const { base64, dataUrl } = await fileToJpgBase64(file);
    const filePath = buildAutoImagePath(itemTitleInput.value, file.name);

    itemImageInput.value = filePath;
    pendingUploads[filePath] = { base64, previewUrl: dataUrl };
    showStatus(`Imagem pronta (${filePath}). Clique em "Salvar Foto" e depois em "Publicar Online".`);
  } catch (err) {
    showStatus(err.message || 'Erro ao processar imagem.', true);
  }
});

function resetForm(defaultCategory) {
  const fallbackCat = defaultCategory || categories[0]?.id || 'fine-line';
  editIdInput.value = '';
  formHeading.textContent = 'Adicionar Nova Foto';
  renderCategorySelect(fallbackCat);
  itemTitleInput.value = '';
  itemImageInput.value = '';
  itemFileInput.value = '';
  itemDescInput.value = '';
  cancelEditBtn.style.display = 'none';
}

cancelEditBtn.addEventListener('click', () => {
  resetForm(itemCategoryInput.value);
});

galleryForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const title = itemTitleInput.value.trim();
  const category = itemCategoryInput.value || categories[0]?.id || 'fine-line';
  const description = itemDescInput.value ? itemDescInput.value.trim() : '';
  const editingId = editIdInput.value;
  const existingItem = editingId
    ? galleryItems.find((entry) => String(entry.id) === String(editingId))
    : null;

  let image = itemImageInput.value.trim();
  if (!image && existingItem?.image) {
    image = existingItem.image;
  }
  if (!image && itemFileInput.files?.[0]) {
    image = buildAutoImagePath(title, itemFileInput.files[0].name);
  }

  if (!title) {
    showStatus('Preencha o título antes de salvar.', true);
    return;
  }

  if (!image) {
    showStatus('Selecione uma foto antes de salvar.', true);
    return;
  }

  if (editingId && existingItem) {
    galleryItems = galleryItems.map((item) =>
      String(item.id) === String(editingId)
        ? { ...item, title, category, image, description }
        : item
    );
    showStatus(`Item "${title}" atualizado. Clique em "Publicar Online" para enviar ao site.`);
  } else {
    const newItem = {
      id: `item-${Date.now()}`,
      title,
      category,
      image,
      description
    };
    galleryItems.unshift(newItem);
    showStatus(`Item "${title}" adicionado. Clique em "Publicar Online" para enviar ao site.`);
  }

  saveState();
  renderCategories();
  resetForm(category);
});

function startEditItem(id) {
  const item = galleryItems.find((entry) => String(entry.id) === String(id));
  if (!item) return;

  editIdInput.value = item.id;
  formHeading.textContent = 'Editar Foto';
  renderCategorySelect(item.category);
  itemTitleInput.value = item.title || '';
  itemImageInput.value = item.image || '';
  itemFileInput.value = '';
  itemDescInput.value = item.description || '';
  cancelEditBtn.style.display = 'inline-flex';
  galleryForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function deleteItem(id) {
  const item = galleryItems.find((entry) => String(entry.id) === String(id));
  const label = item ? `"${item.title}"` : 'este item';
  if (!confirm(`Deseja remover ${label} da galeria?`)) return;

  galleryItems = galleryItems.filter((entry) => String(entry.id) !== String(id));
  saveState();
  renderCategories();
  showStatus('Item removido do rascunho. Clique em "Publicar Online" para aplicar no site.');
}

function renderCategories() {
  categoriesContainer.innerHTML = '';

  categories.forEach((cat) => {
    const itemsInCat = galleryItems.filter((item) => item.category === cat.id);

    const section = document.createElement('section');
    section.className = 'category-section';

    const header = document.createElement('div');
    header.className = 'category-header';

    const left = document.createElement('div');
    left.className = 'category-header-left';

    const h2 = document.createElement('h2');
    h2.className = 'category-title';
    h2.textContent = cat.label;

    const badge = document.createElement('span');
    badge.className = 'category-count';
    badge.textContent = String(itemsInCat.length);

    left.append(h2, badge);

    const right = document.createElement('div');
    right.className = 'category-header-right';

    const addCatBtn = document.createElement('button');
    addCatBtn.type = 'button';
    addCatBtn.className = 'btn-outline btn-sm';
    addCatBtn.textContent = '+ Adicionar nesta categoria';
    addCatBtn.addEventListener('click', () => {
      resetForm(cat.id);
      itemTitleInput.focus();
    });

    right.appendChild(addCatBtn);

    if (categories.length > 1) {
      const delCatBtn = document.createElement('button');
      delCatBtn.type = 'button';
      delCatBtn.className = 'btn-outline btn-sm';
      delCatBtn.textContent = 'Excluir categoria';
      delCatBtn.addEventListener('click', () => deleteCategory(cat.id));
      right.appendChild(delCatBtn);
    }

    header.append(left, right);
    section.appendChild(header);

    const list = document.createElement('div');
    list.className = 'items-list';

    if (itemsInCat.length === 0) {
      const emptyMsg = document.createElement('p');
      emptyMsg.style.color = '#9f9890';
      emptyMsg.style.fontSize = '0.84rem';
      emptyMsg.style.margin = '4px 0 0';
      emptyMsg.textContent = 'Nenhuma foto cadastrada nesta categoria ainda.';
      list.appendChild(emptyMsg);
    } else {
      itemsInCat.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'admin-item';

        const info = document.createElement('div');
        info.className = 'admin-item-info';

        const img = document.createElement('img');
        img.className = 'admin-thumb';
        img.alt = item.title || 'Foto da galeria';
        const uploadEntry = pendingUploads[item.image];
        img.src = uploadEntry ? uploadEntry.previewUrl : `${item.image}?t=${Date.now()}`;

        const meta = document.createElement('div');
        meta.className = 'admin-item-meta';

        const titleEl = document.createElement('p');
        titleEl.className = 'admin-item-title';
        titleEl.textContent = item.title || 'Sem título';

        const descEl = document.createElement('p');
        descEl.className = 'admin-item-desc';
        descEl.textContent = item.description || '';

        const pathEl = document.createElement('p');
        pathEl.className = 'admin-item-path';
        pathEl.textContent = item.image || '';

        meta.append(titleEl, descEl, pathEl);
        info.append(img, meta);

        const actions = document.createElement('div');
        actions.className = 'admin-item-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn-outline btn-sm';
        editBtn.textContent = '✎ Editar';
        editBtn.addEventListener('click', () => startEditItem(item.id));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-outline btn-sm';
        delBtn.textContent = '🗑 Excluir';
        delBtn.addEventListener('click', () => deleteItem(item.id));

        actions.append(editBtn, delBtn);
        row.append(info, actions);
        list.appendChild(row);
      });
    }

    section.appendChild(list);
    categoriesContainer.appendChild(section);
  });
}

function toUtf8Base64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function getFileSha(config, filePath) {
  const encodedPath = encodeURIComponent(filePath).replace(/%2F/g, '/');
  const url = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${encodedPath}?ref=${encodeURIComponent(config.branch)}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/vnd.github+json'
    }
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Erro ao consultar ${filePath} (${res.status}): ${errText}`);
  }
  const json = await res.json();
  return json.sha || null;
}

async function putFileToGithub(config, filePath, base64Content, commitMessage) {
  const sha = await getFileSha(config, filePath);
  const encodedPath = encodeURIComponent(filePath).replace(/%2F/g, '/');
  const url = `https://api.github.com/repos/${config.owner}/${config.repo}/contents/${encodedPath}`;

  const body = {
    message: commitMessage,
    content: base64Content,
    branch: config.branch
  };
  if (sha) body.sha = sha;

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Falha ao enviar ${filePath} (${res.status}): ${errText}`);
  }
}

publishOnlineBtn.addEventListener('click', async () => {
  const config = getGhConfig();
  if (!config.token) {
    showStatus('Token do GitHub não encontrado no navegador. Salve a configuração no localStorage antes de publicar.', true);
    return;
  }

  publishOnlineBtn.disabled = true;
  showStatus('Enviando imagens e atualizando data/galeria.json no GitHub...');

  try {
    const activePaths = new Set(galleryItems.map((item) => item.image));

    for (const [filePath, uploadData] of Object.entries(pendingUploads)) {
      if (activePaths.has(filePath)) {
        await putFileToGithub(
          config,
          filePath,
          uploadData.base64,
          `Add ${filePath} via LAS TICAS admin`
        );
        delete pendingUploads[filePath];
      }
    }

    const jsonContent = JSON.stringify(galleryItems, null, 2);
    await putFileToGithub(
      config,
      'data/galeria.json',
      toUtf8Base64(jsonContent),
      'Update data/galeria.json via LAS TICAS admin'
    );

    saveState();
    renderCategories();
    showStatus('Publicado com sucesso no GitHub! O Netlify atualizará o site em instantes.');
  } catch (err) {
    showStatus(err.message || 'Erro ao publicar online.', true);
  } finally {
    publishOnlineBtn.disabled = false;
  }
});

downloadJsonBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(galleryItems, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'galeria.json';
  a.click();
  URL.revokeObjectURL(url);
});

function setAuthenticated(isAuth) {
  if (isAuth) {
    sessionStorage.setItem(AUTH_KEY, '1');
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    logoutBtn.style.display = 'inline-flex';
    loadInitialGallery();
  } else {
    sessionStorage.removeItem(AUTH_KEY);
    loginSection.style.display = 'block';
    dashboardSection.style.display = 'none';
    logoutBtn.style.display = 'none';
  }
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (adminPassword.value === ADMIN_PASS) {
    loginError.style.display = 'none';
    setAuthenticated(true);
  } else {
    loginError.style.display = 'block';
  }
});

logoutBtn.addEventListener('click', () => {
  adminPassword.value = '';
  setAuthenticated(false);
});

if (sessionStorage.getItem(AUTH_KEY) === '1') {
  setAuthenticated(true);
}