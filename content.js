const forbiddenWords = [
    "sex",
    "porn",
    "nude",
    "xxx",
    "adult",
    "nsfw"
];

// Função de texto
function containsForbiddenText(text) {
    const lower = text.toLowerCase();
    return forbiddenWords.some(word => lower.includes(word));
}

const bodyText = document.body.innerText;

// Bloqueio Inicial (tecto)
if (containsForbiddenText(bodyText)) {
    document.body.innerHTML = `
        <div style="
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            background: #111;
            color: white;
            font-size: 2rem;
            text-align: center;
            padding: 40px;
        ">
            Conteudo Inapropriado Bloqueado
        </div>
    `;
}

// Verifica texto ao carregar
if (containsForbiddenText(document.body.innerText)) {
    blockPage();
}

// Bloqueio de imagens
function blurSuspiciousImages() {
    const images = document.querySelectorAll("img");

    images.forEach(img => {
        const src = (img.src || "").toLowerCase();

        if (
            src.includes("porn") ||
            src.includes("sex") ||
            src.includes("nude") ||
            src.includes("xxx")
        ) {
            img.style.filter = "blur(50px)";
            img.style.pointerEvents = "none";
        }
    })
}

blurSuspiciousImages();

// Observador (para conteudo dinamico)
const observer = new MutationObserver(() => {
    const text = document.body.innerText.toLowerCase();

    if (forbiddenWords.some(words => text.includes(word))) {
        blockPage();
    }
});

blurSuspiciousImages(); //replica para novas imagens

observer.observe(document.body, { childList: true, subtree: true });