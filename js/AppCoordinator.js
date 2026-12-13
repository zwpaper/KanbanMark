import { BookmarkManager } from './modules/bookmarkManager.js';
import { UIManager } from './modules/ui/UIManager.js';
import { ModalManager } from './modules/modalManager.js';
import { DragManager } from './modules/dragManager.js';
import { storageManager } from './modules/storageManager.js';
import { themeManager } from './modules/themeManager.js';
import { displayManager } from './modules/displayManager.js';
import { CommandPalette } from './modules/commandPalette.js';
import { EventManager } from './modules/eventManager.js';
import { NotificationManager } from './modules/notificationManager.js';

export class AppCoordinator {
  constructor() {
    this._isDeleteOperation = false;

    // 使 app 实例全局可访问
    window.app = this;
  }

  async initialize() {
    try {
      // 初始化主题管理器
      this.themeManager = themeManager;
      await this.themeManager.initializeTheme();

      // 初始化显示模式管理器
      this.displayManager = displayManager;
      await this.displayManager.initializeDisplayMode();

      // 初始化书签管理器
      this.bookmarkManager = new BookmarkManager();

      // 初始化 UI 管理器
      this.uiManager = new UIManager(this.bookmarkManager);

      // 初始化模态框管理器
      this.modalManager = new ModalManager(this.bookmarkManager, this.uiManager);

      // 初始化拖拽管理器
      this.dragManager = new DragManager(this.bookmarkManager, this.uiManager);

      // 初始化通知管理器
      this.notificationManager = new NotificationManager();

      // 检查是否启用新标签页
      const enabled = await this.checkNewTabEnabled();
      if (!enabled) {
        this.uiManager.showDisabledMessage();
        return;
      }

      // 初始化命令面板
      this.commandPalette = new CommandPalette(this.bookmarkManager);
      await this.commandPalette.initialize();

      // 初始化事件管理器
      this.eventManager = new EventManager(this);

      const settings = await chrome.storage.sync.get('openInNewTab');
      this.setOpenInNewTab(settings.openInNewTab !== false);

      // 显示加载状态
      this.uiManager.showLoading();

      // 设置书签变更监听器
      this.bookmarkManager.setChangeListener(() => this.handleBookmarksChange());
      this.bookmarkManager.initializeChangeListener();

      this.uiManager.bookmarkRenderer.useCachedFavicons = await chrome.permissions.contains({
        permissions: ['favicon']
      });

      // 渲染看板
      await this.uiManager.renderKanban();

      // 初始化拖拽功能
      this.dragManager.initialize();

      // 添加全局事件监听器
      this.eventManager.setupEventListeners();
    } catch (error) {
      console.error('Failed to initialize app:', error);
      this.uiManager?.showErrorMessage();
    }
  }

  async checkNewTabEnabled() {
    const { showOnNewTab } = await chrome.storage.sync.get('showOnNewTab');
    return showOnNewTab !== false;
  }

  handleBookmarksChange() {
    if (this._bookmarkChangeTimer) {
      clearTimeout(this._bookmarkChangeTimer);
    }

    this._bookmarkChangeTimer = setTimeout(async () => {
      try {
        // 如果正在拖拽，不更新
        if (this.dragManager.isDragging) {
          this.handleBookmarksChange();
          return;
        }

        console.log('Processing bookmark changes, re-rendering board');

        // 保存当前滚动位置
        const scrollPosition = window.scrollY;

        // 在重新渲染前销毁拖拽实例
        if (this.dragManager) {
          this.dragManager.destroy();
        }

        // 重新渲染
        await this.uiManager.renderKanban();

        // 重新初始化拖拽
        if (this.dragManager) {
          this.dragManager.initialize();
        }

        // 使用 setTimeout 和 requestAnimationFrame 确保 DOM 已更新
        setTimeout(() => {
          requestAnimationFrame(() => {
            // 恢复滚动位置
            window.scrollTo(0, scrollPosition);
          });
        }, 100);

      } catch (error) {
        console.error('Error processing bookmark changes:', error);
      }
    }, 300);
  }

  async resetLayout() {
    try {
      await storageManager.clearAllOrderData();
      location.reload();
    } catch (error) {
      console.error('Failed to reset layout:', error);
      this.notificationManager.showErrorToast('Failed to reset layout');
    }
  }

  async switchTheme(theme) {
    try {
      await this.themeManager.switchTheme(theme);
      this.notificationManager.showToast(`Theme switched to ${theme}`);
      return true;
    } catch (error) {
      console.error('Failed to switch theme:', error);
      this.notificationManager.showErrorToast('Failed to switch theme');
      return false;
    }
  }

  async switchDisplayMode(mode) {
    try {
      await this.displayManager.switchDisplayMode(mode);
      this.notificationManager.showToast(`Display mode switched to ${mode} line`);
      return true;
    } catch (error) {
      console.error('Failed to switch display mode:', error);
      this.notificationManager.showErrorToast('Failed to switch display mode');
      return false;
    }
  }

  setOpenInNewTab(openInNewTab) {
    this.uiManager.setOpenInNewTab(openInNewTab);
  }
}
