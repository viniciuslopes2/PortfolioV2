const projetosData = [
{
    titulo: "HTML-Base",
    descricao: "Código Open-Source sobre a criação de uma página Web usando HTML.",
    imagem: "./images/sitedehtmlbase.png",
    link: "https://github.com/viniciuslopes2/HTML-Base",
    categoria: "web"
},

{
    titulo: "HTML-SitedeFruta",
    descricao: "Código Open-Source que utiliza HTML junto com CSS, com uma estilização mais avançada e fluida.",
    imagem: "./images/sitedehtmldefruta.png",
    link: "https://github.com/viniciuslopes2/HTML-SitedeFruta",
    categoria: "web"
},

{
    titulo: "HTML-SitedeFruta-V2",
    descricao: "Código Open-Source utilizando HTML, CSS e o framework Bootstrap nas minhas atividades.",
    imagem: "./images/sitedehtmlfrutav2.png",
    link: "https://github.com/viniciuslopes2/HTML-SitedeFruta-v2",
    categoria: "web"
},

{
    titulo: "Site de Pizzaria fictícia",
    descricao: "Colaboração no GitHub para estilizar uma página de restaurante. Aprendizado em branchs e CSS3/HTML5.",
    imagem: "./images/sitedepizzaimagem.png",
    link: "https://github.com/isabellymarinho20/pizzaria-",
    categoria: "web"
},

{
    titulo: "TCC - Rastreamento (App)",
    descricao: "Contribuição em desenvolvimento WEB e Mobile com JS, TS, React-Native, AWS e Node. Aplicativo de rastreamento de doações.",
    imagem: "./images/tccappem.png",
    link: "https://github.com/rafaelafsinfo/tcc-app",
    categoria: "app"
},
            
{
    titulo: "Projeto API - Fatec 1º Sem",
    descricao: "Desenvolvimento de uma análise de gráficos da cidade de SJC (faixa etária, densidade demográfica, etc).",
    imagem: "./images/sitedeapihome.png",
    link: "https://github.com/FATCK06/ProjectAPI_FirstSemester",
    categoria: "dados"
}
];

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

const cursosData = [
    { nome: "Curso Introdutório de SCRUM", instituicao: "FGV", carga: "10h", ano: 2024 },
    { nome: "Escola de Inovadores (Empreendedorismo)", instituicao: "INOVA CPS", carga: "40h", ano: 2024 },
    { nome: "Introdução à Lógica de Programação", instituicao: "UNIVAP", carga: "20h", ano: 2022 }
];

function exibirSaudacao() {
    const horaAtual = new Date().getHours();
    let textoSaudacao = "";

    if (horaAtual >= 5 && horaAtual < 12) {
        textoSaudacao = "Bom dia!";
    } else if (horaAtual >= 12 && horaAtual < 18) {
            textoSaudacao = "Boa tarde!";
    } else {
            textoSaudacao = "Boa noite!";
    }

    document.getElementById('mensagem-saudacao').innerText = textoSaudacao;
}

function renderizarProjetos(filtro = 'todos') {
    const container = document.getElementById('projetos-grid');
    container.innerHTML = "";

    for (let i = 0; i < projetosData.length; i++) {
        const projeto = projetosData[i];
    if (filtro === 'todos' || projeto.categoria === filtro) {
                    
        const card = document.createElement('div');
        card.className = 'projeto-card';
        card.innerHTML = `
            <img src="${projeto.imagem}" alt="${projeto.titulo}" class="projeto-imagem" onerror="this.src='https://via.placeholder.com/400x225?text=Projeto+Visual'">
            <div class="projeto-conteudo">
                <h3 class="projeto-titulo">${projeto.titulo}</h3>
                <p class="projeto-descricao">${projeto.descricao}</p>
                <a href="${projeto.link}" target="_blank" rel="noopener noreferrer" class="button">Ver Projeto 
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                    </svg>
                </a>
            </div>
                    `;
            container.appendChild(card);
        }
    }
}

function filtrarProjetos(categoria, botaoClicado) {
    const botoes = document.querySelectorAll('.btn-filtro');
    for (let i = 0; i < botoes.length; i++) {
        botoes[i].classList.remove('ativo');
    }
    botaoClicado.classList.add('ativo');
    renderizarProjetos(categoria);
}

function renderizarHabilidades() {
    const hardGrid = document.getElementById('hard-skills-grid');
    const softGrid = document.getElementById('soft-skills-grid');

    for (let i = 0; i < hardSkills.length; i++) {
        const skill = hardSkills[i];
        hardGrid.innerHTML += `<span class="habilidade-tag ${skill.classe}"><i class="${skill.icone}"></i>${skill.nome}</span>`;
    }

    for (let i = 0; i < softSkills.length; i++) {
        softGrid.innerHTML += `<span class="habilidade-tag soft-skill-tag">${softSkills[i]}</span>`;
        }
}

function renderizarCursos() {
    const lista = document.getElementById('lista-cursos');
    for (let i = 0; i < cursosData.length; i++) {
        const curso = cursosData[i];
        lista.innerHTML += `
            <li>
                <span class="curso-nome">${curso.nome} <br> <small style="font-weight: 400">${curso.instituicao}</small></span>
                <span class="curso-detalhes">${curso.carga} • ${curso.ano}</span>
            </li>`;
    }
}

const menuToggle = document.getElementById('menu-toggle');
const mainNav = document.querySelector('.main-nav');

menuToggle.addEventListener('click', () => {
    mainNav.classList.toggle('mobile-menu-open');
});

window.onload = function() {
    exibirSaudacao();
    renderizarProjetos('todos');
    renderizarHabilidades();
    renderizarCursos();
};