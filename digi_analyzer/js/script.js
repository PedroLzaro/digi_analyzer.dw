// =====================================================
// Digi Analyzer - script.js
// Funciona nas duas páginas dentro de html/: index.html (lista) e digicard.html (detalhe)
// =====================================================

const API_URL = "https://digi-api.com/api/v1";

// ---------- Elementos da página de lista ----------
const campoBusca = document.querySelector("#buscar-digimon");
const listaDigimons = document.querySelector(".lista-digimons");

const botaoOrdenarNome = document.querySelector("#ordenar-nome");
const botaoOrdenarId = document.querySelector("#ordenar-id");
const botaoOrdenarNivel = document.querySelector("#ordenar-nivel");
const botaoOrdenarRelease = document.querySelector("#ordenar-release");

const selectNivel = document.querySelector("#filtro-nivel");
const selectTipo = document.querySelector("#filtro-tipo");
const selectAtributo = document.querySelector("#filtro-atributo");
const botaoLimparFiltros = document.querySelector("#limpar-filtros");
const botaoAleatorioLista = document.querySelector("#aleatorio-lista");

// Só cria a mensagem se estiver na página da lista
let mensagemStatus = null;

if (listaDigimons) {
    mensagemStatus = document.createElement("p");
    mensagemStatus.className = "empty-state";
    mensagemStatus.setAttribute("role", "status");
    listaDigimons.appendChild(mensagemStatus);
}

// ---------- Elementos da página de detalhe ----------
const imagemDigimon = document.querySelector("#imagem-digimon");
const identificadorDigimon = document.querySelector("#identificador-digimon");
const nomeDigimon = document.querySelector("#nome-digimon");
const resumoDigimon = document.querySelector("#resumo-digimon");
const nivelDigimon = document.querySelector("#nivel-digimon");
const tipoDigimon = document.querySelector("#tipo-digimon");
const atributoDigimon = document.querySelector("#atributo-digimon");
const fieldDigimon = document.querySelector("#field-digimon");
const releaseDigimon = document.querySelector("#release-digimon");
const habilidadesDigimon = document.querySelector("#habilidades-digimon");
const descricaoDigimon = document.querySelector("#descricao-digimon");
const statusDetalhe = document.querySelector("#status-detalhe");
const perfilDigimon = document.querySelector(".perfil-digimon");

const botaoAnterior = document.querySelector("#digimon-anterior");
const botaoProximo = document.querySelector("#digimon-proximo");
const botaoAleatorio = document.querySelector("#digimon-aleatorio");


// =====================================================
// FUNÇÕES AUXILIARES (usadas nas duas páginas)
// =====================================================

/**
 * Faz uma requisição à API e devolve o JSON.
 * Os erros recebem "status" (erro HTTP) ou "tipo = rede" (sem conexão),
 * para que a interface mostre uma mensagem adequada.
 */
async function requisitarJSON(url, opcoes = {}) {
    let resposta;

    try {
        resposta = await fetch(url, opcoes);
    } catch (erro) {
        if (erro.name === "AbortError") {
            throw erro;
        }

        const erroRede = new Error("Sem conexão com a API");
        erroRede.tipo = "rede";
        throw erroRede;
    }

    if (!resposta.ok) {
        const erroHttp = new Error(`Erro ${resposta.status} na API`);
        erroHttp.status = resposta.status;
        throw erroHttp;
    }

    return resposta.json();
}

/** Traduz um erro técnico em uma mensagem para o usuário. */
function mensagemDeErro(erro) {
    if (erro.tipo === "rede") {
        return "Não foi possível conectar à API. Verifique sua internet.";
    }

    if (erro.status === 404) {
        return "Digimon não encontrado.";
    }

    if (erro.status >= 500) {
        return "A API está com problemas no momento. Tente de novo em instantes.";
    }

    return "Ocorreu um erro ao carregar os dados.";
}

/**
 * A API devolve níveis, tipos, atributos e áreas como objetos
 * (ex.: { id, level }). Essas funções pegam só o texto de cada item.
 */
function nomeDoItem(item) {
    if (!item) {
        return "";
    }

    if (typeof item === "string") {
        return item;
    }

    return item.level || item.type || item.attribute || item.field || item.name || "";
}

