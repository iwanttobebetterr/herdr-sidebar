# Herdr Sidebar

A redesigned Herdr sidebar. Spaces are shown as a tree of foldable folders, and each space shows its name, its repo, its branch, how many files it has changed, and what its agents are doing. Inside a folder, subfolders and spaces can be mixed in any order. Below the tree, the Agents list shows each agent's state, title and space.

![Herdr Sidebar](preview.png)

## What you see

- **Spaces heading:** "SPACES" in Geist 11px weight 600, `#8b919c`, then a count pill (11px, on `#1d2027`, radius 10, 7px side padding). On the right are three 28px icon buttons (radius 6, `#8b919c`, hover `#1d2027` / `#e6e8ec`): Collapse all (Expand all when every folder is folded), New folder and New space. Padding is 14 top, 6 bottom, 16 left and 10 right.
- **The tree:** list padding is 2 top, 6 sides and 12 bottom, with rows 1px apart. A row at depth `d` is padded `14 + 16·d` on the left. Each ancestor depth gets a 1px guide line in `#262a32`, running at `22 + 16·a`.
- **Folder row:** at least 30px tall, radius 6. A top-level folder has 6px above it.
  - A 16×18 slot holds a 12px chevron in `#8b919c`: down when open, right when folded.
  - The name is Geist weight 600, 13px at the top level and 12.5px nested, in `#c9cdd4`.
  - Then a "+" on hover (a new space in that folder), a 12px state icon when the folder is folded and an agent inside is waiting, working or done (the loudest one's; its tooltip counts them by state), and the number of spaces it holds (11px, `#8b919c`).
- **Space row:** at least 32px tall, with 6px vertical padding, radius 6, and items aligned to the top. Hover is `#1a1d23`. The space in front gets `#232733` and a white name.
  - **Mark:** a 9px square with radius 3 in the space's color (Herdr's palette, kept in shared `space.colors`), or its leading emoji, inside a 16×18 slot.
  - **Line 1:** the name in Geist 13px weight 500, `#dfe2e7`. Then, 8px after it, the repo in JetBrains Mono 11px, `#7d8390`. The repo is cut with "…" before the name is.
  - **Line 2 (git repos only):** a 12px branch icon, then the branch in JetBrains Mono 11px, `#8b919c`. After the branch come "↑n" (`#9ece6a` on 12% of it) and "↓n" (`#f7768e` likewise), as 5px-padded pills with radius 4, and a 6px `#e0af68` dot with the number of changed tracked files ("● 3"). The tooltip says the repo, the branch and "3 modified files".
  - **Line 2 (no repo there):** a 12px folder icon and the folder in JetBrains Mono 11px, `#8b919c`, with the home folder written "~". Left out when it would repeat the name.
  - **Agents, at the end of line 1:** one 12px state icon for the loudest agent in the space (waiting for you, else working, else done), then how long it has been so in mono 11px `#7d8390`, and "×n" when more than one agent is not idle. Idle agents show nothing here. The tooltip lists each agent's state, title and time.
  - **State icons, in both lists:** a dot (7px in Spaces, 8px in Agents), `#7aa2f7` while working, `#e0af68` when it waits for you, `#4ade80` when it has finished and `#8b919c` once the person has gone to look (idle). Nothing moves.
- **Agents heading:** a 1px `#1f2229` line above it. "AGENTS" in the same small capitals, then a "N running" pill (`#7aa2f7` on 14% of it) or the agent count, and "N need(s) you" in `#e0af68` on 14% of it. A layers button on the right opens the sort menu.
- **Agent row:** at least 32px tall, with 6/10px padding and radius 6. It holds a 14px state icon, then two lines: the title (Geist 13px `#dfe2e7`, or `#8b919c` when idle) and, below it, a 7px square in the space's color with the space's name (11px `#8b919c`). The time sits on the right in mono 11px. The shown agent's row gets `#232733` at 55%, lighter than the row of the space in front.
- The sidebar's search field, the "This computer" footer and the narrow rail are Herdr's own, with text scaled ×1.15. "Search or run" and the machine's name are Geist 13px; the shortcut stays mono.

## How it behaves

- Click a folder to fold or unfold it. Click a space to bring it in front. Right-click opens the folder or space menu (rename, color, file into a folder, open in an external app, and so on).
- **Drag (press, move, release):**
  - Releasing on the top third of a folder row places the dragged space or folder before it, even inside another folder.
  - Releasing on the bottom third of a folded folder places it after.
  - Releasing in the middle puts it into the folder.
  - Releasing on a space places it before or after that space, in that space's folder.
  - A 2px accent line shows where the item will land.
- Next and previous space follow the order the list shows.
- Agents: a blue dot while working, an amber dot when one waits for you, a bright green dot when it has finished, a grey dot once the person has gone to look. An agent turns green when it stops working and stays green until its row is clicked, its pane takes the focus, or it works again. That holds for the agent whose pane is already shown, which Herdr itself calls idle at once. Times count from when the agent last changed state. Sorted by space, the agents waiting for you still come first.
- The Agents block is as tall as its rows need, up to 40% of the two lists, and Spaces has the rest. Dragging the line between the lists sets the height by hand; it stays so until the AGENTS heading is right-clicked.
- Click an agent row to focus its pane. Hover shows a pin button in place of the time. The chevron next to an agent folds its helpers.
- The palette command **Hide Names** (`spaces-redesign.hide-names`) shows made-up names for spaces, folders, repos and branches, and shows only the program's name for agents. Use it for screenshots.
- Git info refreshes when a repo's `.git` changes, and at least every 60s while the window is in front.

