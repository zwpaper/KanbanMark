# KanbanMark

KanbanMark replaces Chrome’s new tab page with a board for your Chrome bookmarks. Open your everyday sites with a click, find links you saved earlier, and organize them as you go.

[Website](https://ikw.app/kanbanmark/) · [Privacy policy](https://ikw.app/kanbanmark/privacy.html) · [Report an issue](https://github.com/zwpaper/bookmark-kanban-extension/issues)

![KanbanMark in Chrome, showing bookmark columns for daily sites, developer resources, and other bookmarks](screenshots/screenshot-1.jpg)

## Use the board

- **Open your usual sites.** Put them in a Chrome bookmarks bar folder and click their cards from a new tab. In board settings, choose whether cards open in the current tab or a new one.
- **Find an old bookmark.** Click **Search bookmarks** or press `Ctrl` / `Cmd` + `Shift` + `P`. Search by title or URL. Use the arrow keys to pick a result, `Enter` to open it in a new tab, or `Tab` to locate its card when it appears on the board.
- **Organize as you go.** Drag a column by its header, reorder cards within a column, or move a card between columns to change its Chrome bookmark folder. Double-click a regular folder heading to rename the folder.
- **Edit a card.** Use the pencil to change its title or URL and optionally set an emoji icon. Add a hashtag such as `#docs` to the title to display it as a label. The trash button asks for confirmation before deleting the Chrome bookmark.

![Search open with matching bookmarks, URLs, and folder paths](screenshots/screenshot-2.jpg)

<details>
<summary>See bookmark editing, dark mode, and a fresh profile</summary>

![Bookmark editor with title, URL, and emoji fields](screenshots/screenshot-3.jpg)

![The same bookmark board in Dark mode](screenshots/screenshot-4.jpg)

![A fresh Chrome profile showing empty Bookmarks Bar and Other Bookmarks columns](screenshots/screenshot-5.jpg)

</details>

## Install from source

Requires **Chrome 104 or later**.

1. Clone or download this repository. If you downloaded a ZIP, extract it first.
2. In the Chrome profile you want to use, open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the directory containing `manifest.json`.
4. Open a new tab. KanbanMark uses the bookmarks in that Chrome profile. In a fresh profile, use Chrome’s Bookmark Manager to create folders or import bookmarks.

To update an unpacked installation, update the files in the same directory and click **Reload** on the KanbanMark extension card. To restore Chrome’s default new tab page, disable KanbanMark in `chrome://extensions`.

## Settings and privacy

Use the board’s **Settings** button or the extension’s toolbar menu to choose a theme and a **Single Line** or **Double Line** layout. **Reset Board Layout** clears the saved order of columns and cards. Edits and moves already applied to Chrome bookmarks remain in your Chrome profile.

KanbanMark reads and updates bookmarks through Chrome’s bookmarks API and saves layout and display preferences in Chrome extension storage. Chrome may sync those preferences if extension sync is enabled. To show website icons already cached by Chrome, turn on **Use cached site icons** in the toolbar menu and grant the optional permission. By default, cards use a bundled icon or the emoji you set. [Full privacy policy](https://ikw.app/kanbanmark/privacy.html)

## Package for the Chrome Web Store

From the repository root, create a ZIP with `manifest.json` at the archive root.

```sh
mkdir -p dist
version=$(node -p 'require("./manifest.json").version')
archive="dist/KanbanMark-$version.zip"
zip -X -FS -r "$archive" manifest.json newtab.html popup.html privacy-policy.html LICENSE css icons lib js -x '*/.DS_Store' '*/README.md'
unzip -t "$archive"
```

Use the [128×128 icon](icons/icon128.png) and the [1280×800 board screenshot](screenshots/screenshot-1.jpg) for the listing.

| Dashboard field | Value |
| --- | --- |
| Website | https://ikw.app/kanbanmark/ |
| Privacy policy | https://ikw.app/kanbanmark/privacy.html |
| Support | https://ikw.app/kanbanmark/#support |
| Single purpose | Replace Chrome’s new tab page with a board to open, search, organize, and edit Chrome bookmarks. |

**Suggested listing description**

KanbanMark turns Chrome’s new tab page into a board for your bookmarks. Click a card to open an everyday site, search by title or URL to find an older link, and drag cards between folders to organize them. You can edit bookmarks directly on the board and choose from multiple themes and two display layouts.

KanbanMark uses bookmark access to display your links and apply your changes. It saves your layout and preferences through Chrome storage. Reading cached website icons is optional and requires a separate permission.

| Permission | Reviewer justification |
| --- | --- |
| `bookmarks` | Read bookmark folders and links for the board and search. Apply requested bookmark edits, moves, and deletions. |
| `storage` | Save the board layout and display preferences. Chrome may sync these settings. |
| `favicon` (optional) | Read cached site icons for saved links when the user enables the option. |

Extension scripts, including the drag-and-drop library, are bundled in the ZIP.

## License and credits

KanbanMark is licensed under the [MIT License](LICENSE). It builds on [Chen Yifeng’s bookmark-kanban-extension](https://github.com/Mchan1970/bookmark-kanban-extension) and uses [SortableJS](https://github.com/SortableJS/Sortable) for drag and drop.
