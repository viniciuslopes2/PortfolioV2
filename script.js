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
    "Comunicação Efetiva",
    "Trabalho em Equipe",
    "Organização e Foco",
    "Proatividade",
    "Resolução de Problemas",
    "Pensamento Crítico"
];

let projetosCache = [];

function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

async function fetchJSON(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Falha ao carregar ${url}`);
    return res.json();
}

function exibirSaudacao() {
    const hora = new Date().getHours();
    let texto = "Boa noite!";
    if (hora >= 5 && hora < 12) texto = "Bom dia!";
    else if (hora >= 12 && hora < 18) texto = "Boa tarde!";
    document.getElementById('mensagem-saudacao').innerText = texto;
}

function renderizarProjetos(filtro = 'todos') {
    const container = document.getElementById('projetos-grid');
    const fallback = 'https://via.placeholder.com/400x225?text=Projeto+Visual';
    const html = projetosCache
        .filter(p => filtro === 'todos' || p.categoria === filtro)
        .map(p => `
            <div class="projeto-card">
                <img src="${escapeHtml(p.imagem || fallback)}" alt="${escapeHtml(p.titulo)}" class="projeto-imagem" onerror="this.src='${fallback}'">
                <div class="projeto-conteudo">
                    <h3 class="projeto-titulo">${escapeHtml(p.titulo)}</h3>
                    <p class="projeto-descricao">${escapeHtml(p.descricao)}</p>
                    <a href="${escapeHtml(p.link || '#')}" target="_blank" rel="noopener noreferrer" class="button">Ver Projeto
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                        </svg>
                    </a>
                </div>
            </div>
        `).join('');
    container.innerHTML = html || '<p class="text-muted">Nenhum projeto encontrado.</p>';
}

function renderizarCertificados(certs) {
    const container = document.getElementById('certificados-grid');
    const fallback = 'https://via.placeholder.com/400x225?text=Certificado';
    container.innerHTML = certs.map(c => `
        <div class="projeto-card">
            <img src="${escapeHtml(c.imagem || fallback)}" alt="${escapeHtml(c.titulo)}" class="projeto-imagem" onerror="this.src='${fallback}'">
            <div class="projeto-conteudo">
                <h3 class="projeto-titulo">${escapeHtml(c.titulo)}</h3>
                <p class="projeto-descricao">${escapeHtml(c.descricao)}</p>
                ${c.credencial ? `<a href="${escapeHtml(c.credencial)}" target="_blank" rel="noopener noreferrer" class="button">Ver Credencial</a>` : ''}
            </div>
        </div>
    `).join('') || '<p class="text-muted">Nenhum certificado cadastrado.</p>';
}

function renderizarFormacao(items) {
    const container = document.getElementById('lista-formacao');
    container.innerHTML = items.map(f => `
        <p>
            <strong>${escapeHtml(f.instituicao)}</strong><br>
            ${escapeHtml(f.curso)}${f.status ? ` (${escapeHtml(f.status)})` : ''}
        </p>
        ${f.descricao ? `<p>${escapeHtml(f.descricao)}</p>` : ''}
    `).join('');
}

function renderizarExperiencias(items) {
    const container = document.getElementById('lista-experiencias');
    container.innerHTML = items.map(e => `
        <p><strong>${escapeHtml(e.empresa)}</strong></p>
        ${e.cargo ? `<p><em>${escapeHtml(e.cargo)}</em></p>` : ''}
        ${e.descricao ? `<p>${escapeHtml(e.descricao)}</p>` : ''}
    `).join('');
}

function renderizarCursos(items) {
    const lista = document.getElementById('lista-cursos');
    lista.innerHTML = items.map(c => `
        <li>
            <span class="curso-nome">${escapeHtml(c.nome)} <br>
                <small class="curso-instituicao">${escapeHtml(c.instituicao)}</small>
            </span>
            <span class="curso-detalhes">${escapeHtml(c.carga)} • ${escapeHtml(c.ano)}</span>
        </li>`).join('');
}

function renderizarHabilidades() {
    document.getElementById('hard-skills-grid').innerHTML = hardSkills
        .map(s => `<span class="habilidade-tag ${s.classe}"><i class="${s.icone}"></i>${s.nome}</span>`)
        .join('');
    document.getElementById('soft-skills-grid').innerHTML = softSkills
        .map(s => `<span class="habilidade-tag soft-skill-tag">${s}</span>`)
        .join('');
}

function configurarFiltros() {
    const filtros = document.getElementById('filtros-projetos');
    filtros.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-filtro');
        if (!btn) return;
        filtros.querySelectorAll('.btn-filtro').forEach(b => b.classList.remove('ativo'));
        btn.classList.add('ativo');
        renderizarProjetos(btn.dataset.categoria);
    });
}

function configurarMenu() {
    const toggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('main-nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', () => {
        const open = nav.classList.toggle('mobile-menu-open');
        toggle.setAttribute('aria-expanded', open);
    });
    nav.addEventListener('click', (e) => {
        if (e.target.tagName === 'A') {
            nav.classList.remove('mobile-menu-open');
            toggle.setAttribute('aria-expanded', 'false');
        }
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('footer-ano').textContent = new Date().getFullYear();
    exibirSaudacao();
    renderizarHabilidades();
    configurarFiltros();
    configurarMenu();

    try {
        const [projetos, certificados, formacao, experiencias, cursos] = await Promise.all([
            fetchJSON('/api/projetos'),
            fetchJSON('/api/certificados'),
            fetchJSON('/api/formacao'),
            fetchJSON('/api/experiencias'),
            fetchJSON('/api/cursos'),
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
