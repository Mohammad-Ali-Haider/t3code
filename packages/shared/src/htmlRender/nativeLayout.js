import { SIZE_CHANGED_METHOD } from "./protocol.ts";

function post(message) {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- React Native accepts a single serialized message.
  window.ReactNativeWebView.postMessage(JSON.stringify(message));
}

function reportHeight(height) {
  post({ jsonrpc: "2.0", method: SIZE_CHANGED_METHOD, params: { height } });
}

// A WebView is its own parent. Only relay size notifications from this document.
window.addEventListener("message", ({ source, data }) => {
  if (source !== window || data?.jsonrpc !== "2.0" || data.method !== SIZE_CHANGED_METHOD) return;
  const height = data.params?.height;
  if (Number.isFinite(height) && height > 0) reportHeight(height);
});

const root = document.documentElement;
let lastHeight;
let lastX;
let lastY;
function measure() {
  // scrollHeight is at least the viewport height even after a disclosure closes.
  const height = Math.ceil(root.getBoundingClientRect().height);
  if (height !== lastHeight) {
    lastHeight = height;
    reportHeight(height);
  }
  const body = document.body;
  const x = Math.max(root.scrollWidth, body?.scrollWidth ?? 0) > window.innerWidth + 1;
  const y = Math.max(root.scrollHeight, body?.scrollHeight ?? 0) > window.innerHeight + 1;
  if (x === lastX && y === lastY) return;
  lastX = x;
  lastY = y;
  post({ type: "t3-html-render-overflow", x, y });
}

measure();
if (window.ResizeObserver) {
  const observer = new ResizeObserver(measure);
  observer.observe(root);
  if (document.body) observer.observe(document.body);
}
window.addEventListener("resize", measure);
