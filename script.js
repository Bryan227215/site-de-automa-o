// Aguarda o evento DOMContentLoaded para garantir que todas as tags HTML já estejam carregadas na memória
document.addEventListener("DOMContentLoaded", () => {

    // =========================================================================
    // 1. CONTROLE DE MODO ESCURO (DARK MODE) E DESTAQUE DO MENU DE NAVEGAÇÃO
    // =========================================================================

    // Seleciona a tag raiz <html> para alternar a classe "dark-mode"
    const rootEl = document.documentElement;
    // Seleciona a tag <button id="theme-toggle"> no cabeçalho <header>
    const themeToggleBtn = document.getElementById("theme-toggle");

    if (themeToggleBtn) {
        // Verifica se a classe "dark-mode" já foi aplicada inicialmente
        const isDarkInitial = rootEl.classList.contains("dark-mode");
        themeToggleBtn.textContent = isDarkInitial ? "☀️ Modo Claro" : "🌙 Modo Escuro";

        // Adiciona evento de clique na tag <button> para alternar o tema e salvar no navegador
        themeToggleBtn.addEventListener("click", () => {
            rootEl.classList.toggle("dark-mode");
            const isDark = rootEl.classList.contains("dark-mode");
            localStorage.setItem("theme", isDark ? "dark" : "light");
            themeToggleBtn.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
            showAlert(isDark ? "Modo Escuro ativado." : "Modo Claro ativado.", "info");
        });
    }

    // Adiciona a classe "theme-ready" na tag <body> para liberar transições suaves de cor
    requestAnimationFrame(() => {
        document.body.classList.add("theme-ready");
    });

    // Identifica o arquivo HTML atual na URL e destaca a tag <a> correspondente dentro de <nav>
    const currentPage = window.location.pathname.split("/").pop() || "index-v3.html";
    document.querySelectorAll("nav a").forEach(link => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        }
    });


    // =========================================================================
    // 2. SISTEMA DE ALERTA DINÂMICO (NOTIFICAÇÕES TOAST FLUTUANTES)
    // =========================================================================

    // Cria dinamicamente uma tag <div> que servirá de contêiner fixo para os alertas na tela
    const alertContainer = document.createElement("div");
    alertContainer.id = "dynamic-alert-container";
    document.body.appendChild(alertContainer);

    // Função global para exibir alertas temporários (tipos: info, success, warning, danger)
    function showAlert(message, type = "info") {
        // Cria a tag <div> do alerta individual
        const alertBox = document.createElement("div");
        alertBox.className = `dynamic-alert alert-${type}`;

        const icons = {
            info: "ℹ️",
            success: "✅",
            warning: "⚠️",
            danger: "🚨"
        };

        // Insere tags <span> para ícone/mensagem e <button> para fechamento manual
        alertBox.innerHTML = `
            <span class="alert-icon">${icons[type] || "ℹ️"}</span>
            <span class="alert-msg">${message}</span>
            <button type="button" class="alert-close" aria-label="Fechar alerta">&times;</button>
        `;

        alertContainer.appendChild(alertBox);

        // Ativa a animação de entrada na tela
        requestAnimationFrame(() => alertBox.classList.add("show"));

        // Evento de clique na tag <button class="alert-close">
        alertBox.querySelector(".alert-close").addEventListener("click", () => removeAlert(alertBox));

        // Remove automaticamente o alerta após 4 segundos
        setTimeout(() => removeAlert(alertBox), 4000);
    }

    // Função auxiliar para animar a saída e remover a tag <div> do alerta do DOM
    function removeAlert(el) {
        if (!el || !el.parentElement) return;
        el.classList.remove("show");
        setTimeout(() => el.remove(), 300);
    }

    // Dispara um alerta de boas-vindas ao iniciar a página
    setTimeout(() => {
        showAlert("Sistema do Portal de Automação carregado.", "success");
    }, 500);


    // =========================================================================
    // 3. BARRA DE FERRAMENTAS (PESQUISA DE TEXTOS + ACESSO AOS MODAIS)
    // =========================================================================

    // Seleciona a tag principal <main> onde o conteúdo da página está estruturado
    const mainEl = document.querySelector("main");
    if (!mainEl) return;

    // Cria a tag <section> da barra de ferramentas e insere no topo de <main>
    const toolbar = document.createElement("section");
    toolbar.className = "tools-bar card";
    toolbar.innerHTML = `
        <!-- Bloco com tags <input>, <button> e <span> para pesquisa de textos na página -->
        <div class="search-wrapper">
            <input type="text" id="site-search-input" placeholder="🔍 Pesquisar textos na página (ex: CLP, Pascal, 6 bar, NR-12)..." />
            <button type="button" id="btn-clear-search" class="btn-secondary" title="Limpar pesquisa">Limpar</button>
            <span id="search-count" class="search-badge"></span>
        </div>
        <!-- Bloco com tags <button> para abrir os modais interativos e testar alertas -->
        <div class="tools-actions">
            <button type="button" id="btn-open-email" class="btn">✉️ Inscrever E-mail (Modal)</button>
            <button type="button" id="btn-open-ai" class="btn">🤖 Simulador de IA</button>
            <button type="button" id="btn-open-tasks" class="btn">📋 Gerenciador de Tarefas</button>
            <button type="button" id="btn-test-alert" class="btn-secondary">🔔 Testar Alerta</button>
        </div>
    `;
    mainEl.insertBefore(toolbar, mainEl.firstChild);

    // Evento na tag <button id="btn-test-alert"> para disparar alertas industriais simulados
    document.getElementById("btn-test-alert").addEventListener("click", () => {
        const samples = [
            { msg: "Aviso: Verificar filtro de retorno ISO 4406 na unidade hidráulica.", type: "warning" },
            { msg: "Alarme: Queda de pressão detectada na linha pneumática (< 5 bar)!", type: "danger" },
            { msg: "Comunicação PROFINET com CLPs operando em 100%.", type: "success" }
        ];
        const random = samples[Math.floor(Math.random() * samples.length)];
        showAlert(random.msg, random.type);
    });


    // =========================================================================
    // 4. MODO DE PESQUISA PARA ENCONTRAR E DESTACAR TEXTOS NA PÁGINA
    // =========================================================================

    const searchInput = document.getElementById("site-search-input");
    const clearSearchBtn = document.getElementById("btn-clear-search");
    const searchCount = document.getElementById("search-count");

    // Remove todas as tags <mark class="search-highlight"> e restaura o texto original
    function clearHighlights() {
        document.querySelectorAll("mark.search-highlight").forEach(mark => {
            const parent = mark.parentNode;
            parent.replaceChild(document.createTextNode(mark.textContent), mark);
            parent.normalize();
        });
        searchCount.textContent = "";
    }

    // Percorre os nós de texto dentro das tags <section class="card"> e envolve os resultados com <mark>
    function highlightText(term) {
        clearHighlights();
        if (!term || term.trim().length < 2) return;

        const escaped = term.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(`(${escaped})`, "gi");
        let matches = 0;

        // Seleciona apenas os cartões de conteúdo, ignorando a barra de ferramentas e a lista de e-mails
        const contentCards = mainEl.querySelectorAll(".card:not(.tools-bar):not(#email-display-section)");

        contentCards.forEach(card => {
            // Se houver texto correspondente dentro de caixas ocultas (.info-extra), revela temporariamente
            card.querySelectorAll(".info-extra").forEach(info => {
                if (info.textContent.toLowerCase().includes(term.toLowerCase())) {
                    info.style.display = "block";
                }
            });

            const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, null, false);
            const textNodes = [];
            let node;
            while ((node = walker.nextNode())) {
                const tag = node.parentNode.nodeName;
                if (tag !== "SCRIPT" && tag !== "STYLE" && tag !== "BUTTON") {
                    textNodes.push(node);
                }
            }

            textNodes.forEach(textNode => {
                if (regex.test(textNode.nodeValue)) {
                    const wrapperSpan = document.createElement("span");
                    wrapperSpan.innerHTML = textNode.nodeValue.replace(regex, match => {
                        matches++;
                        return `<mark class="search-highlight">${match}</mark>`;
                    });
                    textNode.parentNode.replaceChild(wrapperSpan, textNode);
                }
            });
        });

        searchCount.textContent = matches > 0 ? `${matches} resultado(s)` : "Nenhum resultado";

        if (matches > 0) {
            const firstMatch = document.querySelector("mark.search-highlight");
            if (firstMatch) firstMatch.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }

    // Dispara a busca em tempo real conforme o usuário digita na tag <input id="site-search-input">
    searchInput.addEventListener("input", e => highlightText(e.target.value));

    // Limpa o campo de busca e remove os destaques ao clicar na tag <button id="btn-clear-search">
    clearSearchBtn.addEventListener("click", () => {
        searchInput.value = "";
        clearHighlights();
        showAlert("Pesquisa limpa.", "info");
    });


    // =========================================================================
    // 5. MODAL DE DETALHES TÉCNICOS (CONECTADO AOS BOTÕES .btn-toggle DO HTML)
    // =========================================================================

    // Cria a estrutura do modal reutilizável para exibir os blocos ocultos (.info-extra)
    const techModal = document.createElement("div");
    techModal.id = "tech-modal";
    techModal.className = "custom-modal";
    techModal.innerHTML = `
        <div class="modal-content card">
            <div class="modal-header">
                <h3 id="tech-modal-title">📘 Detalhes Técnicos</h3>
                <button type="button" class="close-modal" data-close="tech-modal" aria-label="Fechar">&times;</button>
            </div>
            <div id="tech-modal-body" class="tech-modal-body"></div>
            <div class="modal-footer">
                <button type="button" class="btn close-modal" data-close="tech-modal">Fechar Janela</button>
            </div>
        </div>
    `;
    document.body.appendChild(techModal);

    // Vincula cada tag <button class="btn-toggle"> do HTML para abrir o modal com o conteúdo técnico
    document.querySelectorAll(".btn-toggle").forEach(btn => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-target");
            const targetEl = document.getElementById(targetId);

            if (targetEl) {
                const parentCard = btn.closest(".card");
                const heading = parentCard ? parentCard.querySelector("h2") : null;
                document.getElementById("tech-modal-title").textContent = heading
                    ? `📘 ${heading.textContent}`
                    : "📘 Detalhes Técnicos";

                // Copia o conteúdo HTML da caixa .info-extra para dentro do corpo do modal
                document.getElementById("tech-modal-body").innerHTML = targetEl.innerHTML;
                techModal.classList.add("open");
            }
        });
    });


    // =========================================================================
    // 6. MODAL DE CADASTRO DE E-MAIL COM ENVIO DIRETO PARA A PÁGINA
    // =========================================================================

    // Cria a janela modal contendo a tag <form> e o campo <input type="email">
    const emailModal = document.createElement("div");
    emailModal.id = "email-modal";
    emailModal.className = "custom-modal";
    emailModal.innerHTML = `
        <div class="modal-content card">
            <div class="modal-header">
                <h3>✉️ Enviar E-mail para a Página</h3>
                <button type="button" class="close-modal" data-close="email-modal" aria-label="Fechar">&times;</button>
            </div>
            <p>Informe seu e-mail e a área de interesse para registrar e exibir na página:</p>
            <form id="email-modal-form" class="email-form">
                <label for="modal-email-input"><strong>Endereço de E-mail:</strong></label>
                <input type="email" id="modal-email-input" placeholder="exemplo@industria.com.br" required />

                <label for="modal-topic-select"><strong>Área Técnica:</strong></label>
                <select id="modal-topic-select">
                    <option value="Visão Geral / Indústria 4.0">Visão Geral / Indústria 4.0</option>
                    <option value="Automação Elétrica">Automação Elétrica</option>
                    <option value="Automação Pneumática">Automação Pneumática</option>
                    <option value="Automação Hidráulica">Automação Hidráulica</option>
                </select>

                <div class="modal-footer">
                    <button type="button" class="btn-secondary close-modal" data-close="email-modal">Cancelar</button>
                    <button type="submit" class="btn">Enviar para a Página</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(emailModal);

    // Cria a seção <section id="email-display-section"> no final de <main> (antes da paginação) para exibir os e-mails enviados
    const emailSection = document.createElement("section");
    emailSection.id = "email-display-section";
    emailSection.className = "card";
    emailSection.style.display = "none";
    emailSection.innerHTML = `
        <h2>📬 E-mails Enviados para a Página</h2>
        <p>Contatos registrados através do formulário modal:</p>
        <ul id="registered-emails-list" class="email-list"></ul>
    `;

    const pageNav = mainEl.querySelector(".page-nav");
    if (pageNav) {
        mainEl.insertBefore(emailSection, pageNav);
    } else {
        mainEl.appendChild(emailSection);
    }

    // Carrega os e-mails salvos no localStorage do navegador
    let savedEmails = JSON.parse(localStorage.getItem("portal_registered_emails")) || [];

    // Renderiza a lista de tags <li> dentro de <ul id="registered-emails-list"> na página
    function renderRegisteredEmails() {
        const listEl = document.getElementById("registered-emails-list");
        listEl.innerHTML = "";

        if (savedEmails.length === 0) {
            emailSection.style.display = "none";
            return;
        }

        emailSection.style.display = "block";

        savedEmails.forEach(item => {
            const li = document.createElement("li");
            li.className = "email-item";
            li.innerHTML = `
                <div class="email-info">
                    <strong>${item.email}</strong>
                    <span class="email-topic">Área: ${item.topic}</span>
                    <small class="email-date">Enviado em: ${item.date}</small>
                </div>
                <button type="button" class="btn-delete-email" data-id="${item.id}" title="Remover e-mail">🗑️</button>
            `;
            listEl.appendChild(li);
        });
    }

    // Captura o envio da tag <form id="email-modal-form"> e envia o e-mail para a página
    document.getElementById("email-modal-form").addEventListener("submit", e => {
        e.preventDefault();
        const emailInput = document.getElementById("modal-email-input");
        const topicSelect = document.getElementById("modal-topic-select");
        const emailValue = emailInput.value.trim();

        if (!emailValue) return;

        const now = new Date();
        const formattedDate = now.toLocaleDateString("pt-BR") + " às " + now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

        savedEmails.unshift({
            id: Date.now(),
            email: emailValue,
            topic: topicSelect.value,
            date: formattedDate
        });

        localStorage.setItem("portal_registered_emails", JSON.stringify(savedEmails));
        renderRegisteredEmails();

        emailInput.value = "";
        emailModal.classList.remove("open");
        showAlert(`E-mail "${emailValue}" enviado para a página!`, "success");

        // Rola suavemente até a seção onde o e-mail foi inserido na página
        emailSection.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    // Permite excluir um e-mail exibido na página ao clicar no botão de lixeira
    document.getElementById("registered-emails-list").addEventListener("click", e => {
        if (e.target.classList.contains("btn-delete-email")) {
            const id = Number(e.target.getAttribute("data-id"));
            savedEmails = savedEmails.filter(item => item.id !== id);
            localStorage.setItem("portal_registered_emails", JSON.stringify(savedEmails));
            renderRegisteredEmails();
            showAlert("E-mail removido da página.", "warning");
        }
    });

    renderRegisteredEmails();


    // =========================================================================
    // 7. GERENCIADOR DE TAREFAS (COM PRIORIDADES E PERSISTÊNCIA LOCAL)
    // =========================================================================

    const taskModal = document.createElement("div");
    taskModal.id = "task-modal";
    taskModal.className = "custom-modal";
    taskModal.innerHTML = `
        <div class="modal-content card">
            <div class="modal-header">
                <h3>📋 Gerenciador de Tarefas de Automação</h3>
                <button type="button" class="close-modal" data-close="task-modal" aria-label="Fechar">&times;</button>
            </div>
            <form id="task-form" class="task-form">
                <input type="text" id="task-input" placeholder="Ex: Revisar lógica Ladder do CLP..." required />
                <select id="task-priority">
                    <option value="Alta">Alta</option>
                    <option value="Média" selected>Média</option>
                    <option value="Baixa">Baixa</option>
                </select>
                <button type="submit" class="btn">Adicionar</button>
            </form>
            <ul id="task-list" class="task-list"></ul>
        </div>
    `;
    document.body.appendChild(taskModal);

    let tasks = JSON.parse(localStorage.getItem("automation_tasks")) || [
        { id: 1, text: "Calibrar sensores indutivos da esteira", priority: "Alta", done: false },
        { id: 2, text: "Verificar pressão da rede pneumática (6 a 8 bar)", priority: "Média", done: true }
    ];

    function saveTasks() {
        localStorage.setItem("automation_tasks", JSON.stringify(tasks));
    }

    function renderTasks() {
        const list = document.getElementById("task-list");
        list.innerHTML = "";

        if (tasks.length === 0) {
            list.innerHTML = `<li class="empty-msg">Nenhuma tarefa cadastrada.</li>`;
            return;
        }

        tasks.forEach(task => {
            const li = document.createElement("li");
            li.className = `task-item ${task.done ? "completed" : ""}`;
            li.innerHTML = `
                <label class="task-label">
                    <input type="checkbox" ${task.done ? "checked" : ""} data-id="${task.id}" />
                    <span>${task.text}</span>
                </label>
                <div class="task-meta">
                    <span class="badge-priority priority-${task.priority.toLowerCase()}">${task.priority}</span>
                    <button type="button" class="btn-delete-task" data-id="${task.id}" title="Excluir tarefa">🗑️</button>
                </div>
            `;
            list.appendChild(li);
        });
    }

    document.getElementById("task-form").addEventListener("submit", e => {
        e.preventDefault();
        const input = document.getElementById("task-input");
        const priority = document.getElementById("task-priority").value;
        if (!input.value.trim()) return;

        tasks.unshift({
            id: Date.now(),
            text: input.value.trim(),
            priority,
            done: false
        });
        saveTasks();
        renderTasks();
        input.value = "";
        showAlert("Nova tarefa adicionada!", "success");
    });

    document.getElementById("task-list").addEventListener("click", e => {
        const id = Number(e.target.getAttribute("data-id"));
        if (!id) return;

        if (e.target.type === "checkbox") {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.done = e.target.checked;
                saveTasks();
                renderTasks();
                showAlert(task.done ? "Tarefa concluída!" : "Tarefa reaberta.", "info");
            }
        } else if (e.target.classList.contains("btn-delete-task")) {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks();
            showAlert("Tarefa excluída.", "warning");
        }
    });

    renderTasks();


    // =========================================================================
    // 8. SIMULADOR DE IA (ASSISTENTE VIRTUAL ESPECIALISTA EM AUTOMAÇÃO)
    // =========================================================================

    const aiModal = document.createElement("div");
    aiModal.id = "ai-modal";
    aiModal.className = "custom-modal";
    aiModal.innerHTML = `
        <div class="modal-content card">
            <div class="modal-header">
                <h3>🤖 Simulador de IA - Especialista Industrial</h3>
                <button type="button" class="close-modal" data-close="ai-modal" aria-label="Fechar">&times;</button>
            </div>
            <div id="ai-chat-box" class="ai-chat-box">
                <div class="ai-msg bot">Olá! Sou o assistente virtual do Portal de Automação. Pergunte sobre <strong>CLPs, IEC 61131-3, Pneumática, Hidráulica, Redes Industriais ou NR-12</strong>.</div>
            </div>
            <div class="ai-suggestions">
                <button type="button" class="chip-btn">Diferença entre pneumática e hidráulica</button>
                <button type="button" class="chip-btn">O que é a norma IEC 61131-3?</button>
                <button type="button" class="chip-btn">Níveis da Pirâmide da Automação</button>
            </div>
            <form id="ai-form" class="ai-form">
                <input type="text" id="ai-input" placeholder="Digite sua pergunta técnica..." required />
                <button type="submit" class="btn">Enviar</button>
            </form>
        </div>
    `;
    document.body.appendChild(aiModal);

    const aiKnowledgeBase = [
        {
            keywords: ["clp", "ladder", "61131", "programação", "linguagem"],
            answer: "Os CLPs seguem a norma <strong>IEC 61131-3</strong>, que define 5 linguagens: <strong>Ladder (LD)</strong>, Diagrama de Blocos Funcionais (FBD), Texto Estruturado (ST), Lista de Instruções (IL) e Sequenciamento Gráfico (SFC/Grafcet)."
        },
        {
            keywords: ["pneumática", "ar comprimido", "bar", "lubrefil", "hidráulica", "diferença"],
            answer: "A <strong>Pneumática</strong> trabalha com ar comprimido (6 a 8 bar), oferecendo alta velocidade e limpeza. Já a <strong>Hidráulica</strong> usa óleo pressurizado (100 a 350+ bar), sendo ideal para forças extremas e precisão rígida."
        },
        {
            keywords: ["rede", "profinet", "modbus", "comunicação", "io-link", "ethernet"],
            answer: "Redes determinísticas como <strong>PROFINET, EtherNet/IP, Modbus TCP e IO-Link</strong> substituem cabos individuais e transmitem diagnósticos e temperatura em tempo real."
        },
        {
            keywords: ["pirâmide", "nível", "scada", "mes", "erp", "indústria 4.0"],
            answer: "A Pirâmide da Automação possui 5 níveis: <strong>1. Chão de Fábrica</strong> (sensores/atuadores), <strong>2. Controle</strong> (CLPs), <strong>3. Supervisão</strong> (SCADA/IHM), <strong>4. Gerenciamento</strong> (MES) e <strong>5. Corporativo</strong> (ERP)."
        },
        {
            keywords: ["nr-12", "segurança", "cortina", "scanner"],
            answer: "A <strong>NR-12</strong> exige dispositivos como cortinas de luz, scanners a laser e relés de segurança para proteger operadores em prensas, robôs e linhas automatizadas."
        }
    ];

    function appendChatMessage(text, sender) {
        const chatBox = document.getElementById("ai-chat-box");
        const msgDiv = document.createElement("div");
        msgDiv.className = `ai-msg ${sender}`;
        msgDiv.innerHTML = text;
        chatBox.appendChild(msgDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
        return msgDiv;
    }

    function processAIQuestion(question) {
        appendChatMessage(question, "user");
        const typingMsg = appendChatMessage("<em>Analisando base técnica...</em>", "bot typing");

        setTimeout(() => {
            typingMsg.remove();
            const qLower = question.toLowerCase();
            const match = aiKnowledgeBase.find(item => item.keywords.some(k => qLower.includes(k)));

            const reply = match
                ? match.answer
                : "Analisei sua pergunta com base no conteúdo do portal. Recomendo consultar as seções de <strong>Arquitetura de Comando, Redes Industriais ou Sistemas Eletrofluídicos</strong>, ou usar a barra de pesquisa no topo!";

            appendChatMessage(reply, "bot");
        }, 650);
    }

    document.getElementById("ai-form").addEventListener("submit", e => {
        e.preventDefault();
        const input = document.getElementById("ai-input");
        if (!input.value.trim()) return;
        processAIQuestion(input.value.trim());
        input.value = "";
    });

    aiModal.querySelectorAll(".chip-btn").forEach(chip => {
        chip.addEventListener("click", () => processAIQuestion(chip.textContent));
    });


    // =========================================================================
    // 9. CONTROLE UNIFICADO DE ABERTURA E FECHAMENTO DOS MODAIS
    // =========================================================================

    document.getElementById("btn-open-email").addEventListener("click", () => {
        emailModal.classList.add("open");
        setTimeout(() => document.getElementById("modal-email-input").focus(), 100);
    });

    document.getElementById("btn-open-ai").addEventListener("click", () => {
        aiModal.classList.add("open");
    });

    document.getElementById("btn-open-tasks").addEventListener("click", () => {
        taskModal.classList.add("open");
    });

    // Fecha o modal ao clicar em qualquer botão com a classe .close-modal
    document.querySelectorAll(".close-modal").forEach(btn => {
        btn.addEventListener("click", () => {
            const targetModal = document.getElementById(btn.getAttribute("data-close"));
            if (targetModal) targetModal.classList.remove("open");
        });
    });

    // Fecha o modal ao clicar no fundo escuro externo
    window.addEventListener("click", e => {
        if (e.target.classList.contains("custom-modal")) {
            e.target.classList.remove("open");
        }
    });

    // Fecha qualquer modal aberto ao pressionar a tecla ESC
    window.addEventListener("keydown", e => {
        if (e.key === "Escape") {
            document.querySelectorAll(".custom-modal.open").forEach(modal => {
                modal.classList.remove("open");
            });
        }
    });
});

