/**
 * Bookmark Manager Class
 * Handles all operations related to Chrome Bookmarks API
 */
export class BookmarkManager {
  constructor() {
    this.changeListener = null;
  }

  initializeChangeListener() {
    const notify = () => this.changeListener?.();
    chrome.bookmarks.onCreated.addListener(notify);
    chrome.bookmarks.onMoved.addListener(notify);
    chrome.bookmarks.onChanged.addListener(notify);
    chrome.bookmarks.onRemoved.addListener(notify);
    chrome.bookmarks.onChildrenReordered.addListener(notify);
    chrome.bookmarks.onImportEnded.addListener(notify);
  }

  refreshBookmarkTree() {
    this.changeListener?.();
  }

  /**
   * Get complete bookmark tree
   * @returns {Promise<Array>} Bookmark tree data
   */
  getBookmarkTree() {
    return new Promise((resolve, reject) => {
      chrome.bookmarks.getTree((tree) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(tree);
        }
      });
    });
  }

  /**
   * Get bookmark bar contents
   * @returns {Promise<Array>} Bookmark bar contents
   */
  async getBookmarkBarContents() {
    try {
      const tree = await this.getBookmarkTree();
      // Bookmark bar ID is usually "1"
      const bookmarkBar = tree[0].children.find(child => child.id === '1');
      return bookmarkBar ? bookmarkBar.children : [];
    } catch (error) {
      console.error('Failed to get bookmark bar contents:', error);
      return [];
    }
  }

  /**
   * Move bookmark
   * @param {string} id Bookmark ID
   * @param {Object} destination Destination {parentId, index}
   * @returns {Promise<void>}
   */
  moveBookmark(id, destination) {
    return new Promise((resolve, reject) => {
      chrome.bookmarks.move(id, destination, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  }

  /**
   * Update bookmark
   * @param {string} id Bookmark ID
   * @param {Object} changes Content to update {title, url}
   * @returns {Promise<Object>} Updated bookmark object
   */
  updateBookmark(id, changes) {
    return new Promise((resolve, reject) => {
      chrome.bookmarks.update(id, changes, (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(result);
        }
      });
    });
  }

  /**
   * Delete bookmark
   * @param {string} id Bookmark ID
   * @returns {Promise<void>}
   */
  deleteBookmark(id) {
    return new Promise((resolve, reject) => {
      chrome.bookmarks.remove(id, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          // Only update internal cache, do not trigger full refresh
          this.updateBookmarkTreeCache();
          resolve();
        }
      });
    });
  }

  /**
   * Only update internal cache, do not trigger UI re-render
   */
  async updateBookmarkTreeCache() {
    try {
      const tree = await this.getBookmarkTree();
      this.bookmarkTree = tree;
      // Note: This does not trigger onBookmarksChanged
    } catch (error) {
      console.error('Failed to update bookmark tree cache:', error);
    }
  }

  /**
   * Create bookmark
   * @param {Object} bookmark Bookmark information {parentId, title, url}
   * @returns {Promise<Object>} Created bookmark object
   */
  createBookmark(bookmark) {
    return new Promise((resolve, reject) => {
      chrome.bookmarks.create(bookmark, (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(result);
        }
      });
    });
  }

  /**
   * Get bookmark folders
   * @returns {Promise<Array>} Folder list
   */
  async getFolders() {
    try {
      const tree = await this.getBookmarkTree();
      const folders = [];
      
      const extractFolders = (node) => {
        if (node.children) {
          folders.push({
            id: node.id,
            title: node.title,
            parentId: node.parentId
          });
          node.children.forEach(extractFolders);
        }
      };
      
      tree.forEach(extractFolders);
      return folders;
    } catch (error) {
      console.error('Failed to get folders:', error);
      return [];
    }
  }

  /**
   * Set bookmark change callback function
   * @param {Function} callback Callback function
   */
  setChangeListener(callback) {
    this.changeListener = callback;
  }

}
