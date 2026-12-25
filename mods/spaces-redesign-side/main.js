// Modified by iwanttobebetterr for herdr-sidebar (2026), from Herdr's sheet-side 0.1.21: see NOTICE.
// Sidebar text scale: every literal text size below is multiplied by it.
const TS = 1.15;
import { View, div, image, svg } from "gpui-kit";
import { h_flex, v_flex, ScrollHandle } from "gpui-base";
import { agents, checking, keys, layout, openOverlay, props, run, settings, spaces, theme, updates, window } from "herdr";
import { AgentList, groupedBySpace, DS, SANS } from "./agents.js";
import { SidebarMenu, formatShortcut, icon } from "./menus.js";
import { SpaceList } from "./spaces.js";
import { SIDEBAR, DEFAULT_SIDEBAR_WIDTH, expanded, findNode, sidebarMode, rememberWidth, toggleSidebar } from "./sidebar.js";

export default class SheetSide extends View {
  init(_props, cx) {
    const options = props();
    if (options?.menu) { this.menu = new SidebarMenu(options, cx); return; }
    this.part = options?.part ?? "spaces";
    const persist = !checking();
    if (this.part === "spaces") {
      this.spaces = new SpaceList(cx, persist);
      this.scroll = ScrollHandle.new();
    } else if (this.part === "agents") {
      this.agents = new AgentList(cx, persist);
    }
  }

  button(t, id, glyph, label, action) {
    return h_flex().id(id).size(26).flex_none().items_center().justify_center().rounded(7)
      .text_color(t.dim).hover(s => s.bg(t.hover).text_color(t.foreground)).cursor_pointer().tooltip(label)
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(action).child(icon(glyph, 15));
  }

  search(t, mac, width) {
    const hint = formatShortcut(keys().find(k => k.section === "global" && k.action === "app.palette")?.keys, mac);
    return h_flex().id("sheet-search").h(28).flex_1().min_w(0).items_center().px(9).gap(8).rounded(7)
      .bg(t.hover).text_color(t.dim).hover(s => s.bg(t.selected).text_color(t.foreground)).cursor_pointer()
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(() => run("app.palette"))
      .child(image("frame/welcome/herdr.png").size(16).rounded(4).flex_none())
      .child(div().flex_1().min_w(0).truncate().font_family(SANS).text_size(13).child("Search or run"))
      .when(Boolean(hint) && width >= 210, el => el.child(div().flex_none().text_size(11 * TS).child(hint)));
  }

  top(t, narrow, mac, width) {
    const label = narrow ? "Expand sidebar" : sidebarMode() === "hide" ? "Hide sidebar" : "Fold sidebar";
    const toggle = this.button(t, "sheet-sidebar-toggle", "sidebar", label,
      toggleSidebar);
    const hasLights = mac && !window()?.fullscreen;
    if (narrow) {
      // The bottom expand button stays clear of the native title bar at any zoom.
      const rail = h_flex().size_full().justify_center();
      return hasLights && window()?.titlebar === "none" ? rail : rail.pt(11).items_center().child(toggle);
    }

    // The window buttons take this row's left side, so the search field sits under them.
    // pt(11): the row's middle meets the tab labels' (46 - 35/2), one line across the top.
    if (hasLights) return h_flex().size_full().pt(11).pr(8).items_center().justify_end().child(toggle);
    return h_flex().size_full().pt(11).pl(10).pr(8).gap(3).items_center().child(this.search(t, mac, width)).child(toggle);
  }

  // "Agents 12": the window has no status row to count them. Grouped by space, no
  // "Needs you" group says how many need you, so the heading does.
  agentsTitle(t) {
    const list = agents();
    const needs = groupedBySpace() ? list.filter(a => a.status === "blocked").length : 0;
    return h_flex().gap(6).items_center().child("Agents")
      .when(list.length > 0, el => el.child(div().text_color(t.dim).opacity(0.8).child(String(list.length))))
      .when(needs > 0, el => el.child(div().text_color(t.blocked).child(`${needs} ${needs === 1 ? "needs" : "need"} you`)));
  }

  heading(t, title) {
    return h_flex().h(30).flex_none().px(8).items_center().justify_between()
      .text_size(11.5 * TS).font_medium().text_color(t.dim).child(title);
  }