## Built from

- **Layout** `layouts/herdr-sidebar.json`: Herdr's `main` (0.1.20). Its `spaces` block's `content.mod` is `spaces-redesign`, and its `sidebar-top`, `agents` and `sidebar-footer` blocks use `spaces-redesign-side` (props `part`: `top`, `agents`, `foot`).
- **Mod** `mods/spaces-redesign/`: Herdr Power Tools' `spaces-sidebar` with these changes.
  - The design tokens are `DS`, `SANS` (Geist) and `MONO` (JetBrains Mono) in `main.js`. Rows are built by `row()`, `folderRow()` and `gitInfo()`, plus the heading in `render()`.
  - Folders are kept in shared `space.folders` (`root`, `projects`), with nesting in `space.folders.parents`.
  - The mixed order inside a folder is kept in `space.folders.order` (`{ folderId: [spaceId | "f:" + folderId] }`). `model.children()` reads it and `model.placeIn()` writes it.
  - Git info comes from `git rev-parse`, `symbolic-ref`, `rev-list --left-right --count HEAD...@{upstream}` and `git --no-optional-locks -c core.fsmonitor=false status --porcelain --untracked-files=no` (10s at most).
  - It uses `spaces()`, `agents()`, `panes()`, `machines()`, `run("space.select" | "space.new" | "space.move")`, `exec` and `hc`.
- **Mod** `mods/spaces-redesign-side/`: a `mod.clone` of Herdr's `sheet-side` (0.1.21). `agents.js` `row()` and `rows()` and `main.js` `agentList()` are restyled. Agent ages are kept in its localStorage (`agents.changed`). Which agents have finished and not been gone to is kept in shared `agents.fresh` (`{ address: true }`): `agents.js` `trackFresh()` notes it during a draw and `main.js` saves it in a task afterwards, and `spaces-redesign` reads it (`shownAgents()`). `main.js` `fitHeight()` sizes the block: `rows()` adds up its rows' heights (52px a row, 28px a helper, 30px a section heading), and `run("layout.resize", { id, weight })` sets `spaces` to 1 and `agents` to the share that gives that height. A share it didn't set means the line was dragged, kept as `agents.fit` = `manual` in localStorage.
- **Mod** `mods/files-plus/`: a `mod.clone` of Herdr's `files` (0.1.21), used by the layout's `files` block. Right-clicking a row, or the path in the header of an open file, opens the mod itself as a popup with props `{ menu: { path, rel } }`, which offers "Copy path" and "Copy relative path". A `.md`, `.markdown` or `.mdx` file opens as `TextView.markdown` (YAML front matter becomes a code block) with a Preview / Source switch in the header, kept in localStorage `markdown`.
- **Icons:** `ds-*.svg` in both mods, drawn after the mockup. Herdr's own `mods/workspace-chrome/*.svg` are used for pins and chevrons in the Agents list.

## Watch out

- The colors are fixed hex values for a dark sidebar. A light theme won't recolor them.
- Inter, the mockup's sans, isn't bundled with Herdr. Geist is, and stands in for it.
- `line_height(n)` with a bare number is a multiplier, not pixels: write `line_height("18px")`.
- Container discovery (DDEV/Docker buttons and menu items) is switched off in `stacks.js` `enabled()`. Delete the `return false;` there to bring it back.
- An item dropped "after" an open folder isn't possible. Drop it onto the space below instead.
- Both mods read the same shared keys as Herdr Power Tools' `spaces-sidebar` (`space.folders`, `space.colors`, `names.hidden`), so the two share folders if both are installed.
- The changed-files count is tracked files only, and between `.git` changes it updates on the 60s check.
- A draw can't write shared state: `trackFresh()` only prepares the change (`freshNext`), and a `cx.spawn` task or a click saves it.
- The states are told by color alone, with no animation: the window draws animation at about 10 frames a second, and `.spin()` shows every step at that rate.
- Herdr reports four agent states (working, blocked, done, idle) and no error state, so no icon is red.
- The fit needs the layout's `spaces` and `agents` blocks to be sized by weight and named so. With either sized in px it does nothing.
- The row heights the fit adds up are fixed numbers: change a row's padding or text size and change `ROW_H`, `SUB_H` and `SECTION_H` in `agents.js` with it.

## Done when

- `herdr-app check` passes for `mods/spaces-redesign`, `mods/spaces-redesign-side` and `mods/files-plus`.
- `node --test mods/spaces-redesign/*.test.mjs` passes.
- In a folder holding a subfolder, dragging a space onto the top third of the subfolder's row puts the space above the subfolder, and it stays there after a restart.
- A repo with one edited tracked file shows "● 1". A branch ahead of its upstream shows "↑n".
- An agent that finishes while its pane is shown turns bright green, in its row and at the end of its space's name line, and turns grey when its row is clicked.
- A space with a working agent shows a blue dot and a time at the end of its name line, and the Agents heading says "1 running". Folding its folder shows the dot beside the folder's count.
- A space in a folder that is no git repo shows that folder under its name.
- With three agents the Agents block ends right under the third row. After the line above it is dragged it keeps that height, and a right-click on AGENTS fits it again.
- **Hide Names** replaces every real space, folder, repo and branch name. Running it again brings them back.
- Collapse all folds every folder, and pressing it again expands them.
