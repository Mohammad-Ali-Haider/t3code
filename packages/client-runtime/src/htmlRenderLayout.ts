export const NO_HTML_RENDER_OVERFLOW = { x: false, y: false };

export function parseHtmlRenderMessage(data: string): unknown {
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function readHtmlRenderOverflow(message: unknown) {
  if (typeof message !== "object" || message === null) return undefined;
  const { type, x, y } = message as Record<string, unknown>;
  return type === "t3-html-render-overflow" && typeof x === "boolean" && typeof y === "boolean"
    ? { x, y }
    : undefined;
}
