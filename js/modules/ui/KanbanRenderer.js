import { storageManager } from '../storageManager.js';

const legacyFolderTypes = {
  '1': 'bookmarks-bar',
  '2': 'other',
  '3': 'mobile'
};

export class KanbanRenderer {
  constructor(bookmarkManager, columnManager) {
    this.bookmarkManager = bookmarkManager;
    this.columnManager = columnManager;
  }

  async renderBoard(container) {
    const [[root], savedColumnOrder, savedBookmarkOrder] = await Promise.all([
      this.bookmarkManager.getBookmarkTree(),
      storageManager.getColumnOrder(),
      storageManager.getBookmarkOrder()
    ]);
    const columns = this.getColumns(root?.children ?? []);
    if (columns.length === 0) return false;

    const board = document.createElement('div');
    board.className = 'kanban-board';

    const remaining = new Map(columns.map(column => [column.orderId, column]));
    for (const orderId of savedColumnOrder ?? []) {
      const column = remaining.get(orderId);
      if (column) {
        this.renderColumn(column, board, savedBookmarkOrder);
        remaining.delete(orderId);
      }
    }
    for (const column of remaining.values()) {
      this.renderColumn(column, board, savedBookmarkOrder);
    }

    container.replaceChildren(board);
    return true;
  }

  getColumns(rootFolders) {
    const getType = folder => folder.folderType ?? legacyFolderTypes[folder.id];
    const bars = rootFolders.filter(folder => getType(folder) === 'bookmarks-bar');
    const primaryBar = bars.find(folder => folder.id === '1') ?? bars[0];
    const columns = [];

    for (const bar of bars) {
      const children = bar.children ?? [];
      const folders = children.filter(child => !child.url);
      const bookmarks = children.filter(child => child.url);

      for (const folder of folders) {
        columns.push({ type: 'folder', folder, orderId: folder.id });
      }

      if (bookmarks.length > 0 || folders.length === 0) {
        const title = bars.length > 1
          ? this.storageTitle(bar)
          : bookmarks.length > 0 ? 'Uncategorized' : bar.title;
        // Keep the existing saved order key for the primary bookmark bar.
        const orderId = bar === primaryBar ? 'uncategorized' : bar.id;
        columns.push({
          type: 'uncategorized',
          folder: { ...bar, title, children: bookmarks },
          orderId
        });
      }
    }

    for (const type of ['other', 'mobile']) {
      const folders = rootFolders.filter(folder => getType(folder) === type);
      for (const folder of folders) {
        const title = folders.length > 1 ? this.storageTitle(folder) : folder.title;
        columns.push({ type: 'special', folder: { ...folder, title }, orderId: folder.id });
      }
    }

    return columns;
  }

  storageTitle(folder) {
    return `${folder.title} (${folder.syncing ? 'Google Account' : 'On this device'})`;
  }

  renderColumn({ type, folder, orderId }, container, savedBookmarkOrder) {
    if (type === 'folder') {
      this.columnManager.renderFolderColumn(folder, container, savedBookmarkOrder);
    } else {
      this.columnManager.renderSpecialColumn(folder, type, orderId, container, savedBookmarkOrder);
    }
  }
}
