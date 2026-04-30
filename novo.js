const fetchOriginal = window.fetch;

window.fetch = async function(requisicao, configuracoes) {
    const urlString = requisicao.toString();

    if (urlString.includes('/api/')) {
        const urlLimpa = urlString.split('?')[0];
        const partesUrl = urlLimpa.split('/api/')[1].split('/');
        const endpoint = partesUrl[0];
        const idItem = partesUrl[1];
        const metodoStr = configuracoes ? configuracoes.method : 'GET';
        const metodo = metodoStr || 'GET';

        let dadosSalvos = localStorage.getItem(endpoint);
        let listaDados = [];

        if (!dadosSalvos) {
            try {
                const respostaJson = await fetchOriginal(`./data/${endpoint}.json`);
                if (respostaJson.ok) {
                    listaDados = await respostaJson.json();
                }
            } catch (erro) {}
            localStorage.setItem(endpoint, JSON.stringify(listaDados));
        } else {
            listaDados = JSON.parse(dadosSalvos);
        }

        if (metodo === 'GET') {
            const dadosResposta = idItem ? listaDados.find(item => String(item.id) === String(idItem)) : listaDados;
            return new Response(JSON.stringify(dadosResposta), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        if (metodo === 'POST') {
            const novoCorpo = JSON.parse(configuracoes.body);
            novoCorpo.id = Date.now().toString();
            listaDados.push(novoCorpo);
            localStorage.setItem(endpoint, JSON.stringify(listaDados));
            return new Response(JSON.stringify(novoCorpo), { status: 201 });
        }

        if (metodo === 'PUT') {
            const corpoAtualizacao = JSON.parse(configuracoes.body);
            const indice = listaDados.findIndex(item => String(item.id) === String(idItem));
            if (indice !== -1) {
                listaDados[indice] = Object.assign({}, listaDados[indice], corpoAtualizacao);
                localStorage.setItem(endpoint, JSON.stringify(listaDados));
                return new Response(JSON.stringify(listaDados[indice]), { status: 200 });
            }
            return new Response(null, { status: 404 });
        }

        if (metodo === 'DELETE') {
            listaDados = listaDados.filter(item => String(item.id) !== String(idItem));
            localStorage.setItem(endpoint, JSON.stringify(listaDados));
            return new Response(null, { status: 204 });
        }
    }

    return fetchOriginal(requisicao, configuracoes);
};

const ENTITIES = {
    projetos: {
        listEl: 'lista-projetos',
        formId: 'form-projetos',
        renderItem: (p) => ({
            thumb: p.imagem,
            title: p.titulo,
            meta: `<span class="badge">${escape(p.categoria)}</span> ${escape(p.descricao)}<br><small>${escape(p.link || '')}</small>`,
        }),
        hasUpload: true,
    },
    certificados: {
        listEl: 'lista-certificados',
        formId: 'form-certificados',
        renderItem: (c) => ({
            thumb: c.imagem,
            title: c.titulo,
            meta: `${escape(c.descricao)}<br><small>${escape(c.credencial || '')}</small>`,
        }),
        hasUpload: true,
    },
    experiencias: {
        listEl: 'lista-experiencias',
        formId: 'form-experiencias',
        renderItem: (e) => ({
            title: e.empresa,
            meta: `<em>${escape(e.cargo || '')}</em><br>${escape(e.descricao || '')}`,
        }),
    },
    formacao: {
        listEl: 'lista-formacao',
        formId: 'form-formacao',
        renderItem: (f) => ({
            title: f.instituicao,
            meta: `${escape(f.curso)} ${f.status ? `<span class="badge">${escape(f.status)}</span>` : ''}<br>${escape(f.descricao || '')}`,
        }),
    },
    cursos: {
        listEl: 'lista-cursos-admin',
        formId: 'form-cursos',
        renderItem: (c) => ({
            title: c.nome,
            meta: `${escape(c.instituicao)} • ${escape(c.carga || '')} • ${escape(String(c.ano || ''))}`,
        }),
    },
};

function escape(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function showToast(message, type = 'success') {
    const t = document.getElementById('toast');
    t.textContent = message;
    t.className = `toast show ${type}`;
    setTimeout(() => { t.className = 'toast'; }, 2500);
}

async function api(method, path, body) {
    const opts = { method, headers: {} };
    if (body) {
        opts.headers['Content-Type'] = 'application/json';
        opts.body = JSON.stringify(body);
    }
    const res = await fetch(path, opts);
    if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
    }
    return res.status === 204 ? null : res.json();
}

async function uploadFile(file) {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Falha no upload');
    }
    return res.json();
}

async function loadList(entity) {
    const config = ENTITIES[entity];
    const items = await api('GET', `/api/${entity}`);
    const container = document.getElementById(config.listEl);
    if (!items.length) {
        container.innerHTML = '<p class="text-muted">Nenhum item cadastrado.</p>';
        return;
    }
    container.innerHTML = items.map(item => {
        const view = config.renderItem(item);
        return `
            <div class="admin-item">
                ${view.thumb ? `<img src="${escape(view.thumb)}" class="admin-item-thumb" alt="">` : ''}
                <div class="admin-item-body">
                    <h3 class="admin-item-title">${escape(view.title)}</h3>
                    <p class="admin-item-meta">${view.meta || ''}</p>
                </div>
                <div class="admin-item-actions">
                    <button class="btn-edit" data-action="edit" data-entity="${entity}" data-id="${escape(item.id)}">Editar</button>
                    <button class="btn-delete" data-action="delete" data-entity="${entity}" data-id="${escape(item.id)}">Excluir</button>
                </div>
            </div>`;
    }).join('');
}

function formToObject(form) {
    const obj = {};
    new FormData(form).forEach((value, key) => {
        if (key === 'imagemFile') return;
        obj[key] = value;
    });
    if (!obj.id) delete obj.id;
    return obj;
}

function fillForm(form, item) {
    Object.entries(item).forEach(([key, value]) => {
        const field = form.elements.namedItem(key);
        if (field && field.type !== 'file') field.value = value ?? '';
    });
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetForm(form) {
    form.reset();
    const idField = form.elements.namedItem('id');
    if (idField) idField.value = '';
    const imagemField = form.elements.namedItem('imagem');
    if (imagemField) imagemField.value = '';
}

async function handleSubmit(entity, form) {
    const config = ENTITIES[entity];
    try {
        if (config.hasUpload) {
            const fileInput = form.elements.namedItem('imagemFile');
            if (fileInput && fileInput.files[0]) {
                const result = await uploadFile(fileInput.files[0]);
                form.elements.namedItem('imagem').value = result.url;
            }
        }
        const data = formToObject(form);
        const id = form.elements.namedItem('id').value;
        if (id) {
            await api('PUT', `/api/${entity}/${id}`, data);
            showToast('Atualizado com sucesso');
        } else {
            await api('POST', `/api/${entity}`, data);
            showToast('Criado com sucesso');
        }
        resetForm(form);
        await loadList(entity);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function handleDelete(entity, id) {
    if (!confirm('Tem certeza que deseja excluir?')) return;
    try {
        await api('DELETE', `/api/${entity}/${id}`);
        showToast('Excluído');
        await loadList(entity);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function handleEdit(entity, id) {
    try {
        const item = await api('GET', `/api/${entity}/${id}`);
        const form = document.getElementById(ENTITIES[entity].formId);
        resetForm(form);
        fillForm(form, item);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function activateTab(tab) {
    document.querySelectorAll('.admin-tab').forEach(b =>
        b.classList.toggle('ativo', b.dataset.tab === tab));
    document.querySelectorAll('.admin-section').forEach(s =>
        s.classList.toggle('ativo', s.id === `tab-${tab}`));
    history.replaceState(null, '', `#${tab}`);
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('admin-tabs').addEventListener('click', (e) => {
        const btn = e.target.closest('.admin-tab');
        if (btn) activateTab(btn.dataset.tab);
    });

    Object.entries(ENTITIES).forEach(([entity, config]) => {
        const form = document.getElementById(config.formId);
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            handleSubmit(entity, form);
        });
        form.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'reset') resetForm(form);
        });
    });

    document.body.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const { action, entity, id } = btn.dataset;
        if (action === 'edit' && entity && id) handleEdit(entity, id);
        if (action === 'delete' && entity && id) handleDelete(entity, id);
    });

    const initialTab = (location.hash || '#projetos').slice(1);
    if (ENTITIES[initialTab]) activateTab(initialTab);

    Object.keys(ENTITIES).forEach(loadList);
});
