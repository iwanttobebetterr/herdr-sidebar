# Herdr Sidebar

A redesigned Herdr sidebar. Spaces are shown as a tree of foldable folders, and each space shows its name, its repo, its branch and whether it has changes, and the agents working in it. Inside a folder, subfolders and spaces can be mixed in any order. Below the tree, the Agents list shows each agent's state, title and space.

![Herdr Sidebar](preview.png)

## What you see

- **Spaces heading:** "SPACES" in Geist 11px weight 600, `#8b919c`, then a count pill (11px, on `#1d2027`, radius 10, 7px side padding). On the right are three 28px icon buttons (radius 6, `#8b919c`, hover `#1d2027` / `#e6e8ec`): Collapse all (Expand all when every folder is folded), New folder and New space. Padding is 14 top, 6 bottom, 16 left and 10 right.
- **The tree:** list padding is 2 top, 6 sides and 12 bottom, with rows 1px apart. A row at depth `d` is padded `14 + 16·d` on the left. Each ancestor depth gets a 1px guide line in `#262a32`, running at `22 + 16·a`.
- **Folder row:** at least 30px tall, radius 6. A top-level folder has 6px above it.
  - A 16×18 slot holds a 12px chevron in `#8b919c`: down when open, right when folded.
  - The name is Geist weight 600, 13px at the top level and 12.5px nested, in `#c9cdd4`.
  - Then a "●" when something folded away needs you, a "+" on hover (a new space in that folder), and the number of spaces it holds (11px, `#8b919c`).
- **Space row:** at least 32px tall, with 6px vertical padding, radius 6, and items aligned to the top. Hover is `#1a1d23`. The space in front gets `#232733` and a white name.
  - **Mark:** a 9px square with radius 3 in the space's color (Herdr's palette, kept in shared `space.colors`), or its leading emoji, inside a 16×18 slot.
  - **Line 1:** the name in Geist 13px weight 500, `#dfe2e7`. Then, 8px after it, the repo in JetBrains Mono 11px, `#7d8390`. The repo is cut with "…" before the name is.
  - **Line 2 (git repos only):** a 12px branch icon, then the branch in JetBrains Mono 11px, `#8b919c`. After the branch come "↑n" (`#9ece6a` on 12% of it) and "↓n" (`#f7768e` likewise), as 5px-padded pills with radius 4, and "● modified" in `#e0af68` when tracked files have changes.
  - **One line per agent in the space:** a 12px state icon, then its title in Geist 11.5px `#a9b1d6`, then how long ago it changed in mono 11px `#7d8390`. The state icon is a `#7aa2f7` spinner while working, "!" when it needs you, a dot when done and a ring when idle.
- **Agents heading:** a 1px `#1f2229` line above it. "AGENTS" in the same small capitals, then a "N running" pill (`#7aa2f7` on 14% of it) or the agent count, and "N need(s) you" in the theme's blocked color. A layers button on the right opens the sort menu.
- **Agent row:** at least 32px tall, with 6/10px padding and radius 6. It holds a 14px state icon, then two lines: the title (Geist 13px `#dfe2e7`, or `#8b919c` when idle) and, below it, a 7px square in the space's color with the space's name (11px `#8b919c`). The time sits on the right in mono 11px.
- The sidebar's search field, the "This computer" footer and the narrow rail are Herdr's own, with text scaled ×1.15.

## How it behaves

- Click a folder to fold or unfold it. Click a space to bring it in front. Right-click opens the folder or space menu (rename, color, file into a folder, open in an external app, and so on).
- **Drag (press, move, release):**
  - Releasing on the top third of a folder row places the dragged space or folder before it, even inside another folder.
  - Releasing on the bottom third of a folded folder places it after.
  - Releasing in the middle puts it into the folder.
  - Releasing on a space places it before or after that space, in that space's folder.
  - A 2px accent line shows where the item will land.
- Next and previous space follow the order the list shows.
- Agents: a spinner while working, "!" when one needs you, a dot when done, a ring when idle. Times count from when the agent last changed state.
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
- **Mod** `mods/spaces-redesign-side/`: a `mod.clone` of Herdr's `sheet-side` (0.1.21). `agents.js` `row()` and `rows()` and `main.js` `agentList()` are restyled. Agent ages are kept in its localStorage (`agents.changed`).
- **Icons:** `ds-*.svg` in both mods, drawn after the mockup. Herdr's own `mods/workspace-chrome/*.svg` are used for pins and chevrons in the Agents list.

## Watch out

- The colors are fixed hex values for a dark sidebar. A light theme won't recolor them.
- Inter, the mockup's sans, isn't bundled with Herdr. Geist is, and stands in for it.
- `line_height(n)` with a bare number is a multiplier, not pixels: write `line_height("18px")`.
- Container discovery (DDEV/Docker buttons and menu items) is switched off in `stacks.js` `enabled()`. Delete the `return false;` there to bring it back.
- An item dropped "after" an open folder isn't possible. Drop it onto the space below instead.
- Both mods read the same shared keys as Herdr Power Tools' `spaces-sidebar` (`space.folders`, `space.colors`, `names.hidden`), so the two share folders if both are installed.
- "modified" counts tracked files only, and between `.git` changes it updates on the 60s check.

## Done when

- `herdr-app check` passes for `mods/spaces-redesign` and `mods/spaces-redesign-side`.
- `node --test mods/spaces-redesign/*.test.mjs` passes.
- In a folder holding a subfolder, dragging a space onto the top third of the subfolder's row puts the space above the subfolder, and it stays there after a restart.
- A repo with an edited tracked file shows "● modified". A branch ahead of its upstream shows "↑n".
- A space with a working agent shows a spinner line under it, and the Agents heading says "1 running".
- **Hide Names** replaces every real space, folder, repo and branch name. Running it again brings them back.
- Collapse all folds every folder, and pressing it again expands them.