function nomesDos(lista) {
    return (lista || []).map(nomeDoItem).filter(Boolean);
}

function obterRelease(dados) {
    return dados.releaseDate ?? dados.release_date ?? "";
}

function escolherDescricao(dados) {
    const descricoes = dados.descriptions || [];
    const emIngles = descricoes.find(d => /^en/i.test(d.language || ""));

    return (
        emIngles?.description ||
        descricoes[1]?.description ||
        descricoes[0]?.description ||
        ""
    );
}


// =====================================================
// PÁGINA DE DETALHE (digicard.html)
// =====================================================

async function buscarDigimon(id) {
    return requisitarJSON(`${API_URL}/digimon/${id}`);
}

function mostrarDigimon(dados) {
    const idFormatado = String(dados.id).padStart(3, "0");
    const descricao = escolherDescricao(dados);

    imagemDigimon.src = dados.images?.[0]?.href || "";
    imagemDigimon.alt = dados.name;

    identificadorDigimon.textContent = `DIGIMON · ID ${idFormatado}`;
    nomeDigimon.textContent = dados.name;

    resumoDigimon.textContent = descricao || "Sem resumo disponível.";

    nivelDigimon.textContent =
        nomesDos(dados.levels).join(", ") || "Desconhecido";

    tipoDigimon.textContent =
        nomesDos(dados.types).join(", ") || "Desconhecido";

    atributoDigimon.textContent =
        nomesDos(dados.attributes).join(", ") || "Desconhecido";

    fieldDigimon.textContent =
        nomesDos(dados.fields).join(", ") || "Desconhecido";

    releaseDigimon.textContent =
        obterRelease(dados) || "Desconhecido";

    descricaoDigimon.textContent = descricao || "Sem descrição disponível.";

    habilidadesDigimon.innerHTML = "";

    if (dados.skills && dados.skills.length > 0) {
        dados.skills.forEach(habilidade => {
            const dt = document.createElement("dt");
            const dd = document.createElement("dd");

            dt.textContent = habilidade.skill;
            dd.textContent = habilidade.description || "Sem descrição.";

            habilidadesDigimon.appendChild(dt);
            habilidadesDigimon.appendChild(dd);
        });
    } else {
        habilidadesDigimon.textContent = "Nenhuma habilidade encontrada.";
    }
}

// Mensagem de carregamento / erro na página de detalhe
function mostrarStatusDetalhe(texto, tipo = "") {
    if (!statusDetalhe) {
        return;
    }

    statusDetalhe.textContent = texto;
    statusDetalhe.className = `status-detalhe ${tipo}`.trim();
    statusDetalhe.hidden = false;
}

function limparStatusDetalhe() {
    if (statusDetalhe) {
        statusDetalhe.hidden = true;
        statusDetalhe.textContent = "";
    }
}

let idAtual = null;
let carregandoDigimon = false;

// Desativa os botões e escurece o card enquanto a API responde
function definirCarregamentoDetalhe(carregando) {
    if (perfilDigimon) {
        perfilDigimon.classList.toggle("carregando", carregando);
    }

    [botaoAnterior, botaoProximo, botaoAleatorio].forEach(botao => {
        if (botao) {
            botao.disabled = carregando;
        }
    });

    if (carregando) {
        mostrarStatusDetalhe("Carregando Digimon...", "carregando");
        return;
    }

    // O primeiro Digimon (ID 1) não tem anterior
    if (botaoAnterior && idAtual !== null) {
        botaoAnterior.disabled = idAtual <= 1;
    }
}

/**
 * Carrega um Digimon na tela.
 * "passo" (1 ou -1) é usado pelos botões Próximo/Anterior: como a API
 * pode ter IDs que não existem, em caso de 404 tentamos o ID seguinte.
 * Retorna true se conseguiu carregar.
 */
