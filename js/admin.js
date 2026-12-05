(() => {
  const DRAFT_KEY = 'lasticas_gallery_draft_v1';
  const AUTH_KEY = 'lasticas_admin_auth_v1';
  const GH_CFG_KEY = 'lasticas_gh_cfg_v1';
  const ADMIN_PASS = 'lasticas2026'; // Altere para a senha desejada

  const CATEGORIES = ['fineline', 'blackwork', 'piercing'];

  const loginSection = document.getElementById('loginSection');
  const adminPanelSection = document.getElementById('adminPanelSection');
  const loginForm = document.getElementById('loginForm');
  const logoutBtn = document.getElementById('logoutBtn');
  const statusMsg = document.getElementById('statusMsg');

  const ghOwnerInput = document.getElementById('ghOwner');
  const ghRepoInput = document.getElementById('ghRepo');
  const ghBranchInput = document.getElementById('ghBranch');
  const ghTokenInput = document.getElementById('ghToken');

  const itemForm = document.getElementById('itemForm');
  const formTitle = document.getElementById('formTitle');
  const editId = document.getElementById('editId');
  const itemTitle = document.getElementById('itemTitle');
  const itemCategory = document.getElementById('itemCategory');
  const itemService = document.getElementById('itemService');
  const itemImageUrl = document.getElementById('itemImageUrl');
  const itemImageFile = document.getElementById('itemImageFile');
  const itemDesc = document.getElementById('itemDesc');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const saveBtn = document.getElementById('saveBtn');

  let pendingUploads = [];

  function setStatus(msg) {
    if (statusMsg) statusMsg.textContent = msg;
  }

  function getBadgeByCategory(cat) {
    if (cat === 'piercing') return 'Piercing';
    if (cat === 'blackwork') return 'Blackwork';
    return 'Fine Line';
  }

  function getDefaultServiceByCategory(cat) {
    return cat === 'piercing' ? 'Body Piercing' : 'Tatuagem';
  }

  // Ajusta o serviço automaticamente ao trocar a categoria (quando não está editando)
  itemCategory.addEventListener('change', () => {
    if (!editId.value) {
      itemService.value = getDefaultServiceByCategory(itemCategory.value);
    }
  });

  function loadGhConfig() {
    try {
      const cfg = JSON.parse(localStorage.getItem(GH_CFG_KEY) || '{}');
      if (cfg.owner) ghOwnerInput.value = cfg.owner;
      if (cfg.repo) ghRepoInput.value = cfg.repo;
      if (cfg.branch) ghBranchInput.value = cfg.branch;
      if (cfg.token) ghTokenInput.value = cfg.token;
    } catch {}
  }

  function saveGhConfig() {
    localStorage.setItem(GH_CFG_KEY, JSON.stringify({
      owner: ghOwnerInput.value.trim(),
      repo: ghRepoInput.value.trim(),
      branch: ghBranchInput.value.trim() || 'main',
      token: ghTokenInput.value.trim()
    }));
  }

  [ghOwnerInput, ghRepoInput, ghBranchInput, ghTokenInput].forEach(el => {
    el.addEventListener('change', saveGhConfig);
  });

  async function fetchRemoteGallery() {
    try {
      const res = await fetch(`data/galeria.json?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch {}
    return [];
  }

  function loadItems() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  }

  function saveItems(items) {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(items));
    renderAllCategories(items);
  }

  function fileToJpgDataUrl(file, maxWidth = 1200, quality = 0.84) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const reader = new FileReader();

      reader.onload = e => {
        img.onload = () => {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#141414';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function slugify(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'foto';
  }

  function setLoggedIn(logged) {
    sessionStorage.setItem(AUTH_KEY, logged ? '1' : '0');
    loginSection.classList.toggle('hidden', logged);
    adminPanelSection.classList.toggle('hidden', !logged);
    logoutBtn.classList.toggle('hidden', !logged);
    if (logged) {
      loadGhConfig();
      initPanel();
    }
  }

  async function initPanel() {
    let items = loadItems();
    if (!items.length) {
      items = await fetchRemoteGallery();
      saveItems(items);
    } else {
      renderAllCategories(items);
    }
  }

  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    if (document.getElementById('adminPass').value === ADMIN_PASS) {
      setLoggedIn(true);
    } else {
      alert('Senha incorreta.');
    }
  });

  logoutBtn.addEventListener('click', () => setLoggedIn(false));

  function resetForm(presetCat = 'fineline') {
    editId.value = '';
    formTitle.textContent = 'Adicionar Nova Foto';
    saveBtn.textContent = 'Salvar Foto';
    itemForm.reset();
    itemCategory.value = presetCat;
    itemService.value = getDefaultServiceByCategory(presetCat);
    cancelEditBtn.classList.add('hidden');
  }

  cancelEditBtn.addEventListener('click', () => resetForm(itemCategory.value));

  // Botões "+ Adicionar nesta categoria"
  document.querySelectorAll('[data-quick-add]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-quick-add');
      resetForm(cat);
      itemForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      itemTitle.focus();
    });
  });

  itemForm.addEventListener('submit', async e => {
    e.preventDefault();
    const items = loadItems();
    const id = editId.value || String(Date.now());
    const existing = items.find(i => i.id === id);
    const title = itemTitle.value.trim();
    const category = itemCategory.value;

    let imagePath = itemImageUrl.value.trim() || (existing ? existing.image : 'assets/galeria/tattoo-floral.jpg');

    if (itemImageFile.files && itemImageFile.files[0]) {
      const jpgDataUrl = await fileToJpgDataUrl(itemImageFile.files[0]);
      const filename = `${slugify(title)}-${Date.now()}.jpg`;
      imagePath = `assets/galeria/${filename}`;
      const base64Clean = jpgDataUrl.split(',')[1];
      pendingUploads.push({ path: imagePath, base64: base64Clean });
    }

    const record = {
      id,
      title,
      category,
      badge: getBadgeByCategory(category),
      service: itemService.value,
      image: imagePath,
      alt: title,
      desc: itemDesc.value.trim()
    };

    const nextItems = existing
      ? items.map(i => (i.id === id ? record : i))
      : [record, ...items];

    saveItems(nextItems);
    resetForm(category);
    setStatus('Alteração salva localmente. Clique em "Publicar Online" para atualizar no site.');
  });

  function renderAllCategories(items) {
    CATEGORIES.forEach(cat => {
      const listEl = document.getElementById(`list-${cat}`);
      const countEl = document.getElementById(`count-${cat}`);
      if (!listEl || !countEl) return;

      const filtered = items.filter(item => item.category === cat);
      countEl.textContent = String(filtered.length);

      if (!filtered.length) {
        listEl.innerHTML = `<p class="empty-cat">Nenhuma foto cadastrada nesta categoria.</p>`;
        return;
      }

      listEl.innerHTML = filtered.map(item => `
        <div class="admin-item">
          <img src="${item.image}" alt="${item.alt || item.title}" />
          <div>
            <strong>${item.title}</strong>
            <small>${item.desc}</small>
            <small style="opacity:0.7;">${item.image}</small>
          </div>
          <div class="item-btns">
            <button type="button" class="btn-mini" data-edit="${item.id}">
              <i class="fas fa-pen"></i> Editar
            </button>
            <button type="button" class="btn-mini danger" data-del="${item.id}">
              <i class="fas fa-trash"></i> Excluir
            </button>
          </div>
        </div>
      `).join('');
    });

    // Eventos de Editar
    document.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = loadItems().find(i => i.id === btn.getAttribute('data-edit'));
        if (!target) return;
        editId.value = target.id;
        formTitle.textContent = 'Editar Foto';
        saveBtn.textContent = 'Atualizar Foto';
        itemCategory.value = target.category;
        itemTitle.value = target.title;
        itemService.value = target.service || getDefaultServiceByCategory(target.category);
        itemImageUrl.value = target.image;
        itemDesc.value = target.desc;
        cancelEditBtn.classList.remove('hidden');
        itemForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Eventos de Excluir
    document.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = loadItems().find(i => i.id === btn.getAttribute('data-del'));
        if (!target) return;
        if (!confirm(`Excluir "${target.title}" desta categoria?`)) return;
        saveItems(loadItems().filter(i => i.id !== target.id));
        setStatus(`"${target.title}" removido da lista. Clique em "Publicar Online" para aplicar no site.`);
      });
    });
  }

  async function ghPutFile(owner, repo, branch, token, filePath, base64Content, message) {
    const apiBase = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };

    let sha;
    const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(branch)}`, { headers });
    if (getRes.ok) {
      const existing = await getRes.json();
      sha = existing.sha;
    }

    const putRes = await fetch(apiBase, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message,
        content: base64Content,
        branch,
        ...(sha ? { sha } : {})
      })
    });

    if (!putRes.ok) {
      const errData = await putRes.json().catch(() => ({}));
      throw new Error(errData.message || `Falha ao enviar ${filePath}`);
    }
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  document.getElementById('publishGithubBtn').addEventListener('click', async () => {
    saveGhConfig();
    const owner = ghOwnerInput.value.trim();
    const repo = ghRepoInput.value.trim();
    const branch = ghBranchInput.value.trim() || 'main';
    const token = ghTokenInput.value.trim();

    if (!owner || !repo || !token) {
      alert('Preencha Usuário/Org, Repositório e Token do GitHub para publicar online.');
      return;
    }

    try {
      setStatus('Publicando imagens e categorias no GitHub...');

      for (const upload of pendingUploads) {
        await ghPutFile(owner, repo, branch, token, upload.path, upload.base64, `Add ${upload.path}`);
      }
      pendingUploads = [];

      const jsonStr = JSON.stringify(loadItems(), null, 2);
      await ghPutFile(owner, repo, branch, token, 'data/galeria.json', utf8ToBase64(jsonStr), 'Update galeria.json via admin');

      setStatus('Publicado com sucesso! O Netlify atualizará o site em instantes.');
    } catch (err) {
      setStatus(`Erro ao publicar: ${err.message}`);
    }
  });

  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(loadItems(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'galeria.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  if (sessionStorage.getItem(AUTH_KEY) === '1') {
    setLoggedIn(true);
  }
})();