// Background service worker
console.log('Andine background script loaded');
 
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