async function irParaDigimon(id, passo = 0) {
    if (carregandoDigimon) {
        return false;
    }

    carregandoDigimon = true;
    definirCarregamentoDetalhe(true);

    let idTentativa = Number(id);
    let tentativas = 0;

    try {
        while (true) {
            try {
                const dados = await buscarDigimon(idTentativa);

                mostrarDigimon(dados);

                idAtual = dados.id;

                // Atualiza o ID na URL
                history.replaceState(null, "", `?id=${dados.id}`);

                limparStatusDetalhe();
                return true;
            } catch (erro) {
                const podeTentarOutro =
                    erro.status === 404 &&
                    passo !== 0 &&
                    tentativas < 20 &&
                    idTentativa + passo >= 1;

                if (!podeTentarOutro) {
                    throw erro;
                }

                idTentativa += passo;
                tentativas++;
            }
        }
    } catch (erro) {
        console.error(erro);
        mostrarStatusDetalhe(mensagemDeErro(erro), "erro");
        return false;
    } finally {
        carregandoDigimon = false;
        definirCarregamentoDetalhe(false);
    }
}

if (nomeDigimon) {
    const parametros = new URLSearchParams(window.location.search);
    const idInicial = parametros.get("id") || 1;

    irParaDigimon(idInicial);
}

if (botaoProximo) {
    botaoProximo.addEventListener("click", () => {
        if (idAtual !== null) {
            irParaDigimon(idAtual + 1, 1);
        }
    });
}

if (botaoAnterior) {
    botaoAnterior.addEventListener("click", () => {
        if (idAtual !== null && idAtual > 1) {
            irParaDigimon(idAtual - 1, -1);
        }
    });
}

if (botaoAleatorio) {
    botaoAleatorio.addEventListener("click", async () => {
        if (carregandoDigimon) {
            return;
        }

        // Alguns IDs não existem, então tenta de novo se der 404
        for (let tentativa = 0; tentativa < 5; tentativa++) {
            const idAleatorio = Math.floor(Math.random() * 1500) + 1;

            if (await irParaDigimon(idAleatorio)) {
                break;
            }
        }
    });
}


// =====================================================
// PÁGINA DE LISTA (index.html)
// =====================================================

let timerBusca = null;
let controllerBusca = null;
let requisicaoAtual = 0;
let buscando = false;

// Guarda na memória os Digimons carregados atualmente
let digimonsAtuais = [];

// Ordenação: "id", "nome", "nivel" ou "release" (1 = crescente, -1 = decrescente)
let criterioOrdenacao = "id";
let direcaoOrdenacao = 1;

// Filtros escolhidos
let filtroNivel = "";
let filtroTipo = "";
let filtroAtributo = "";

// Configuração da paginação
let paginaAtual = 1;
const digimonsPorPagina = 60;

const botaoPaginaAnterior =
    document.querySelector("#pagina-anterior");

const botaoPaginaProxima =
    document.querySelector("#pagina-proxima");

const numeroPagina =
    document.querySelector("#numero-pagina");


// ---------- Mensagem de status (carregando / erro / vazio) ----------

function mostrarStatus(texto, { carregando = false, erro = false, aoTentarNovamente = null } = {}) {
    if (!mensagemStatus) {
        return;
    }

    mensagemStatus.style.display = "block";
    mensagemStatus.classList.toggle("erro", erro);
    mensagemStatus.replaceChildren();

    if (carregando) {
        const spinner = document.createElement("span");
        spinner.className = "spinner";
        spinner.setAttribute("aria-hidden", "true");
        mensagemStatus.appendChild(spinner);
    }

    mensagemStatus.append(texto);

    if (aoTentarNovamente) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "tentar-novamente";
        botao.textContent = "Tentar novamente";
        botao.addEventListener("click", aoTentarNovamente);
        mensagemStatus.appendChild(botao);
    }
}

function esconderStatus() {
    if (mensagemStatus) {
        mensagemStatus.style.display = "none";
    }
}


// ---------- Dados extras de cada Digimon (nível, tipo, release) ----------
// A lista da API só traz nome, ID e imagem. Para filtrar por tipo e ordenar
// por release precisamos consultar o detalhe de cada Digimon. Os resultados
// ficam guardados em cache (memória + localStorage) para só buscar uma vez.

const CHAVE_CACHE = "digi-analyzer-detalhes-v1";
const cacheDetalhes = carregarCacheLocal();

function carregarCacheLocal() {
    try {
        const salvo = JSON.parse(localStorage.getItem(CHAVE_CACHE) || "{}");

        return new Map(
            Object.entries(salvo).map(([id, dados]) => [Number(id), dados])
        );
    } catch (erro) {
        return new Map();
    }
}

