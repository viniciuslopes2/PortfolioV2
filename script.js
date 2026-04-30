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

const hardSkills = [
    { nome: "HTML5", classe: "html5", icone: "devicon-html5-plain" },
    { nome: "CSS3", classe: "css3", icone: "devicon-css3-plain" },
    { nome: "JavaScript", classe: "javascript", icone: "devicon-javascript-plain" },
    { nome: "BootStrap", classe: "bootstrap", icone: "devicon-bootstrap-plain" },
    { nome: "Python", classe: "python", icone: "devicon-python-plain" },
    { nome: "Java", classe: "java", icone: "devicon-java-plain" },
    { nome: "C#", classe: "csharp", icone: "devicon-csharp-plain" },
    { nome: "MySQL", classe: "mysql", icone: "devicon-mysql-plain" },
    { nome: "Kotlin", classe: "kotlin", icone: "devicon-kotlin-plain" },
    { nome: "C", classe: "c-lang", icone: "devicon-c-plain" },
    { nome: "React", classe: "react", icone: "devicon-react-original" },
    { nome: "Node.js", classe: "nodejs", icone: "devicon-nodejs-plain-wordmark" },
    { nome: "Flask", classe: "flask", icone: "devicon-flask-original" },
    { nome: "MongoDB", classe: "mongodb", icone: "devicon-mongodb-plain-wordmark" },
    { nome: "Git", classe: "git", icone: "devicon-git-plain" },
    { nome: "Docker", classe: "docker", icone: "devicon-docker-plain-wordmark" }
];

const softSkills = [
    "Comunicacao Efetiva",
    "Trabalho em Equipe",
    "Organizacao e Foco",
    "Proatividade",
    "Resolucao de Problemas",
    "Pensamento Critico"
];

let projetosCache = [];

const LS_KEYS = {
    projetos: 'portfolio_projetos',
    certificados: 'portfolio_certificados',
    formacao: 'portfolio_formacao',
    experiencias: 'portfolio_experiencias',
    cursos: 'portfolio_cursos',
};

