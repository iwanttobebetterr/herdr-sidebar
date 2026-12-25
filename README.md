# Herdr Sidebar

A redesigned sidebar for [Herdr](https://herdr.dev).

- Spaces are grouped in foldable folders, and subfolders and spaces can be mixed in any order.
- Each space shows its repo, its branch, ahead/behind counts, how many files it has changed, and what its agents are doing.
- The Agents list is restyled to match.
- The Files panel copies a path on right-click and shows Markdown files as a rendered preview.

![Herdr Sidebar](preview.png)

## Install

1. Copy `layouts/herdr-sidebar.json` into `~/.config/herdr-app/layouts/`.
2. Copy `mods/spaces-redesign/`, `mods/spaces-redesign-side/` and `mods/files-plus/` into `~/.config/herdr-app/mods/`.
3. Switch to the layout:

```sh
herdr-app do layout.switch '{"name":"herdr-sidebar"}'
```

Your own layout stays as it was. `ctrl-shift-l` switches back to it.

To build it from scratch, or to change it, see [RECIPE.md](RECIPE.md).

## Credits

`spaces-redesign` is based on `spaces-sidebar` from [Herdr Power Tools](https://github.com/stefanoginella/herdr-powertools) by Stefano Ginella. `spaces-redesign-side` is based on Herdr's `sheet-side`, and `files-plus` on Herdr's `files`. All are Apache-2.0. See [NOTICE](NOTICE) for what changed.