function salvarCacheLocal() {
    try {
        localStorage.setItem(
            CHAVE_CACHE,
            JSON.stringify(Object.fromEntries(cacheDetalhes))
        );
    } catch (erro) {
        // Sem localStorage o site continua funcionando, só sem cache entre visitas
    }
}

function resumirDetalhe(dados) {
    return {
        niveis: nomesDos(dados.levels),
        tipos: nomesDos(dados.types),
        atributos: nomesDos(dados.attributes),
        release: obterRelease(dados)
    };
}

/**
 * Busca o detalhe dos Digimons da lista que ainda não estão no cache,
 * várias requisições ao mesmo tempo, mostrando o progresso na tela.
 */
async function garantirDetalhes(lista, cancelado) {
    const pendentes = lista.filter(digimon => !cacheDetalhes.has(digimon.id));
    const total = pendentes.length;

    if (total === 0) {
        return;
    }

    let concluidos = 0;
    let falhas = 0;

    mostrarStatus(`Analisando Digimons... 0/${total} (só na primeira vez)`, { carregando: true });

    async function trabalhador() {
        while (pendentes.length > 0 && !cancelado()) {
            const digimon = pendentes.shift();

            try {
                const dados = await requisitarJSON(`${API_URL}/digimon/${digimon.id}`);
                cacheDetalhes.set(digimon.id, resumirDetalhe(dados));
            } catch (erro) {
                falhas++;
            }

            concluidos++;

            if (!cancelado()) {
                mostrarStatus(
                    `Analisando Digimons... ${concluidos}/${total} (só na primeira vez)`,
                    { carregando: true }
                );
            }
        }
    }

    await Promise.all(Array.from({ length: 8 }, trabalhador));

    salvarCacheLocal();

    if (!cancelado() && falhas === total) {
        const erroRede = new Error("Falha ao consultar os detalhes");
        erroRede.tipo = "rede";
        throw erroRede;
    }
}


// ---------- Níveis (filtro) ----------

let opcoesNiveis = [];

// Posição de cada nível na linha de evolução (aceita os dois nomes usados pelo Digimon)
function ordemDoNivelPeloNome(nome) {
    const novaNomenclatura = opcoesNiveis.some(n =>
        ["child", "adult", "perfect"].includes(n.toLowerCase())
    );

    const ordem = {
        "baby i": 1, "fresh": 1,
        "baby ii": 2, "in training": 2, "in-training": 2,
        "child": 3, "rookie": 3,
        "adult": 4, "champion": 4,
        "perfect": 5,
        "ultimate": novaNomenclatura ? 6 : 5,
        "mega": 6,
        "ultra": 7, "super ultimate": 7,
        "armor": 8,
        "hybrid": 9,
        "unknown": 99
    };

    const nomeNormalizado = nome.toLowerCase().trim();

    if (nomeNormalizado in ordem) {
        return ordem[nomeNormalizado];
    }

    // Nível desconhecido: usa a ordem em que a API devolveu
    return 50 + Math.max(opcoesNiveis.indexOf(nome), 0);
}

// Transforma "1997", "1997-12-01" etc. em um número comparável
function valorRelease(digimon) {
    const texto = cacheDetalhes.get(digimon.id)?.release || "";
    const partes = /(\d{4})(?:\D+(\d{1,2}))?(?:\D+(\d{1,2}))?/.exec(texto);

    if (!partes) {
        return null;
    }

    return Number(partes[1]) * 10000 + Number(partes[2] || 0) * 100 + Number(partes[3] || 0);
}

function valorNivel(digimon) {
    const niveis = cacheDetalhes.get(digimon.id)?.niveis || [];

    if (niveis.length === 0) {
        return null;
    }

    return Math.min(...niveis.map(ordemDoNivelPeloNome));
}


// ---------- Ordenação ----------

// Valores vazios ficam sempre no fim da lista, seja crescente ou decrescente
function compararNumeros(a, b) {
    if (a === null && b === null) {
        return 0;
    }

    if (a === null) {
        return 1;
    }

    if (b === null) {
        return -1;
    }

    return (a - b) * direcaoOrdenacao;
}

