const blockedDomains = [
    "pornhub.com",
    "xvideos.com",
    "redtube.com"
];

chrome.tabs.onUpdated.addListener((tabId,
    changeInfo, tab) => {
    if (!tab.url) return;

    const shouldBlock =
        blockedDomains.some(domain => tab.url.includes(domain));

    if (shouldBlock && changeInfo.status === "loading") {
        chrome.tabs.update(tabId, {
            url:
                chrome.runtime.getURL("blocked.html")
        });
    }
});