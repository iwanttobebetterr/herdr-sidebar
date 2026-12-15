// A folder's own order (shared `space.folders.order`): subfolders and spaces mixed (model.js
// children, placeIn), kept in step by moveSpace and cleaned by save.
import test from "node:test";
import assert from "node:assert/strict";
import { functionsFrom } from "../../tests/mod-view.mjs";

const NAMES = ["load", "save", "children", "placeIn", "moveSpace", "moveFolder", "file", "prune", "ORDER"];
const modelWith = (state) => functionsFrom(new URL("./model.js", import.meta.url), {
  Date, Math,
  shared: (k) => state[k],
  setShared: (k, v) => { state[k] = JSON.parse(JSON.stringify(v)); },
}, NAMES);
const folderOf = (id, spaces = []) => ({ id, name: id, folded: false, on: null, spaces });
// Values made inside the vm context have its prototypes: compare them as plain data.
const same = (actual, expected, message) => assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected, message);
// "work" holds the subfolder "sub" and the spaces s1, s2; "other" holds s3.
const start = (order) => ({
  "space.folders": { root: [folderOf("work", ["s1", "s2"]), folderOf("sub"), folderOf("other", ["s3"])], projects: {} },
  "space.folders.parents": { sub: "work" },
  ...(order ? { "space.folders.order": order } : {}),
});

test("without an order, a folder's subfolders come before its spaces", () => {
  const model = modelWith(start());
  same(model.children(model.load(), "work"), ["f:sub", "s1", "s2"]);
});

test("a space placed before a subfolder stays there after a save", () => {
  const state = start();
  const model = modelWith(state);
  const m = model.load();
  assert.equal(model.placeIn(m, "work", "s2", { before: "f:sub" }), true);
  assert.equal(model.save(m), true);
  same(state[model.ORDER], { work: ["s2", "f:sub", "s1"] });
  same(model.children(model.load(), "work"), ["s2", "f:sub", "s1"]);
  assert.equal(model.save(model.load()), false, "nothing changed, nothing written");
});

test("placing what the folder doesn't hold is refused", () => {
  const model = modelWith(start());
  const m = model.load();
  assert.equal(model.placeIn(m, "work", "s3", { before: "s1" }), false);
  same(m.order, {});
});

test("a space filed into an ordered folder lands where it was put, not after everything listed", () => {
  const model = modelWith(start({ work: ["s1", "f:sub", "s2"] }));
  const top = model.load();
  model.moveSpace(top, "s3", { folder: "work", start: true });
  same(model.children(top, "work"), ["s3", "s1", "f:sub", "s2"], "at the start: before the first space");
  const beside = model.load();
  model.moveSpace(beside, "s3", { folder: "work", after: "s1" });
  same(model.children(beside, "work"), ["s1", "s3", "f:sub", "s2"]);
  const end = model.load();
  model.moveSpace(end, "s3", { folder: "work" });
  same(model.children(end, "work"), ["s1", "f:sub", "s2", "s3"]);
});

test("a space that left a folder isn't remembered in its order", () => {
  const state = start({ work: ["s2", "f:sub", "s1"] });
  const model = modelWith(state);
  const out = model.load();
  model.moveSpace(out, "s2", { folder: "other" });
  model.save(out);
  same(state[model.ORDER], { work: ["f:sub", "s1"] });
  // Back again, at the end: not where it once was.
  const back = model.load();
  model.moveSpace(back, "s2", { folder: "work" });
  model.save(back);
  same(model.children(model.load(), "work"), ["f:sub", "s1", "s2"]);
});

test("closed spaces and moved-out subfolders leave the order, and an emptied list goes", () => {
  const state = start({ work: ["s2", "f:sub", "s1"] });
  const model = modelWith(state);
  const m = model.load();
  model.prune(m, (id) => id === "s1" || id === "s2");
  model.moveFolder(m, "sub", {});
  model.save(m);
  same(state[model.ORDER], {});
});
