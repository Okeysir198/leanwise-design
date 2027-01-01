/* The build of the Design System artifact (scripts/lib/artifact.mjs). */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { artifactBundle, buildArtifact, changes, darkByAttribute, groupedAssets, INDEX, liveFiles, mergeIndex, REACT_18, sha256, undeclared } from "../scripts/lib/artifact.mjs";
import { ROOT } from "./_root.mjs";

const RELEASE = { tag: "v0.0.0", sha: "abcdef0", repo: "owner/name", at: "2026-01-02T03:04:05Z" };
const build = () => buildArtifact(ROOT, RELEASE);

/* React 18 in what matters here: a function component never sees `ref`, a forwardRef one gets it second, a key is text. */
const react = (version) => ({
  version,
  forwardRef: (render) => ({ render }),
  createElement(type, config, ...children) {
    const { ref = null, ...props } = config ?? {}, key = props.key === undefined ? null : `${props.key}`;
    delete props.key;
    if (children.length) props.children = children.length > 1 ? children : children[0];
    return { type, key, ref, props };
  },
  cloneElement: (el, config, ...children) => react(version).createElement(el.type, { ...el.props, ...(el.key === null ? {} : { key: el.key }), ref: el.ref, ...config }, ...children),
});
const render = ({ type, props, ref }) => (type.render ? type.render(props, ref) : type(props));
const adapt = new Function("R", `return (${REACT_18})(R)`);
const Field = (props) => props.ref ?? "no ref";

test("artifact: on React 18 a function component still gets its ref", () => {
  const plain = react("18.3.1"), R = adapt(plain);
  assert.equal(render(plain.createElement(Field, { ref: "r" })), "no ref", "the stand-in must drop it, as React 18 does");
  assert.equal(render(R.createElement(Field, { ref: "r" })), "r");
  assert.equal(render(R.cloneElement(R.createElement(Field, { id: "a" }), { ref: "r" })), "r");
  assert.equal(R.createElement(Field, { ref: "r" }).type, R.createElement(Field, { ref: "q" }).type, "one wrapper per component, or it remounts");
  assert.equal(R.createElement(Field, { id: "a" }).type, Field);
  assert.equal(R.cloneElement(R.createElement(Field, null), { ref: "r" }).key, null);
  assert.equal(R.cloneElement(R.createElement(Field, { key: "k" }), { ref: "r" }).key, "k");
  const nineteen = react("19.2.0");
  assert.equal(adapt(nineteen), nineteen);
});

test("artifact: on React 18 `inert` reaches the element as the attribute", () => {
  const R = adapt(react("18.3.1"));
  assert.equal(R.createElement("div", { inert: true }).props.inert, "");
  assert.equal(R.createElement("div", { inert: false }).props.inert, undefined);
  assert.equal(R.createElement(Field, { inert: true }).props.inert, true, "a component decides itself");
});

test("artifact: the bundle reads React through the adapter only, and refuses another shape", () => {
  const head = '/* @ds-bundle: {"components":[]} */\n';
  const out = artifactBundle(`${head}a(globalThis.React);b(globalThis.React);c(globalThis.ReactDOM);`, [{ name: "Button" }]);
  assert.match(out, /a\(__lwReact\);b\(__lwReact\);c\(globalThis\.ReactDOM\);$/);
  assert.match(out, /^\/\* @ds-bundle: \{"components":\[\{"name":"Button"\}\]\} \*\/\n/);
  assert.throws(() => artifactBundle(`${head}a(globalThis.React);`, []), /1 times/);
});

test("artifact: dark mode answers to the class and to data-theme; class names stay", () => {
  assert.equal(darkByAttribute(".dark{a:b}.dark .x{a:b}"), ':is(.dark, [data-theme="dark"]){a:b}:is(.dark, [data-theme="dark"]) .x{a:b}');
  assert.equal(darkByAttribute(".dark\\:x{a:b}.dark-panel{a:b}"), ".dark\\:x{a:b}.dark-panel{a:b}");
});

