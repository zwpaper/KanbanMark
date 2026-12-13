import { AppCoordinator } from './AppCoordinator.js';
import { themeManager } from './modules/themeManager.js';
import { displayManager } from './modules/displayManager.js';

document.addEventListener('DOMContentLoaded', async () => {
  const app = new AppCoordinator();
  await app.initialize();

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'sync') return;

    if (changes.showOnNewTab) {
      const wasVisible = changes.showOnNewTab.oldValue !== false;
      const isVisible = changes.showOnNewTab.newValue !== false;
      if (wasVisible !== isVisible) location.reload();
    }
    if (changes[themeManager.STORAGE_KEY]) {
      themeManager.refreshTheme();
    }
    if (changes[displayManager.STORAGE_KEY]) {
      displayManager.applyDisplayMode(changes[displayManager.STORAGE_KEY].newValue);
    }
    if (changes.openInNewTab) {
      app.setOpenInNewTab(changes.openInNewTab.newValue !== false);
    }
  });

  chrome.runtime.onMessage.addListener((message, sender) => {
    if (sender.url === chrome.runtime.getURL('popup.html') && message.type === 'REFRESH_BOARD') {
      location.reload();
    }
  });
});

function refreshCachedIcons({ permissions }) {
  if (permissions?.includes('favicon')) location.reload();
}

chrome.permissions.onAdded.addListener(refreshCachedIcons);
chrome.permissions.onRemoved.addListener(refreshCachedIcons);
