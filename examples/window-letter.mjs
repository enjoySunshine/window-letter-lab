function el(name) {
  const node = {
    nodeType: 1,
    nodeName: name,
    tagName: name,
    attrs: {},
    children: [],
    style: {},
    parentNode: null,
    _text: "",
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    },
    setAttribute(key, value) {
      this.attrs[key] = String(value);
    },
    setAttributeNS(_ns, key, value) {
      this.attrs[key] = String(value);
    },
    removeAttribute(key) {
      delete this.attrs[key];
    },
    getAttribute(key) {
      return this.attrs[key];
    },
    querySelector() {
      return null;
    },
    getContext() {
      let font = "16px sans-serif";
      return {
        set font(value) {
          font = value;
        },
        get font() {
          return font;
        },
        measureText(text) {
          const size = parseFloat(font) || 16;
          return {
            width: Array.from(String(text)).length * size * 0.6,
            actualBoundingBoxAscent: size * 0.8,
            actualBoundingBoxDescent: size * 0.2,
          };
        },
      };
    },
  };
  Object.defineProperty(node, "textContent", {
    get() {
      return this._text;
    },
    set(value) {
      this._text = String(value);
    },
  });
  return node;
}

globalThis.document = {
  createElementNS: (_ns, name) => el(name),
  createElement: (name) => el(name),
  body: el("body"),
};
globalThis.window = globalThis;

const Two = (await import("../src/two.js")).default;

function find(root, id) {
  const stack = [root];
  while (stack.length) {
    const node = stack.pop();
    if (node.attrs && node.attrs.id === id) return node;
    for (const child of node.children || []) stack.push(child);
  }
  return null;
}

const fix = (value) => Math.floor(value * 1000000) / 1000000;

function box(shape) {
  const rect = shape.getBoundingClientRect(true);
  return [rect.left, rect.top, rect.right, rect.bottom, rect.width, rect.height]
    .map(fix)
    .join(" ");
}

function lines(node) {
  const rows = (node.children || []).filter((child) => child.nodeName === "tspan");
  if (!rows.length) return node.textContent;
  return rows.map((row) => `${row.textContent}|${row.attrs.y}`).join(" ");
}

const two = new Two({ type: Two.Types.svg, width: 400, height: 300 });
const one = two.makeText("甲", 40, 50);
one.size = 16;
one.leading = 28;
one.linewidth = 0;
const pair = two.makeText("甲\n乙丙", 40, 50);
pair.size = 16;
pair.leading = 28;
pair.linewidth = 0;
const trio = two.makeText("甲\n乙\n丙", 40, 50);
trio.size = 16;
trio.leading = 28;
trio.linewidth = 0;
const left = two.makeText("甲\n乙丙", 40, 50);
left.size = 16;
left.leading = 28;
left.linewidth = 0;
left.alignment = "left";
const turn = two.makeText("甲\n乙", 0, 0);
turn.size = 16;
turn.leading = 28;
turn.linewidth = 0;
turn.rotation = Math.PI / 2;
two.update();

const root = two.renderer.domElement;
const plates = [
  ["one", one],
  ["pair", pair],
  ["trio", trio],
  ["left", left],
  ["turn", turn],
];
for (const [name, shape] of plates) {
  const node = find(root, shape.id);
  console.log([name, lines(node), box(shape), node.attrs.transform].join("\t"));
}
