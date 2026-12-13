export class UIStateManager {
  /**
   * @param {HTMLElement} container Main container element
   */
  constructor(container) {
    this.container = container;
  }

  /**
   * Show loading state
   */
  showLoading() {
    this.container.innerHTML = `
      <div class="loading">
        <div class="spinner"></div>
        <p>Loading your bookmarks...</p>
      </div>
    `;
  }

  /**
   * Show error message
   * @param {string} message Error message
   */
  showError(message) {
    this.container.innerHTML = `
      <div class="error-message">
        <p>${message}</p>
      </div>
    `;
  }

  /**
   * Show disabled message when new tab is not enabled
   */
  showDisabledMessage() {
    this.container.innerHTML = `
      <div class="disabled-message">
        <h2>Bookmark board is hidden</h2>
        <p>To restore Chrome’s default new tab page, disable KanbanMark in Chrome’s extension settings.</p>
        <button id="enable-newtab" class="btn-primary">Show bookmark board</button>
      </div>
    `;

    // Add event listener to the enable button
    const enableButton = document.getElementById('enable-newtab');
    if (enableButton) {
      enableButton.addEventListener('click', async () => {
        try {
          await chrome.storage.sync.set({ showOnNewTab: true });
          location.reload();
        } catch (error) {
          this.showError('Failed to show the bookmark board.');
        }
      });
    }
  }

  /**
   * Show empty state when no bookmarks are found
   */
  showEmptyState() {
    this.container.innerHTML = `
      <div class="empty-state">
        <h2>No bookmark folders to show</h2>
        <p>Create a folder in Chrome to start organizing your bookmarks.</p>
        <button type="button" class="btn-primary">Open Chrome Bookmark Manager</button>
      </div>
    `;
    this.container.querySelector('button').addEventListener('click', () => {
      chrome.tabs.create({ url: 'chrome://bookmarks/' });
    });
  }

  /**
   * Show drag guide for new users
   */
  showDragGuide() {
    const guide = document.createElement('div');
    guide.className = 'drag-guide';
    guide.innerHTML = `
      <div class="guide-content">
        <h3>Tip: You can drag to organize</h3>
        <p>Drag columns to reorder them, or drag bookmarks between columns.</p>
        <button class="guide-close">Got it</button>
      </div>
    `;

    document.body.appendChild(guide);

    // Close button handler
    const closeButton = guide.querySelector('.guide-close');
    closeButton.addEventListener('click', () => {
      guide.classList.add('fade-out');
      setTimeout(() => {
        guide.remove();

        // Remember that the user has seen the guide
        chrome.storage.sync.set({ dragGuideShown: true });
      }, 300);
    });

    // Auto-hide after some time
    setTimeout(() => {
      guide.classList.add('fade-out');
      setTimeout(() => {
        if (document.body.contains(guide)) {
          guide.remove();
        }
      }, 300);
    }, 10000);
  }
}
