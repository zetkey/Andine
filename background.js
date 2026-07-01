// Background service worker
console.log('Andine background script loaded');

const CAPTURED_TOKEN_KEY = 'capturedToken';
const API_HOST = 'service.kemenkeu.go.id';

// Extension installation
chrome.runtime.onInstalled.addListener(function(details) {
    console.log('Extension installed:', details);

    if (details.reason === 'install') {
        // Set default settings
        chrome.storage.sync.set({
            bulkArchive: false,
            bulkRead: false
        });

        console.log('Default settings initialized');
    }
});

// Intercept outgoing requests to capture Authorization header
chrome.webRequest.onBeforeSendHeaders.addListener(
    function(details) {
        if (!details.requestHeaders) return;

        const authHeader = details.requestHeaders.find(
            h => h.name.toLowerCase() === 'authorization'
        );

        if (authHeader && authHeader.value) {
            const token = authHeader.value.replace(/^Bearer\s+/i, '').trim();
            if (token) {
                chrome.storage.local.set({ [CAPTURED_TOKEN_KEY]: token })
                    .then(() => {
                        console.log('Andine: token captured from webRequest');
                    })
                    .catch(err => {
                        console.error('Andine: failed to store captured token:', err);
                    });
            }
        }
    },
    { urls: [`https://${API_HOST}/*`] },
    ['requestHeaders']
);

// Handle token requests from popup
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.type === 'getCapturedToken') {
        chrome.storage.local.get([CAPTURED_TOKEN_KEY])
            .then(result => {
                sendResponse({ token: result[CAPTURED_TOKEN_KEY] || null });
            })
            .catch(() => {
                sendResponse({ token: null });
            });
        return true; // keep channel open for async response
    }
});