function compararDigimons(a, b) {
    let resultado = 0;

    if (criterioOrdenacao === "nome") {
        resultado = a.name.localeCompare(b.name) * direcaoOrdenacao;
    } else if (criterioOrdenacao === "nivel") {
        resultado = compararNumeros(valorNivel(a), valorNivel(b));
    } else if (criterioOrdenacao === "release") {
        resultado = compararNumeros(valorRelease(a), valorRelease(b));
    } else {
        resultado = (a.id - b.id) * direcaoOrdenacao;
    }

    // Em caso de empate, desempata pelo ID
    return resultado || a.id - b.id;
}

// Garante que os dados necessários para a ordenação escolhida já foram carregados
async function prepararOrdenacao(lista, cancelado) {
    let criterio;

    do {
        criterio = criterioOrdenacao;

        if (criterio === "release") {
            await garantirDetalhes(lista, cancelado);
        } else if (criterio === "nivel") {
            await garantirDetalhes(lista, cancelado);
        }
    } while (criterio !== criterioOrdenacao && !cancelado());
}

function atualizarBotoesOrdenacao() {
    const botoes = {
        id: [botaoOrdenarId, "Ordenar por ID"],
        nome: [botaoOrdenarNome, "Ordenar por nome"],
        nivel: [botaoOrdenarNivel, "Ordenar por nível"],
        release: [botaoOrdenarRelease, "Ordenar por lançamento"]
    };

    Object.entries(botoes).forEach(([criterio, [botao, rotulo]]) => {
        if (!botao) {
            return;
        }

        const ativo = criterio === criterioOrdenacao;
        const seta = direcaoOrdenacao === 1 ? " ▲" : " ▼";

        botao.classList.toggle("ativo", ativo);
        botao.setAttribute("aria-pressed", String(ativo));
        botao.textContent = ativo ? rotulo + seta : rotulo;
    });
}

/**
 * Clique em um botão de ordenação: se já era o critério ativo, inverte a
 * direção (crescente/decrescente); senão, passa a ordenar por ele.
 */
async function ordenarPor(criterio) {
    if (criterio === criterioOrdenacao) {
        direcaoOrdenacao *= -1;
    } else {
        criterioOrdenacao = criterio;
        direcaoOrdenacao = 1;
    }

    atualizarBotoesOrdenacao();
    paginaAtual = 1;

    // Se uma busca está em andamento, ela mesma aplica a nova ordenação
    if (buscando) {
        return;
    }

    const idRequisicao = ++requisicaoAtual;
    const cancelado = () => idRequisicao !== requisicaoAtual;

    try {
        await prepararOrdenacao(digimonsAtuais, cancelado);

        if (!cancelado()) {
            renderizarDigimons(digimonsAtuais);
        }
    } catch (erro) {
        if (!cancelado()) {
            console.error("Erro ao ordenar:", erro);
            mostrarStatus(mensagemDeErro(erro), {
                erro: true,
                aoTentarNovamente: () => ordenarPor(criterioOrdenacao)
            });
        }
    }
}


// ---------- Desenho dos cards ----------

function obterImagemDigimon(digimon) {
    if (!digimon) {
        return "";
    }

    return digimon.images?.[0]?.href || digimon.image || "";
}

// Linha extra no card que mostra os dados usados na ordenação
function textoExtraDoCard(digimon) {
    if (criterioOrdenacao === "nivel") {
        const niveis = cacheDetalhes.get(digimon.id)?.niveis;
        return niveis?.length ? `Nível: ${niveis.join(", ")}` : "";
    }

    if (criterioOrdenacao === "release") {
        const release = cacheDetalhes.get(digimon.id)?.release;
        return release ? `Lançamento: ${release}` : "";
    }

    return "";
}

/**
 * Ordena e desenha os cards na tela.
 * Tanto a busca da API quanto os botões de ordenar usam esta função.
 */
