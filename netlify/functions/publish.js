const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'lasticas2026';

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Método não permitido.' })
    };
  }

  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || 'main';

  if (!token || !owner || !repo) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'Variáveis GITHUB_TOKEN, GITHUB_OWNER ou GITHUB_REPO não configuradas no Netlify.'
      })
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Corpo da requisição inválido.' })
    };
  }

  if (payload.password !== ADMIN_PASSWORD) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ error: 'Palavra-passe inválida.' })
    };
  }

  const files = Array.isArray(payload.files) ? payload.files : [];
  if (!files.length) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Nenhum ficheiro enviado para publicação.' })
    };
  }

  const ghHeaders = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'LAS-TICAS-Admin-Function'
  };

  try {
    const results = [];

    for (const file of files) {
      if (!file || !file.path || typeof file.contentBase64 !== 'string') {
        continue;
      }

      const cleanPath = String(file.path).replace(/^\/+/, '');
      const encodedPath = cleanPath
        .split('/')
        .map(encodeURIComponent)
        .join('/');

      const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}`;

      let existingSha = null;
      const getResp = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
        method: 'GET',
        headers: ghHeaders
      });

      if (getResp.ok) {
        const currentFile = await getResp.json();
        existingSha = currentFile.sha || null;
      } else if (getResp.status !== 404) {
        const errText = await getResp.text();
        throw new Error(`Erro ao consultar ${cleanPath} (${getResp.status}): ${errText}`);
      }

      const putBody = {
        message: payload.commitMessage || `Atualiza ${cleanPath} via painel LAS TICAS`,
        content: file.contentBase64,
        branch
      };

      if (existingSha) {
        putBody.sha = existingSha;
      }

      const putResp = await fetch(apiUrl, {
        method: 'PUT',
        headers: ghHeaders,
        body: JSON.stringify(putBody)
      });

      if (!putResp.ok) {
        const errData = await putResp.json().catch(() => ({}));
        throw new Error(
          errData.message || `Falha ao enviar ${cleanPath} para o GitHub (${putResp.status}).`
        );
      }

      const putData = await putResp.json();
      results.push({
        path: cleanPath,
        sha: putData.content?.sha || null
      });
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ok: true,
        published: results.length,
        files: results
      })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: err.message || 'Erro interno ao publicar no GitHub.'
      })
    };
  }
};