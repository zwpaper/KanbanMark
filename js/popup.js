import { storageManager } from './modules/storageManager.js';
import { themeManager } from './modules/themeManager.js';
import { displayManager } from './modules/displayManager.js';

const faviconPermission = { permissions: ['favicon'] };

async function refreshBoard() {
  // A board may not be open when settings are changed from the toolbar.
  await chrome.runtime.sendMessage({ type: 'REFRESH_BOARD' }).catch(() => {});
}

document.addEventListener('DOMContentLoaded', async () => {
  const form = document.querySelector('fieldset');
  const showBoard = document.getElementById('show-on-newtab');
  const cachedIcons = document.getElementById('cached-icons');
  const theme = document.getElementById('theme-selector');
  const displayMode = document.getElementById('display-mode-selector');
  const status = document.getElementById('status');

  document.getElementById('version').textContent = `v${chrome.runtime.getManifest().version}`;

  try {
    await Promise.all([themeManager.initializeTheme(), displayManager.initializeDisplayMode()]);
    const settings = await chrome.storage.sync.get('showOnNewTab');
    showBoard.checked = settings.showOnNewTab !== false;
    cachedIcons.checked = await chrome.permissions.contains(faviconPermission);
    theme.value = themeManager.getCurrentTheme();
    displayMode.value = displayManager.getCurrentDisplayMode();
  } catch (error) {
    console.error('Failed to load settings:', error);
    status.textContent = 'Failed to load settings.';
    return;
  }

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'sync' && changes.showOnNewTab) {
      showBoard.checked = changes.showOnNewTab.newValue !== false;
    }
  });

  showBoard.addEventListener('change', async () => {
    showBoard.disabled = true;
    try {
      await chrome.storage.sync.set({ showOnNewTab: showBoard.checked });
      status.textContent = 'Settings saved.';
    } catch (error) {
      showBoard.checked = !showBoard.checked;
      status.textContent = 'Failed to save settings.';
    } finally {
      showBoard.disabled = false;
    }
  });

  theme.addEventListener('change', async () => {
    try {
      await themeManager.saveTheme(theme.value);
      themeManager.applyTheme(theme.value);
      status.textContent = 'Theme updated.';
    } catch (error) {
      theme.value = themeManager.getCurrentTheme();
      status.textContent = 'Failed to update theme.';
    }
  });

  displayMode.addEventListener('change', async () => {
    try {
      await displayManager.saveDisplayMode(displayMode.value);
      displayManager.applyDisplayMode(displayMode.value);
      status.textContent = 'Display mode updated.';
    } catch (error) {
      displayMode.value = displayManager.getCurrentDisplayMode();
      status.textContent = 'Failed to update display mode.';
    }
  });

  cachedIcons.addEventListener('change', async () => {
    cachedIcons.disabled = true;
    try {
      if (cachedIcons.checked) {
        await chrome.permissions.request(faviconPermission);
      } else {
        await chrome.permissions.remove(faviconPermission);
      }
      cachedIcons.checked = await chrome.permissions.contains(faviconPermission);
      status.textContent = cachedIcons.checked ? 'Cached site icons enabled.' : 'Using default icons.';
    } catch (error) {
      cachedIcons.checked = !cachedIcons.checked;
      status.textContent = 'Failed to update site icons.';
    } finally {
      cachedIcons.disabled = false;
    }
  });

  document.getElementById('refresh-bookmarks').addEventListener('click', async () => {
    await refreshBoard();
    status.textContent = 'Bookmark board refreshed.';
  });

  document.getElementById('reset-layout').addEventListener('click', async () => {
    if (!confirm('Reset the saved board layout? Your Chrome bookmarks will be kept.')) return;
    try {
      await storageManager.clearAllOrderData();
      await refreshBoard();
      status.textContent = 'Board layout reset.';
    } catch (error) {
      status.textContent = 'Failed to reset layout.';
    }
  });

  form.disabled = false;
});
