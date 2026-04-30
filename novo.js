const originalFetch = window.fetch;

window.fetch = async function(request, config) {
    const urlString = request instanceof Request ? request.url : request.toString();
    const method = config ? config.method : (request instanceof Request ? request.method : 'GET');
    const methodUpper = method ? method.toUpperCase() : 'GET';

    if (urlString.includes('/api/')) {
        const urlParts = urlString.split('?')[0].split('/api/')[1].split('/');
        const endpoint = urlParts[0];
        const idItem = urlParts[1];

        let savedData = localStorage.getItem(endpoint);
        let dataList = [];

        const adjustImagePath = (item) => {
            if (item && item.imagem && typeof item.imagem === 'string' && item.imagem.startsWith('/images/')) {
                item.imagem = '.' + item.imagem;
            }
            return item;
        };

        if (!savedData) {
            try {
                const response = await originalFetch(`./data/${endpoint}.json`);
                if (response.ok) {
                    const rawData = await response.json();
                    dataList = rawData.map(adjustImagePath);
                    localStorage.setItem(endpoint, JSON.stringify(dataList));
                }
            } catch (error) {
                console.warn(`Aviso: Não foi possível carregar os dados iniciais de ${endpoint}.`);
            }
        } else {
            dataList = JSON.parse(savedData).map(adjustImagePath);
        }

        const processRequestBody = async (body) => {
            if (!body) return {};
            if (typeof body === 'string') return JSON.parse(body);
            if (body instanceof FormData) {
                const obj = {};
                for (const [key, value] of body.entries()) {
                    if (value instanceof File && value.name) {
                        const base64 = await new Promise(resolve => {
                            const reader = new FileReader();
                            reader.onload = () => resolve(reader.result);
                            reader.readAsDataURL(value);
                        });
                        obj[key] = base64;
                    } else {
                        obj[key] = value;
                    }
                }
                return obj;
            }
            return {};
        };

        if (methodUpper === 'GET') {
            const responseData = idItem ? dataList.find(item => String(item.id) === String(idItem)) : dataList;
            return new Response(JSON.stringify(responseData || (idItem ? {} : [])), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        if (methodUpper === 'POST') {
            const newBody = await processRequestBody(config.body);
            newBody.id = Date.now().toString();
            dataList.push(newBody);
            localStorage.setItem(endpoint, JSON.stringify(dataList));
            return new Response(JSON.stringify(newBody), { status: 201 });
        }

        if (methodUpper === 'PUT') {
            const updateBody = await processRequestBody(config.body);
            const index = dataList.findIndex(item => String(item.id) === String(idItem));
            
            if (index !== -1) {
                if (!updateBody.imagem && dataList[index].imagem) {
                    updateBody.imagem = dataList[index].imagem;
                }
                dataList[index] = Object.assign({}, dataList[index], updateBody);
                localStorage.setItem(endpoint, JSON.stringify(dataList));
                return new Response(JSON.stringify(dataList[index]), { status: 200 });
            }
            return new Response(null, { status: 404 });
        }

        if (methodUpper === 'DELETE') {
            dataList = dataList.filter(item => String(item.id) !== String(idItem));
            localStorage.setItem(endpoint, JSON.stringify(dataList));
            return new Response(null, { status: 204 });
        }
    }

    return originalFetch(request, config);
};

const LS_KEYS = {
    projetos: 'portfolio_projetos',
    certificados: 'portfolio_certificados',
    experiencias: 'portfolio_experiencias',
    formacao: 'portfolio_formacao',
    cursos: 'portfolio_cursos',
};

const JSON_PATHS = {
    projetos: 'data/projetos.json',
    certificados: 'data/certificados.json',
    experiencias: 'data/experiencias.json',
    formacao: 'data/formacao.json',
    cursos: 'data/cursos.json',
};

const ENTITIES = {
    projetos: {
        listEl: 'lista-projetos',
        formId: 'form-projetos',
        renderItem: function(p) {
            return {
                thumb: p.imagem,
                title: p.titulo,
                meta: '<span class="badge">' + escape(p.categoria) + '</span> ' + escape(p.descricao) + '<br><small>' + escape(p.link || '') + '</small>',
            };
        },
        hasUpload: true,
    },
    certificados: {
        listEl: 'lista-certificados',
        formId: 'form-certificados',
        renderItem: function(c) {
            return {
                thumb: c.imagem,
                title: c.titulo,
                meta: escape(c.descricao) + '<br><small>' + escape(c.credencial || '') + '</small>',
            };
        },
        hasUpload: true,
    },
    experiencias: {
        listEl: 'lista-experiencias',
        formId: 'form-experiencias',
        renderItem: function(e) {
            return {
                title: e.empresa,
                meta: '<em>' + escape(e.cargo || '') + '</em><br>' + escape(e.descricao || ''),
            };
        },
    },
    formacao: {
        listEl: 'lista-formacao',
        formId: 'form-formacao',
        renderItem: function(f) {
            return {
                title: f.instituicao,
                meta: escape(f.curso) + ' ' + (f.status ? '<span class="badge">' + escape(f.status) + '</span>' : '') + '<br>' + escape(f.descricao || ''),
            };
        },
    },
    cursos: {
        listEl: 'lista-cursos-admin',
        formId: 'form-cursos',
        renderItem: function(c) {
            return {
                title: c.nome,
                meta: escape(c.instituicao) + ' &bull; ' + escape(c.carga || '') + ' &bull; ' + escape(String(c.ano || '')),
            };
        },
    },
};

function escape(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function showToast(message, type) {
    if (type === undefined) type = 'success';
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = message;
    t.className = 'toast show ' + type;
    setTimeout(function() { t.className = 'toast'; }, 2500);
}

function gerarId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function lerLS(entidade) {
    try {
        const raw = localStorage.getItem(LS_KEYS[entidade]);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function salvarLS(entidade, items) {
    localStorage.setItem(LS_KEYS[entidade], JSON.stringify(items));
}

async function garantirDados(entidade) {
    const local = lerLS(entidade);
    if (local !== null) return local;
    try {
        const res = await fetch(JSON_PATHS[entidade]);
        if (!res.ok) return [];
        const dados = await res.json();
        salvarLS(entidade, dados);
        return dados;
    } catch {
        return [];
    }
}

function lerTodos(entidade) {
    return lerLS(entidade) || [];
}

function lerUm(entidade, id) {
    return lerTodos(entidade).find(function(i) { return String(i.id) === String(id); }) || null;
}

function criar(entidade, dados) {
    const items = lerTodos(entidade);
    const item = Object.assign({}, dados, { id: gerarId() });
    items.push(item);
    salvarLS(entidade, items);
    return item;
}

function atualizar(entidade, id, dados) {
    const items = lerTodos(entidade);
    const idx = items.findIndex(function(i) { return String(i.id) === String(id); });
    if (idx === -1) throw new Error('Item nao encontrado');
    items[idx] = Object.assign({}, dados, { id: items[idx].id });
    salvarLS(entidade, items);
    return items[idx];
}

function excluir(entidade, id) {
    const items = lerTodos(entidade);
    const filtrado = items.filter(function(i) { return String(i.id) !== String(id); });
    if (filtrado.length === items.length) throw new Error('Item nao encontrado');
    salvarLS(entidade, filtrado);
}

function lerArquivoComoBase64(file) {
    return new Promise(function(resolve, reject) {
        const reader = new FileReader();
        reader.onload = function() { resolve(reader.result); };
        reader.onerror = function() { reject(new Error('Falha ao ler arquivo')); };
        reader.readAsDataURL(file);
    });
}

async function loadList(entity) {
    const config = ENTITIES[entity];
    await garantirDados(entity);
    const items = lerTodos(entity);
    const container = document.getElementById(config.listEl);
    if (!container) return;
    if (!items.length) {
        container.innerHTML = '<p class="text-muted">Nenhum item cadastrado.</p>';
        return;
    }
    container.innerHTML = items.map(function(item) {
        const view = config.renderItem(item);
        return '<div class="admin-item">' +
            (view.thumb ? '<img src="' + escape(view.thumb) + '" class="admin-item-thumb" alt="">' : '') +
            '<div class="admin-item-body">' +
            '<h3 class="admin-item-title">' + escape(view.title) + '</h3>' +
            '<p class="admin-item-meta">' + (view.meta || '') + '</p>' +
            '</div>' +
            '<div class="admin-item-actions">' +
            '<button class="btn-edit" data-action="edit" data-entity="' + entity + '" data-id="' + escape(item.id) + '">Editar</button>' +
            '<button class="btn-delete" data-action="delete" data-entity="' + entity + '" data-id="' + escape(item.id) + '">Excluir</button>' +
            '</div></div>';
    }).join('');
}

function formToObject(form) {
    const obj = {};
    new FormData(form).forEach(function(value, key) {
        if (key === 'imagemFile') return;
        obj[key] = value;
    });
    if (!obj.id) delete obj.id;
    return obj;
}

function fillForm(form, item) {
    Object.entries(item).forEach(function(entry) {
        const key = entry[0];
        const value = entry[1];
        const field = form.elements.namedItem(key);
        if (field && field.type !== 'file') field.value = value != null ? value : '';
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
                const base64 = await lerArquivoComoBase64(fileInput.files[0]);
                const imagemField = form.elements.namedItem('imagem');
                if (imagemField) imagemField.value = base64;
            }
        }
        const data = formToObject(form);
        const idField = form.elements.namedItem('id');
        const id = idField ? idField.value : '';
        if (id) {
            atualizar(entity, id, data);
            showToast('Atualizado com sucesso');
        } else {
            criar(entity, data);
            showToast('Criado com sucesso');
        }
        resetForm(form);
        await loadList(entity);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function handleDelete(entity, id) {
    if (!confirm('Tem certeza que deseja excluir?')) return;
    try {
        excluir(entity, id);
        showToast('Excluido');
        loadList(entity);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function handleEdit(entity, id) {
    try {
        const item = lerUm(entity, id);
        if (!item) throw new Error('Item nao encontrado');
        const form = document.getElementById(ENTITIES[entity].formId);
        resetForm(form);
        fillForm(form, item);
    } catch (err) {
        showToast(err.message, 'error');
    }
}

function activateTab(tab) {
    document.querySelectorAll('.admin-tab').forEach(function(b) {
        b.classList.toggle('ativo', b.dataset.tab === tab);
    });
    document.querySelectorAll('.admin-section').forEach(function(s) {
        s.classList.toggle('ativo', s.id === 'tab-' + tab);
    });
    history.replaceState(null, '', '#' + tab);
}

function resolverUrlVoltar() {
    const loc = window.location;
    if (loc.hostname === 'localhost' || loc.hostname === '127.0.0.1') {
        return '/';
    }
    const partes = loc.pathname.split('/').filter(function(p) { return p !== ''; });
    partes.pop();
    return '/' + (partes.length ? partes.join('/') + '/' : '');
}

document.addEventListener('DOMContentLoaded', function() {
    const btnVoltar = document.querySelector('.logo a');
    if (btnVoltar) {
        btnVoltar.setAttribute('href', resolverUrlVoltar());
    }

    const tabsEl = document.getElementById('admin-tabs');
    if (tabsEl) {
        tabsEl.addEventListener('click', function(e) {
            const btn = e.target.closest('.admin-tab');
            if (btn) activateTab(btn.dataset.tab);
        });
    }

    Object.entries(ENTITIES).forEach(function(entry) {
        const entity = entry[0];
        const config = entry[1];
        const form = document.getElementById(config.formId);
        if (!form) return;
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            handleSubmit(entity, form);
        });
        form.addEventListener('click', function(e) {
            if (e.target.dataset.action === 'reset') resetForm(form);
        });
    });

    document.body.addEventListener('click', function(e) {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.dataset.action;
        const entity = btn.dataset.entity;
        const id = btn.dataset.id;
        if (action === 'edit' && entity && id) handleEdit(entity, id);
        if (action === 'delete' && entity && id) handleDelete(entity, id);
    });

    const initialTab = (location.hash || '#projetos').slice(1);
    if (ENTITIES[initialTab]) activateTab(initialTab);

    Object.keys(ENTITIES).forEach(function(entity) { loadList(entity); });
});