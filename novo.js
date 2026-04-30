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
    var t = document.getElementById('toast');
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
        var raw = localStorage.getItem(LS_KEYS[entidade]);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (e) {
        return null;
    }
}

function salvarLS(entidade, items) {
    localStorage.setItem(LS_KEYS[entidade], JSON.stringify(items));
}

function getBase() {
    var scripts = document.querySelectorAll('script[src]');
    for (var i = 0; i < scripts.length; i++) {
        var src = scripts[i].getAttribute('src');
        if (src && src.indexOf('novo.js') !== -1) {
            var parts = src.split('/');
            parts.pop();
            return parts.join('/') || '.';
        }
    }
    var base = window.location.pathname;
    if (base.lastIndexOf('/') !== -1) {
        base = base.substring(0, base.lastIndexOf('/'));
    }
    return base || '.';
}

async function garantirDados(entidade) {
    var local = lerLS(entidade);
    if (local !== null) return local;
    try {
        var base = getBase();
        var res = await fetch(base + '/' + JSON_PATHS[entidade]);
        if (!res.ok) return [];
        var dados = await res.json();
        salvarLS(entidade, dados);
        return dados;
    } catch (e) {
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
    var items = lerTodos(entidade);
    var item = Object.assign({}, dados, { id: gerarId() });
    items.push(item);
    salvarLS(entidade, items);
    return item;
}

function atualizar(entidade, id, dados) {
    var items = lerTodos(entidade);
    var idx = items.findIndex(function(i) { return String(i.id) === String(id); });
    if (idx === -1) throw new Error('Item nao encontrado');
    var imagemAtual = items[idx].imagem;
    items[idx] = Object.assign({}, dados, { id: items[idx].id });
    if (!items[idx].imagem && imagemAtual) {
        items[idx].imagem = imagemAtual;
    }
    salvarLS(entidade, items);
    return items[idx];
}

function excluir(entidade, id) {
    var items = lerTodos(entidade);
    var filtrado = items.filter(function(i) { return String(i.id) !== String(id); });
    if (filtrado.length === items.length) throw new Error('Item nao encontrado');
    salvarLS(entidade, filtrado);
}

function lerArquivoComoBase64(file) {
    return new Promise(function(resolve, reject) {
        var reader = new FileReader();
        reader.onload = function() { resolve(reader.result); };
        reader.onerror = function() { reject(new Error('Falha ao ler arquivo')); };
        reader.readAsDataURL(file);
    });
}

function resolveImagePath(imagem) {
    if (!imagem) return null;
    if (imagem.startsWith('data:')) return imagem;
    if (imagem.startsWith('http://') || imagem.startsWith('https://')) return imagem;
    var base = getBase();
    if (imagem.startsWith('/')) {
        imagem = imagem.replace(/^\/+/, '');
    }
    if (imagem.startsWith('./')) {
        imagem = imagem.slice(2);
    }
    return base + '/' + imagem;
}

async function loadList(entity) {
    var config = ENTITIES[entity];
    await garantirDados(entity);
    var items = lerTodos(entity);
    var container = document.getElementById(config.listEl);
    if (!container) return;
    if (!items.length) {
        container.innerHTML = '<p class="text-muted">Nenhum item cadastrado.</p>';
        return;
    }
    container.innerHTML = items.map(function(item) {
        var view = config.renderItem(item);
        var thumbSrc = resolveImagePath(view.thumb);
        return '<div class="admin-item">' +
            (thumbSrc ? '<img src="' + escape(thumbSrc) + '" class="admin-item-thumb" alt="" onerror="this.style.display=\'none\'">' : '') +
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
    var obj = {};
    new FormData(form).forEach(function(value, key) {
        if (key === 'imagemFile') return;
        obj[key] = value;
    });
    if (!obj.id) delete obj.id;
    return obj;
}

function fillForm(form, item) {
    Object.entries(item).forEach(function(entry) {
        var key = entry[0];
        var value = entry[1];
        var field = form.elements.namedItem(key);
        if (field && field.type !== 'file') field.value = value != null ? value : '';
    });
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetForm(form) {
    form.reset();
    var idField = form.elements.namedItem('id');
    if (idField) idField.value = '';
    var imagemField = form.elements.namedItem('imagem');
    if (imagemField) imagemField.value = '';
}

async function handleSubmit(entity, form) {
    var config = ENTITIES[entity];
    try {
        if (config.hasUpload) {
            var fileInput = form.elements.namedItem('imagemFile');
            if (fileInput && fileInput.files[0]) {
                var base64 = await lerArquivoComoBase64(fileInput.files[0]);
                var imagemField = form.elements.namedItem('imagem');
                if (imagemField) imagemField.value = base64;
            }
        }
        var data = formToObject(form);
        var idField = form.elements.namedItem('id');
        var id = idField ? idField.value : '';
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
        var item = lerUm(entity, id);
        if (!item) throw new Error('Item nao encontrado');
        var form = document.getElementById(ENTITIES[entity].formId);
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
    var loc = window.location;
    if (loc.hostname === 'localhost' || loc.hostname === '127.0.0.1') {
        return '/';
    }
    var partes = loc.pathname.split('/').filter(function(p) { return p !== ''; });
    partes.pop();
    return '/' + (partes.length ? partes.join('/') + '/' : '');
}

document.addEventListener('DOMContentLoaded', function() {
    var btnVoltar = document.querySelector('.logo a');
    if (btnVoltar) {
        btnVoltar.setAttribute('href', resolverUrlVoltar());
    }

    var tabsEl = document.getElementById('admin-tabs');
    if (tabsEl) {
        tabsEl.addEventListener('click', function(e) {
            var btn = e.target.closest('.admin-tab');
            if (btn) activateTab(btn.dataset.tab);
        });
    }

    Object.entries(ENTITIES).forEach(function(entry) {
        var entity = entry[0];
        var config = entry[1];
        var form = document.getElementById(config.formId);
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
        var btn = e.target.closest('[data-action]');
        if (!btn) return;
        var action = btn.dataset.action;
        var entity = btn.dataset.entity;
        var id = btn.dataset.id;
        if (action === 'edit' && entity && id) handleEdit(entity, id);
        if (action === 'delete' && entity && id) handleDelete(entity, id);
    });

    var initialTab = (location.hash || '#projetos').slice(1);
    if (ENTITIES[initialTab]) activateTab(initialTab);

    Object.keys(ENTITIES).forEach(function(entity) { loadList(entity); });
});