function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function lerLocalStorage(chave) {
    try {
        const raw = localStorage.getItem(chave);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

async function carregarEntidade(entidade) {
    const chave = LS_KEYS[entidade];
    const local = lerLocalStorage(chave);
    if (local !== null) return local;
    const res = await fetch(`data/${entidade}.json`);
    if (!res.ok) return [];
    const dados = await res.json();
    localStorage.setItem(chave, JSON.stringify(dados));
    return dados;
}

function exibirSaudacao() {
    const hora = new Date().getHours();
    let texto = "Boa noite!";
    if (hora >= 5 && hora < 12) texto = "Bom dia!";
    else if (hora >= 12 && hora < 18) texto = "Boa tarde!";
    const el = document.getElementById('mensagem-saudacao');
    if (el) el.innerText = texto;
}

function renderizarProjetos(filtro) {
    if (filtro === undefined) filtro = 'todos';
    const container = document.getElementById('projetos-grid');
    if (!container) return;
    const fallback = 'https://via.placeholder.com/400x225?text=Projeto+Visual';
    const html = projetosCache
        .filter(function(p) { return filtro === 'todos' || p.categoria === filtro; })
        .map(function(p) {
            return '<div class="projeto-card">' +
                '<img src="' + escapeHtml(p.imagem || fallback) + '" alt="' + escapeHtml(p.titulo) + '" class="projeto-imagem" onerror="this.src=\'' + fallback + '\'">' +
                '<div class="projeto-conteudo">' +
                '<h3 class="projeto-titulo">' + escapeHtml(p.titulo) + '</h3>' +
                '<p class="projeto-descricao">' + escapeHtml(p.descricao) + '</p>' +
                '<a href="' + escapeHtml(p.link || '#') + '" target="_blank" rel="noopener noreferrer" class="button">Ver Projeto' +
                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">' +
                '<path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"></path>' +
                '</svg></a></div></div>';
        }).join('');
    container.innerHTML = html || '<p class="text-muted">Nenhum projeto encontrado.</p>';
}

function renderizarCertificados(certs) {
    const container = document.getElementById('certificados-grid');
    if (!container) return;
    const fallback = 'https://via.placeholder.com/400x225?text=Certificado';
    container.innerHTML = certs.map(function(c) {
        return '<div class="projeto-card">' +
            '<img src="' + escapeHtml(c.imagem || fallback) + '" alt="' + escapeHtml(c.titulo) + '" class="projeto-imagem" onerror="this.src=\'' + fallback + '\'">' +
            '<div class="projeto-conteudo">' +
            '<h3 class="projeto-titulo">' + escapeHtml(c.titulo) + '</h3>' +
            '<p class="projeto-descricao">' + escapeHtml(c.descricao) + '</p>' +
            (c.credencial ? '<a href="' + escapeHtml(c.credencial) + '" target="_blank" rel="noopener noreferrer" class="button">Ver Credencial</a>' : '') +
            '</div></div>';
    }).join('') || '<p class="text-muted">Nenhum certificado cadastrado.</p>';
}

function renderizarFormacao(items) {
    const container = document.getElementById('lista-formacao');
    if (!container) return;
    container.innerHTML = items.map(function(f) {
        return '<p><strong>' + escapeHtml(f.instituicao) + '</strong><br>' +
            escapeHtml(f.curso) + (f.status ? ' (' + escapeHtml(f.status) + ')' : '') + '</p>' +
            (f.descricao ? '<p>' + escapeHtml(f.descricao) + '</p>' : '');
    }).join('');
}

function renderizarExperiencias(items) {
    const container = document.getElementById('lista-experiencias');
    if (!container) return;
    container.innerHTML = items.map(function(e) {
        return '<p><strong>' + escapeHtml(e.empresa) + '</strong></p>' +
            (e.cargo ? '<p><em>' + escapeHtml(e.cargo) + '</em></p>' : '') +
            (e.descricao ? '<p>' + escapeHtml(e.descricao) + '</p>' : '');
    }).join('');
}

function renderizarCursos(items) {
    const lista = document.getElementById('lista-cursos');
    if (!lista) return;
    lista.innerHTML = items.map(function(c) {
        return '<li>' +
            '<span class="curso-nome">' + escapeHtml(c.nome) + '<br>' +
            '<small class="curso-instituicao">' + escapeHtml(c.instituicao) + '</small></span>' +
            '<span class="curso-detalhes">' + escapeHtml(c.carga) + ' &bull; ' + escapeHtml(String(c.ano || '')) + '</span>' +
            '</li>';
    }).join('');
}

function renderizarHabilidades() {
    const hard = document.getElementById('hard-skills-grid');
    const soft = document.getElementById('soft-skills-grid');
    if (hard) {
        hard.innerHTML = hardSkills
            .map(function(s) {
                return '<span class="habilidade-tag ' + s.classe + '"><i class="' + s.icone + '"></i>' + s.nome + '</span>';
            }).join('');
    }
    if (soft) {
        soft.innerHTML = softSkills
            .map(function(s) {
                return '<span class="habilidade-tag soft-skill-tag">' + s + '</span>';
            }).join('');
    }
}

function configurarFiltros() {
    const filtros = document.getElementById('filtros-projetos');
    if (!filtros) return;
    filtros.addEventListener('click', function(e) {
        const btn = e.target.closest('.btn-filtro');
        if (!btn) return;
        filtros.querySelectorAll('.btn-filtro').forEach(function(b) { b.classList.remove('ativo'); });
        btn.classList.add('ativo');
        renderizarProjetos(btn.dataset.categoria);
    });
}

function configurarMenu() {
    const toggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('main-nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', function() {
        const open = nav.classList.toggle('mobile-menu-open');
        toggle.setAttribute('aria-expanded', open);
    });
    nav.addEventListener('click', function(e) {
        if (e.target.tagName === 'A') {
            nav.classList.remove('mobile-menu-open');
            toggle.setAttribute('aria-expanded', 'false');
        }
    });
}

document.addEventListener('DOMContentLoaded', async function() {
    const anoEl = document.getElementById('footer-ano');
    if (anoEl) anoEl.textContent = new Date().getFullYear();

    exibirSaudacao();
    renderizarHabilidades();
    configurarFiltros();
    configurarMenu();

    try {
        const [projetos, certificados, formacao, experiencias, cursos] = await Promise.all([
            carregarEntidade('projetos'),
            carregarEntidade('certificados'),
            carregarEntidade('formacao'),
            carregarEntidade('experiencias'),
            carregarEntidade('cursos'),
        ]);
        projetosCache = projetos;
        renderizarProjetos('todos');
        renderizarCertificados(certificados);
        renderizarFormacao(formacao);
        renderizarExperiencias(experiencias);
        renderizarCursos(cursos);
    } catch (err) {
        console.error('Erro ao carregar dados:', err);
    }
});