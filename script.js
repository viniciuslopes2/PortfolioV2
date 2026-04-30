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

function getBase() {
    var scripts = document.querySelectorAll('script[src]');
    for (var i = 0; i < scripts.length; i++) {
        var src = scripts[i].getAttribute('src');
        if (src && src.indexOf('script.js') !== -1) {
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
        var raw = localStorage.getItem(chave);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (e) {
        return null;
    }
}

async function carregarEntidade(entidade) {
    var chave = LS_KEYS[entidade];
    var local = lerLocalStorage(chave);
    if (local !== null) return local;
    var base = getBase();
    var res = await fetch(base + '/data/' + entidade + '.json');
    if (!res.ok) return [];
    var dados = await res.json();
    localStorage.setItem(chave, JSON.stringify(dados));
    return dados;
}

function exibirSaudacao() {
    var hora = new Date().getHours();
    var texto = "Boa noite!";
    if (hora >= 5 && hora < 12) texto = "Bom dia!";
    else if (hora >= 12 && hora < 18) texto = "Boa tarde!";
    var el = document.getElementById('mensagem-saudacao');
    if (el) el.innerText = texto;
}

function renderizarProjetos(filtro) {
    if (filtro === undefined) filtro = 'todos';
    var container = document.getElementById('projetos-grid');
    if (!container) return;
    var fallback = 'https://via.placeholder.com/400x225?text=Projeto+Visual';
    var html = projetosCache
        .filter(function(p) { return filtro === 'todos' || p.categoria === filtro; })
        .map(function(p) {
            var src = resolveImagePath(p.imagem) || fallback;
            return '<div class="projeto-card">' +
                '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(p.titulo) + '" class="projeto-imagem" onerror="this.src=\'' + fallback + '\'">' +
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
    var container = document.getElementById('certificados-grid');
    if (!container) return;
    var fallback = 'https://via.placeholder.com/400x225?text=Certificado';
    container.innerHTML = certs.map(function(c) {
        var src = resolveImagePath(c.imagem) || fallback;
        var credencialHref = resolveImagePath(c.credencial);
        return '<div class="projeto-card">' +
            '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(c.titulo) + '" class="projeto-imagem" onerror="this.src=\'' + fallback + '\'">' +
            '<div class="projeto-conteudo">' +
            '<h3 class="projeto-titulo">' + escapeHtml(c.titulo) + '</h3>' +
            '<p class="projeto-descricao">' + escapeHtml(c.descricao) + '</p>' +
            (credencialHref ? '<a href="' + escapeHtml(credencialHref) + '" target="_blank" rel="noopener noreferrer" class="button">Ver Credencial</a>' : '') +
            '</div></div>';
    }).join('') || '<p class="text-muted">Nenhum certificado cadastrado.</p>';
}

function renderizarFormacao(items) {
    var container = document.getElementById('lista-formacao');
    if (!container) return;
    container.innerHTML = items.map(function(f) {
        return '<p><strong>' + escapeHtml(f.instituicao) + '</strong><br>' +
            escapeHtml(f.curso) + (f.status ? ' (' + escapeHtml(f.status) + ')' : '') + '</p>' +
            (f.descricao ? '<p>' + escapeHtml(f.descricao) + '</p>' : '');
    }).join('');
}

function renderizarExperiencias(items) {
    var container = document.getElementById('lista-experiencias');
    if (!container) return;
    container.innerHTML = items.map(function(e) {
        return '<p><strong>' + escapeHtml(e.empresa) + '</strong></p>' +
            (e.cargo ? '<p><em>' + escapeHtml(e.cargo) + '</em></p>' : '') +
            (e.descricao ? '<p>' + escapeHtml(e.descricao) + '</p>' : '');
    }).join('');
}

function renderizarCursos(items) {
    var lista = document.getElementById('lista-cursos');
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
    var hard = document.getElementById('hard-skills-grid');
    var soft = document.getElementById('soft-skills-grid');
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
    var filtros = document.getElementById('filtros-projetos');
    if (!filtros) return;
    filtros.addEventListener('click', function(e) {
        var btn = e.target.closest('.btn-filtro');
        if (!btn) return;
        filtros.querySelectorAll('.btn-filtro').forEach(function(b) { b.classList.remove('ativo'); });
        btn.classList.add('ativo');
        renderizarProjetos(btn.dataset.categoria);
    });
}

function configurarMenu() {
    var toggle = document.getElementById('menu-toggle');
    var nav = document.getElementById('main-nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', function() {
        var open = nav.classList.toggle('mobile-menu-open');
        toggle.setAttribute('aria-expanded', open);
    });
    nav.addEventListener('click', function(e) {
        if (e.target.tagName === 'A') {
            nav.classList.remove('mobile-menu-open');
            toggle.setAttribute('aria-expanded', 'false');
        }
    });
}

function ajustarFotoPerfil() {
    var foto = document.querySelector('.foto-perfil');
    if (!foto) return;
    var base = getBase();
    foto.src = base + '/images/viniciusFoto2.jpeg';
    foto.onerror = function() {
        this.src = 'https://ui-avatars.com/api/?name=Vinicius+Lopes&background=2563eb&color=fff&size=200';
    };
}

document.addEventListener('DOMContentLoaded', async function() {
    var anoEl = document.getElementById('footer-ano');
    if (anoEl) anoEl.textContent = new Date().getFullYear();

    exibirSaudacao();
    renderizarHabilidades();
    configurarFiltros();
    configurarMenu();
    ajustarFotoPerfil();

    try {
        var resultados = await Promise.all([
            carregarEntidade('projetos'),
            carregarEntidade('certificados'),
            carregarEntidade('formacao'),
            carregarEntidade('experiencias'),
            carregarEntidade('cursos'),
        ]);
        projetosCache = resultados[0];
        renderizarProjetos('todos');
        renderizarCertificados(resultados[1]);
        renderizarFormacao(resultados[2]);
        renderizarExperiencias(resultados[3]);
        renderizarCursos(resultados[4]);
    } catch (err) {
        console.error('Erro ao carregar dados:', err);
    }
});