  footer(t, narrow) {
    const machine = spaces().find(s => s.active)?.machine ?? null;
    const label = machine ?? "This computer";
    const openMachines = () => openOverlay({ mod: "spaces-redesign-side", kind: "popup", width: 220, height: 320,
      props: { menu: "machines" } });
    const { app, mode } = updates();
    const settings = this.button(t, "sheet-settings", "settings", "Settings", () => run("app.settings"))
      .relative().when(Boolean(app.ready || (app.available && !(mode === "auto" && app.downloading))), el => el.child(div().absolute().top(3).right(3).size(5).rounded_full().bg(t.accent)));
    if (narrow) return h_flex().size_full().items_center().justify_center()
      .child(this.button(t, "sheet-machines", machine ? "server" : "monitor", label, openMachines).w(22))
      .child(settings.w(22));

    // A hairline like the one over Agents: a long list ends here instead of running into the footer.
    return h_flex().size_full().px(8).items_center().justify_between().border_t(1).border_color(t.border)
      .child(h_flex().id("sheet-machines").h(28).min_w(0).px(8).gap(9).items_center().rounded(7)
        .font_family(SANS).text_size(13).text_color(t.muted).hover(s => s.bg(t.hover).text_color(t.foreground)).cursor_pointer().on_click(openMachines)
        .child(icon(machine ? "server" : "monitor", 15))
        .child(div().min_w(0).truncate().child(label)).child(icon("chevron-down", 13)))
      .child(settings);
  }

  revealSpace() {
    if (this.spaces.activeAt >= 0) this.scroll.scroll_to_item(this.spaces.activeAt);
  }

  cancelSpaceDrag(cx) {
    if (this.spaces.pressed === null) return;
    this.spaces.pressed = this.spaces.over = null;
    cx.notify();
  }

  spaceList(t, narrow, mac, width) {
    const searchRow = mac && !narrow && !window()?.fullscreen;
    const allSpaces = spaces();
    const spaceRows = this.spaces.rows(t, narrow, allSpaces);
    const active = allSpaces.find(s => s.active)?.id;
    if (active !== this.revealed || this.spaces.activeAt !== this.revealedAt || this.narrow !== narrow) {
      this.revealed = active;
      this.revealedAt = this.spaces.activeAt;
      this.narrow = narrow;
      this.revealSpace();
    }
    return v_flex().size_full().min_h(0).text_size(13 * TS)
      .on_window_mouse_move((e, cx) => {
        if (e.pressed_button !== "left") this.cancelSpaceDrag(cx);
      })
      .when(searchRow, el => el.child(h_flex().flex_none().px(8).child(this.search(t, mac, width))))
      .child(this.heading(t, narrow ? "" : "Spaces").mt(1).mx(narrow ? 0 : 8)
        .when(narrow, el => el.justify_center().px(0))
        .child(this.button(t, "sheet-new-space", "plus", "New space", () => run("space.new"))))
      .child(v_flex().id("sheet-spaces").flex_1().min_h(0).px(narrow ? 0 : 8)
        .overflow_y_scrollbar().mode("hover").track_scroll(this.scroll)
        .on_size_change((_size, cx) => {
          if (this.spaces.activeAt < 0) return;
          this.revealSpace();
          cx.notify();
        })
        .on_mouse_up("left", (_e, cx) => this.cancelSpaceDrag(cx))
        .children(spaceRows));
  }

  // The Agents block is as tall as its rows need, up to 40% of the two lists; Spaces has the rest.
  // Dragging the line between them sets it by hand, and the lists stay as left until the AGENTS
  // heading is right-clicked. Both blocks keep weights, so the share holds when the window resizes.
  fitHeight(rows, cx) {
    if (checking() || !this.size) return;
    const root = layout();
    const mine = findNode(root, "agents")?.size?.weight, other = findNode(root, "spaces")?.size?.weight;
    if (!(mine > 0) || !(other > 0)) return;
    const manual = localStorage.getItem("agents.fit") === "manual";
    // A share this didn't set: the line was dragged.
    if (!manual && this.fitted != null && (Math.abs(mine - this.fitted) > 0.004 || Math.abs(other - 1) > 0.004)) {
      localStorage.setItem("agents.fit", "manual");
      return;
    }
    if (manual || this.fitting) return;
    const own = this.size.height / (settings().zoom || 1);
    const total = own * (mine + other) / mine;
    // The heading (45) and the room under the last row (14), then the rows; an empty list has its note.
    const need = 59 + (rows > 0 ? rows : 44);
    const want = Math.max(90, Math.min(need, total * 0.4));
    if (want >= total - 90) return;
    const weight = want / (total - want);
    if (other === 1 && Math.abs(weight - mine) / mine < 0.02) { this.fitted = mine; return; }
    this.fitting = true;
    // Out of the draw (as spaces-redesign starts its tasks).
    cx.spawn(async cx => {
      await cx.sleep(0);
      await run("layout.resize", { id: "spaces", weight: 1 });
      await run("layout.resize", { id: "agents", weight });
      this.fitted = weight;
      this.fitting = false;
      cx.notify();
    });
  }