function renderizarDigimons(lista) {
    if (!listaDigimons) {
        return;
    }

    // Remove os cards antigos
    const cardsAntigos = listaDigimons.querySelectorAll(".card");
    cardsAntigos.forEach(card => card.remove());

    // Ordena os Digimons
    const listaOrdenada = [...lista].sort(compararDigimons);

    // Calcula a quantidade de páginas
    const totalPaginas = Math.ceil(
        listaOrdenada.length / digimonsPorPagina
    );

    // Impede que a página atual ultrapasse o limite
    paginaAtual = Math.max(1, Math.min(
        paginaAtual,
        totalPaginas || 1
    ));

    // Calcula quais Digimons serão exibidos
    const inicio = (paginaAtual - 1) * digimonsPorPagina;
    const fim = inicio + digimonsPorPagina;

    const digimonsExibidos = listaOrdenada.slice(inicio, fim);

    // Mensagem quando não encontrar Digimons
    if (lista.length === 0) {
        mostrarStatus("Nenhum Digimon encontrado.");

        if (document.querySelector(".paginacao")) {
            document.querySelector(".paginacao").style.display = "none";
        }

        return;
    }

    esconderStatus();

    // Cria os cards somente dos Digimons da página atual
    digimonsExibidos.forEach(digimon => {
        const card = document.createElement("a");
        card.className = "card";
        card.href = `./digicard.html?id=${digimon.id}`;

        const idFormatado = String(digimon.id).padStart(3, "0");
        const imagemDigimonCard = obterImagemDigimon(digimon);
        const textoExtra = textoExtraDoCard(digimon);

        card.innerHTML = `
            <img src="${imagemDigimonCard}" alt="${digimon.name}" loading="lazy">
            <h2>${digimon.name}</h2>
            <p>ID: ${idFormatado}</p>
            ${textoExtra ? `<p class="info-extra">${textoExtra}</p>` : ""}
        `;

        listaDigimons.appendChild(card);
    });

    // Atualiza os controles da paginação
    const paginacao = document.querySelector(".paginacao");

    if (paginacao) {
        paginacao.style.display = "flex";

        numeroPagina.textContent =
            `Página ${paginaAtual} de ${totalPaginas}`;

        botaoPaginaAnterior.disabled = paginaAtual === 1;

        botaoPaginaProxima.disabled =
            paginaAtual === totalPaginas;
    }
}


// ---------- Busca na API ----------

/**
 * Busca todas as páginas de uma lista da API (pageSize=1000).
 * Se a API responder 404 (nenhum resultado), devolve lista vazia.
 */
async function buscarListaCompleta(urlBase, signal) {
    const resultados = [];
    let pagina = 0;
    let temProximaPagina = true;

    while (temProximaPagina) {
        const separador = urlBase.includes("?") ? "&" : "?";
        const url = `${urlBase}${separador}page=${pagina}&pageSize=1000`;

        let dados;

        try {
            dados = await requisitarJSON(url, { signal });
        } catch (erro) {
            if (erro.status === 404) {
                return resultados;
            }

            throw erro;
        }

        if (!Array.isArray(dados.content)) {
            break;
        }

        resultados.push(...dados.content);
        temProximaPagina = Boolean(dados.pageable?.nextPage);
        pagina += 1;
    }

    return resultados;
}

// Confere se um Digimon (com dados completos) passa pelos filtros escolhidos
function passaNosFiltros(detalhe) {
    const contem = (lista, valor) =>
        !valor || lista.some(item => item.toLowerCase() === valor.toLowerCase());

    return (
        contem(detalhe.niveis, filtroNivel) &&
        contem(detalhe.tipos, filtroTipo) &&
        contem(detalhe.atributos, filtroAtributo)
    );
}

/**
 * Busca Digimons na API com base no nome (ou ID) digitado e nos filtros.
 * - Nome: usa ?name=, e os filtros de nível e atributo vão como ?level= e ?attribute=
 * - ID: busca o Digimon direto e confere os filtros nele
 * - Tipo: a lista da API não filtra por tipo, então filtramos aqui usando os detalhes
 * @param {string} termo - Nome ou ID para pesquisa.
 */