test("artifact: assets move into their groups", () => {
  assert.equal(groupedAssets("assets/logo-mark.svg assets/providers/google.svg", { "logo-mark.svg": "Logos/logo-mark.svg", "providers/": "Providers/" }),
    "assets/Logos/logo-mark.svg assets/Providers/google.svg");
  const files = build();
  for (const [p, page] of Object.entries(files)) if (p.endsWith("/preview.html"))
    for (const [, asset] of page.matchAll(/["'`](?:\.\.\/)*(assets\/[\w/.-]+\.\w+)["'`]/g)) assert.ok(files[`project/${asset}`], `${p} draws ${asset}`);
});

test("artifact: this checkout builds, the same twice, with a preview and a README for every component", () => {
  const files = build(), again = build();
  const folders = new Set(Object.keys(files).map((p) => p.match(/^project\/components\/([A-Z]\w*)\//)?.[1]).filter(Boolean));
  assert.ok(folders.size > 70, `only ${folders.size} components`);
  for (const f of folders) {
    assert.match(files[`project/components/${f}/preview.html`], /^<!-- @dsCard .*height=\d+/, f);
    if (f !== "Cover") assert.match(files[`project/components/${f}/README.md`], /^# \w+\n\n\S/, f);
  }
  for (const step of ["sm", "md", "lg", "xl"]) assert.match(files["project/components/bundle.css"], new RegExp(`--radius-${step}: `));
  for (const name of ["Button", "Toaster", "ChartTooltip"]) assert.match(files["project/components/index.d.ts"], new RegExp(`export declare (function|const) ${name}\\b`));
  assert.deepEqual(changes(files, Object.fromEntries(Object.entries(again).map(([p, c]) => [p, sha256(c)]))), { send: [], remove: [] });
});

test("artifact: a preview that borrows a name from its neighbour is refused", () => {
  const at = (code) => undeclared([{ name: "A", code: "const S = [1];\nmount(<Nav items={S} />);" }, { name: "B", code }], new Set(["Nav"]));
  assert.deepEqual(at("mount(<Nav items={S.slice(0, 1)} />);"), ["B: S"]);
  assert.deepEqual(at("mount(<Other />);"), ["B: Other"]);
  assert.deepEqual(at("const [a, b] = [React.useId(), Math.max(1, 2)];\nmount(<Nav items={[a, b].map((x) => x)}>{document.title}</Nav>);"), []);
});

test("artifact: only what differs is sent, the index last; the page's own files stay", () => {
  const built = { "project/a.md": "new", "project/b.md": "same", [INDEX]: "x" };
  const live = { "project/a.md": sha256("old"), "project/b.md": sha256("same"), "project/gone.md": "0", "project/tokens.css": "0", "project/api/tokens.md": "0", [INDEX]: "0" };
  assert.deepEqual(changes(built, live), { send: ["project/a.md", INDEX], remove: ["project/gone.md"] });
});

test("artifact: the list is read from the answer itself, pretty or not, and from a transcript", () => {
  const files = [{ path: "SKILL.md", size: 1, sha256: "e".repeat(64) }, { path: "project/a.md", size: 1, content_type: "text/markdown", sha256: "a".repeat(64) }, { path: INDEX, size: 1, sha256: "b".repeat(64) }];
  const want = { slug: "s", version: "2", files: { "project/a.md": "a".repeat(64), [INDEX]: "b".repeat(64) } };
  const older = files.map((f) => ({ ...f, sha256: "c".repeat(64) }));
  const answer = (list) => ({ files: list, slug: "s", version: "2" });
  let id = 0;
  const line = (list, tool = "list_files") => [
    { message: { content: [{ type: "tool_use", id: `t${++id}`, name: `mcp__claude-artifacts__${tool}`, input: {} }] } },
    { message: { content: [{ type: "tool_result", tool_use_id: `t${id}`, content: [{ type: "text", text: JSON.stringify(answer(list)) }] }] }, toolUseResult: JSON.stringify(answer(list)) },
  ].map((l) => JSON.stringify(l)).join("\n");
  assert.deepEqual(liveFiles(JSON.stringify(answer(files))), want);
  assert.deepEqual(liveFiles(JSON.stringify(answer(files), null, 2)), want);
  assert.deepEqual(liveFiles([line(older), line(files), '{"message":"after"}'].join("\n")), want);
  assert.deepEqual(liveFiles([line(files), line(older.slice(2), "read_file")].join("\n")), want, "read_file lists only what it read");
  assert.throws(() => liveFiles(line(files, "read_file")), /no list/);
  assert.throws(() => liveFiles("nothing here"), /no list/);
});

test("artifact: the artifact's own index keeps what a person changed and learns the new assets", () => {
  const live = { title: "Renamed", libraries: [], groups: ["Logos"], assetGroups: { Logos: { tile: "s", order: ["b.svg", "own.svg"] } }, lastChange: 0 };
  const built = { title: "Ours", libraries: ["react"], groups: ["Logos", "Providers"], assetGroups: { Logos: { tile: "l", order: ["a.svg", "b.svg"] }, Providers: { tile: "s", order: ["c.svg"] } }, lastChange: 1 };
  assert.deepEqual(JSON.parse(mergeIndex(live, built)), {
    title: "Renamed", libraries: ["react"], groups: ["Logos", "Providers"],
    assetGroups: { Logos: { tile: "s", order: ["b.svg", "own.svg", "a.svg"] }, Providers: { tile: "s", order: ["c.svg"] } }, lastChange: 1,
  });
});

test("artifact: a release is built with its own hand-written parts only", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lw-parts-"));
  try {
    assert.throws(() => buildArtifact(dir, RELEASE), /v0\.0\.0 has no preview\/artifact/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
