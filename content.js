(function () {
    // Whitelist - domínios confiáveis para ignorar a verificação e poupar processamento
    const whitelist = [
        "google.com", "youtube.com", "bing.com", "yahoo.com", "wikipedia.org",
        "facebook.com", "instagram.com", "twitter.com", "x.com"
    ];

    // Ignora a execução se for um site da whitelist
    if (whitelist.some(site => location.hostname.includes(site))) {
        return;
    }

    // Palavras proibidas e seus "pesos" correspondentes
    const forbiddenWords = {
        "porn": 10,
        "porno": 10,
        "pornography": 10,
        "xvideos": 1,
        "pornhub": 10,
        "xnxx": 10,
        "redtube": 10,
        "xhamster": 10,
        "camgirl": 10,
        "milf": 5,
        "nsfw": 5,
        "onlyfans": 5,
        "xxx": 5,
        // Palavras contextuais que recebem pesos menores e requerem múltiplas menções para bloquear
        "sex": 3,
        "nude": 4,
        "naked": 3,
        "adult": 2
    };

    // Se a pontuação na página for maior ou igual a esse limite, bloqueia.
    const threshold = 15;

    function calculateScore(text) {
        let score = 0;
        const lowerText = text.toLowerCase();

        for (const [word, weight] of Object.entries(forbiddenWords)) {
            // Usa limite de palavras (\b) para evitar correspondência em fragmentos (ex: evitar que "essex" dispare "sex")
            const regex = new RegExp(`\\b${word}\\b`, 'gi');
            const matches = lowerText.match(regex);

            if (matches) {
                // Adiciona o peso e dá um peso menor a repetições para evitar falso-positivo com 1 só palavra sendo repetida
                score += weight + (matches.length - 1) * (weight * 0.2);
            }
        }
        return score;
    }

    let isBlocked = false;
    let observer;

    function blockPage() {
        if (isBlocked) return;
        isBlocked = true;

        // Substitui a raiz do HTML inteiro para segurança maior
        document.documentElement.innerHTML = `
            <head>
                <title>Conteúdo Bloqueado</title>
            </head>
            <body style="
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                height: 100vh;
                background: #111;
                color: white;
                font-family: sans-serif;
                text-align: center;
                padding: 40px;
                margin: 0;
                overflow: hidden;
            ">
                <h1 style="font-size: 3rem; color: #ff4c4c; margin-bottom: 20px;">Acesso Bloqueado</h1>
                <p style="font-size: 1.5rem;">O conteúdo desta página foi considerado inadequado e bloqueado pela sua extensão.</p>
            </body>
        `;

        // Desconecta o observador ao bloquear
        if (observer) {
            observer.disconnect();
        }
    }

    function checkContent() {
        if (isBlocked) return;

        const bodyText = document.body ? document.body.innerText : "";
        if (!bodyText) return;

        const score = calculateScore(bodyText);

        if (score >= threshold) {
            blockPage();
        }
    }

    // Bloqueio de imagens (ofusca caso o link tenha palavras pesadas)
    function blurSuspiciousImages() {
        if (isBlocked) return;

        const images = document.querySelectorAll("img:not([data-checked])");
        const strictWords = ["porn", "xxx", "xvideos", "pornhub", "xnxx", "redtube"];

        images.forEach(img => {
            img.dataset.checked = "true"; // marca como checado

            const src = (img.src || "").toLowerCase();
            const alt = (img.alt || "").toLowerCase();

            if (strictWords.some(word => src.includes(word) || alt.includes(word))) {
                img.style.filter = "blur(50px)";
                img.style.pointerEvents = "none";
            }
        });
    }

    function runChecks() {
        checkContent();
        blurSuspiciousImages();
    }

    // Verificação inicial
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", runChecks);
    } else {
        runChecks();
    }

    // Observador (para conteúdo dinâmico) com melhoria de performance (Debounce)
    observer = new MutationObserver((mutations) => {
        if (isBlocked) return;

        let hasNewNodes = false;
        for (const mutation of mutations) {
            if (mutation.addedNodes.length > 0) {
                hasNewNodes = true;
                break;
            }
        }

        if (hasNewNodes) {
            // Evita rodar inumeras vezes ao acumular requisições de renderização
            clearTimeout(window.nsfwCheckTimeout);
            window.nsfwCheckTimeout = setTimeout(runChecks, 800);
        }
    });

    function startObserver() {
        if (document.body) {
            observer.observe(document.body, { childList: true, subtree: true, characterData: true });
        } else {
            setTimeout(startObserver, 100);
        }
    }

    startObserver();

})();