async function buscarDigimonsDaAPI(termo = "") {
    if (!listaDigimons) {
        return;
    }

    if (controllerBusca) {
        controllerBusca.abort();
    }

    const controller = new AbortController();
    controllerBusca = controller;
    const idRequisicao = ++requisicaoAtual;
    const cancelado = () => idRequisicao !== requisicaoAtual;

    buscando = true;

    try {
        mostrarStatus("Carregando...", { carregando: true });

        const termoLimpo = String(termo).trim();
        const buscaEhNumero = /^\d+$/.test(termoLimpo);

        const cardsAntigos = listaDigimons.querySelectorAll(".card");
        cardsAntigos.forEach(card => card.remove());

        let resultados = [];

        if (buscaEhNumero) {
            // Busca por ID: a API devolve o Digimon completo
            try {
                const dados = await requisitarJSON(
                    `${API_URL}/digimon/${Number.parseInt(termoLimpo, 10)}`,
                    { signal: controller.signal }
                );

                const detalhe = resumirDetalhe(dados);
                cacheDetalhes.set(dados.id, detalhe);

                if (passaNosFiltros(detalhe)) {
                    resultados.push(dados);
                }
            } catch (erro) {
                if (erro.status !== 404) {
                    throw erro;
                }
            }
        } else {
            const parametros = new URLSearchParams();

            if (termoLimpo) {
                parametros.set("name", termoLimpo);
            }

            if (filtroNivel) {
                parametros.set("level", filtroNivel);
            }

            if (filtroAtributo) {
                parametros.set("attribute", filtroAtributo);
            }

            const consulta = parametros.toString();

            resultados = await buscarListaCompleta(
                `${API_URL}/digimon${consulta ? `?${consulta}` : ""}`,
                controller.signal
            );

            if (cancelado()) {
                return;
            }

            // Filtro por tipo (feito aqui, com os detalhes de cada Digimon)
            if (filtroTipo) {
                await garantirDetalhes(resultados, cancelado);

                if (cancelado()) {
                    return;
                }

                resultados = resultados.filter(digimon => {
                    const detalhe = cacheDetalhes.get(digimon.id);
                    return detalhe && passaNosFiltros(detalhe);
                });
            }
        }

        if (cancelado()) {
            return;
        }

        await prepararOrdenacao(resultados, cancelado);

        if (cancelado()) {
            return;
        }

        digimonsAtuais = resultados;

        // Sempre começa pela primeira página após uma pesquisa
        paginaAtual = 1;

        renderizarDigimons(digimonsAtuais);

    } catch (erro) {
        if (controller.signal.aborted || cancelado()) {
            return;
        }

        console.error("Erro ao carregar Digimons:", erro);

        digimonsAtuais = [];

        mostrarStatus(mensagemDeErro(erro), {
            erro: true,
            aoTentarNovamente: () => buscarDigimonsDaAPI(campoBusca ? campoBusca.value : "")
        });

        const paginacao = document.querySelector(".paginacao");

        if (paginacao) {
            paginacao.style.display = "none";
        }
    } finally {
        if (!cancelado()) {
            buscando = false;
        }
    }
}


// ---------- Opções dos filtros (carregadas da API) ----------

const ATRIBUTOS_PADRAO = ["Data", "Vaccine", "Virus", "Free", "Variable", "Unknown", "No Data"];

/** Busca todas as páginas de /level, /type ou /attribute e devolve só os nomes. */
async function carregarNomes(endpoint) {
    const nomes = [];
    let pagina = 0;
    let temProximaPagina = true;

    while (temProximaPagina) {
        const dados = await requisitarJSON(
            `${API_URL}/${endpoint}?page=${pagina}&pageSize=100`
        );

        const itens = Array.isArray(dados.content)
            ? dados.content
            : Array.isArray(dados.content?.fields)
                ? dados.content.fields
                : [];

        itens.forEach(item => {
            const nome = nomeDoItem(item);

            if (nome && !nomes.includes(nome)) {
                nomes.push(nome);
            }
        });

        temProximaPagina = itens.length > 0 && Boolean(dados.pageable?.nextPage);
        pagina += 1;
    }

    return nomes;
}

function preencherSelect(select, nomes) {
    nomes.forEach(nome => {
        const opcao = document.createElement("option");
        opcao.value = nome;
        opcao.textContent = nome;
        select.appendChild(opcao);
    });
}