  agentList(t, narrow, cx) {
    const grouped = groupedBySpace();
    const list = agents();
    const running = list.filter(a => a.status === "working").length;
    const needs = list.filter(a => a.status === "blocked").length;
    const pill = (text, color, bg) => div().font_family(SANS).text_size(11).text_color(color).bg(bg).rounded(10).px(7).child(text);
    // The design's heading: AGENTS, how many run (or how many there are), who needs you; then the sort.
    const sort = h_flex().id("sheet-agent-sort").size(28).flex_none().items_center().justify_center().rounded(6)
      .text_color(DS.sub).hover(s => s.bg(DS.pill).text_color(DS.button)).cursor_pointer()
      .tooltip(`Sort agents: ${grouped ? "Grouped by space" : "Priority"}`)
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click(() => openOverlay({ mod: "agents", kind: "popup", width: 200, height: 140, props: { sortMenu: true } }))
      .child(svg("mods/spaces-redesign-side/ds-layers.svg").size(15).flex_none());
    const heading = h_flex().flex_none().pl(10).pr(4).pb(6).items_center().justify_between()
      .child(h_flex().gap(8).items_center()
        .child(div().font_family(SANS).text_size(11).font_weight(600).text_color(DS.sub).child("AGENTS"))
        .when(running > 0, el => el.child(pill(`${running} running`, DS.blue, DS.blue + "24")))
        .when(running === 0 && list.length > 0, el => el.child(pill(String(list.length), DS.sub, DS.pill)))
        .when(needs > 0, el => el.child(pill(`${needs} need${needs === 1 ? "s" : ""} you`, DS.amber, DS.amber + "24"))))
      .child(sort);
    const rows = this.agents.rows(t, narrow);
    if (!narrow) this.fitHeight(this.agents.height ?? 0, cx);
    // The rows noted who just finished: saved out of the draw.
    if (this.agents.freshNext && !checking()) cx.spawn(async cx => { await cx.sleep(0); this.agents.saveFresh(); });
    return v_flex().id("sheet-agents-root").size_full().min_h(0).text_size(13 * TS)
      .on_size_change((size, cx) => { this.size = size; cx.notify(); })
      .when(!narrow, el => el.border_t_1().border_color(DS.border).pt(10).px(6).child(heading
        .id("sheet-agents-head").tooltip(localStorage.getItem("agents.fit") === "manual" ? "Height set by hand. Right-click: fit to the agents again." : "Fits its agents. Drag the line above to set the height by hand.")
        .on_mouse_down("right", (_e, cx) => { localStorage.removeItem("agents.fit"); this.fitted = null; cx.notify(); })))
      .when(!narrow && list.length === 0, el => el.child(div().px(10).text_size(12).line_height("18px").text_color(DS.sub)
        .tooltip("Older versions and agents inside tmux may not report it.")
        .child("Agents show up here once they report their status.")))
      .child(v_flex().id("sheet-agents").flex_1().min_h(0).gap(2).pb(14)
        .overflow_y_scrollbar().mode("hover").children(rows))
      .when(narrow, el => el.child(h_flex().h(28).flex_none().items_center().justify_center()
        .child(div().id("sheet-agents-expand").text_color(t.dim).hover(s => s.text_color(t.foreground)).tooltip("Expand sidebar")
          .on_click(toggleSidebar).child("»"))));
  }

  render(cx) {
    const t = theme();
    if (this.menu) return this.menu.render(t);
    const root = layout();
    const node = findNode(root, SIDEBAR.id);
    const width = node?.size?.px ?? DEFAULT_SIDEBAR_WIDTH;
    const narrow = !expanded(width);
    if (this.part === "top") rememberWidth(root, node);
    switch (this.part) {
      case "top": return this.top(t, narrow, window()?.platform === "macos", width);
      case "foot": return this.footer(t, narrow);
      case "agents": return this.agents ? this.agentList(t, narrow, cx) : div().size_full();
      default: return this.spaces ? this.spaceList(t, narrow, window()?.platform === "macos", width) : div().size_full();
    }
  }
}
