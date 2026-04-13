function updateTime() {
    const now = new Date();

    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');

    document.getElementById("time").innerText = `${hours}:${minutes}`;
    document.getElementById("date").innerText = now.toDateString();

    // Tema dia/noite
    if (hours >= 6 && hours < 18) {
        document.body.classList.add("day");
        document.body.classList.remove("night");
    } else {
        document.body.classList.add("night");
        document.body.classList.remove("day");
    }
}

setInterval(updateTime, 1000);
updateTime();

document.getElementById("backBtn").addEventListener("click", () => {
    chrome.storage.local.get("lastBlockedUrl", (data) => {
        if (data.lastBlockedUrl) {
            window.location.href = "https://www.google.com";
        } else {
            history.back();
        }
    });
});