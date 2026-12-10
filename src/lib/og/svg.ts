import type { ReactElement, ReactNode } from "react";

/** SVG attributes React writes in camelCase but SVG markup needs in kebab-case. */
const KEBAB = /^(stroke|fill|stop|font|text|clip|marker|letter|word|dominant|alignment|baseline|color|flood|lighting|shape|vector)[A-Z]/;
const attr = (k: string) => (KEBAB.test(k) ? k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`) : k);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Serialise a React SVG tree (function components included) to markup. The OG renderer only accepts
 * plain elements inside <svg>, so drawings built from components go in as an <img> data URI instead.
 */
export function renderSvg(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return esc(String(node));
  if (Array.isArray(node)) return node.map(renderSvg).join("");
  const el = node as ReactElement<Record<string, unknown>>;
  if (typeof el.type === "function") return renderSvg((el.type as (p: unknown) => ReactNode)(el.props));
  if (typeof el.type !== "string") return renderSvg(el.props?.children as ReactNode);
  const { children, ...rest } = el.props ?? {};
  const attrs = Object.entries(rest)
    .filter(([k, v]) => v != null && v !== false && k !== "className" && k !== "key" && k !== "role")
    .map(([k, v]) => ` ${attr(k)}="${esc(String(v))}"`)
    .join("");
  const tag = el.type;
  const xmlns = tag === "svg" ? ' xmlns="http://www.w3.org/2000/svg"' : "";
  return `<${tag}${xmlns}${attrs}>${renderSvg(children as ReactNode)}</${tag}>`;
}

export const svgDataUri = (node: ReactNode) => `data:image/svg+xml;base64,${Buffer.from(renderSvg(node)).toString("base64")}`;