async function carregarOpcoesDosFiltros() {
    if (!selectNivel || !selectTipo || !selectAtributo) {
        return;
    }

    const [niveis, tipos, atributos] = await Promise.allSettled([
        carregarNomes("level"),
        carregarNomes("type"),
        carregarNomes("attribute")
    ]);

    if (niveis.status === "fulfilled" && niveis.value.length > 0) {
        opcoesNiveis = niveis.value;

        // Mostra os níveis na ordem de evolução
        const niveisOrdenados = [...opcoesNiveis].sort(
            (a, b) => ordemDoNivelPeloNome(a) - ordemDoNivelPeloNome(b)
        );

        preencherSelect(selectNivel, niveisOrdenados);
    } else {
        selectNivel.disabled = true;
        selectNivel.title = "Não foi possível carregar os níveis";
    }

    if (tipos.status === "fulfilled" && tipos.value.length > 0) {
        preencherSelect(selectTipo, [...tipos.value].sort((a, b) => a.localeCompare(b)));
    } else {
        selectTipo.disabled = true;
        selectTipo.title = "Não foi possível carregar os tipos";
    }

    const nomesAtributos =
        atributos.status === "fulfilled" && atributos.value.length > 0
            ? atributos.value
            : ATRIBUTOS_PADRAO;

    preencherSelect(selectAtributo, [...nomesAtributos].sort((a, b) => a.localeCompare(b)));
}


// ---------- Eventos da página de lista ----------

if (botaoOrdenarNome) {
    botaoOrdenarNome.addEventListener("click", () => ordenarPor("nome"));
}

if (botaoOrdenarId) {
    botaoOrdenarId.addEventListener("click", () => ordenarPor("id"));
}

if (botaoOrdenarNivel) {
    botaoOrdenarNivel.addEventListener("click", () => ordenarPor("nivel"));
}

if (botaoOrdenarRelease) {
    botaoOrdenarRelease.addEventListener("click", () => ordenarPor("release"));
}

// Filtros: cada mudança refaz a busca
function aplicarFiltros() {
    filtroNivel = selectNivel.value;
    filtroTipo = selectTipo.value;
    filtroAtributo = selectAtributo.value;

    buscarDigimonsDaAPI(campoBusca ? campoBusca.value : "");
}

[selectNivel, selectTipo, selectAtributo].forEach(select => {
    if (select) {
        select.addEventListener("change", aplicarFiltros);
    }
});

if (botaoLimparFiltros) {
    botaoLimparFiltros.addEventListener("click", () => {
        selectNivel.value = "";
        selectTipo.value = "";
        selectAtributo.value = "";

        aplicarFiltros();
    });
}

// "Me surpreenda" na lista: abre um Digimon aleatório entre os resultados atuais
if (botaoAleatorioLista) {
    botaoAleatorioLista.addEventListener("click", () => {
        if (digimonsAtuais.length === 0) {
            mostrarStatus("Não há Digimons na lista para sortear.");
            return;
        }

        const sorteado =
            digimonsAtuais[Math.floor(Math.random() * digimonsAtuais.length)];

        window.location.href = `./digicard.html?id=${sorteado.id}`;
    });
}

// Ouve a digitação no campo de busca utilizando Debounce (evita requisições excessivas)
if (campoBusca) {
    campoBusca.addEventListener("input", () => {
        clearTimeout(timerBusca);
        timerBusca = setTimeout(() => {
            const termoBusca = campoBusca.value.trim().toLowerCase();
            buscarDigimonsDaAPI(termoBusca);
        }, 300); // Aguarda 300ms após o usuário parar de digitar
    });
}

// Carrega os filtros e os Digimons iniciais assim que a página abre
if (listaDigimons) {
    document.addEventListener("DOMContentLoaded", () => {
        atualizarBotoesOrdenacao();
        carregarOpcoesDosFiltros();
        buscarDigimonsDaAPI();
    });
}

// Botão para voltar uma página
if (botaoPaginaAnterior) {
    botaoPaginaAnterior.addEventListener("click", () => {
        if (paginaAtual > 1) {
            paginaAtual--;
            renderizarDigimons(digimonsAtuais);
        }
    });
}

// Botão para avançar uma página
if (botaoPaginaProxima) {
    botaoPaginaProxima.addEventListener("click", () => {
        const totalPaginas = Math.ceil(
            digimonsAtuais.length / digimonsPorPagina
        );

        if (paginaAtual < totalPaginas) {
            paginaAtual++;
            renderizarDigimons(digimonsAtuais);
        }
    });
}
