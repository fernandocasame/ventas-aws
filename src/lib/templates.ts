export type TemplateCategory =
  | "ecommerce"
  | "retail"
  | "fashion"
  | "industrial";

export type DocumentKind = "receipt" | "invoice";

export interface ReceiptTemplate {
  id: string;
  name: string;
  shortName: string;
  href: string;
  category: TemplateCategory;
  categoryLabel: string;
  kind: DocumentKind;
  kindLabel: string;
  description: string;
  brandColor: string;
  tintBg: string;
  tintText: string;
  monogram: string;
  popular?: boolean;
  tags: string[];
}

export const TEMPLATE_CATEGORIES: {
  id: TemplateCategory | "all";
  label: string;
}[] = [
  { id: "all", label: "Todas" },
  { id: "ecommerce", label: "E-Commerce" },
  { id: "retail", label: "Retail y Clubes" },
  { id: "fashion", label: "Moda y Ofertas" },
  { id: "industrial", label: "Auto e Industrial" },
];

export const RECEIPT_TEMPLATES: ReceiptTemplate[] = [
  {
    id: "amazon",
    name: "Amazon Receipt",
    shortName: "Amazon",
    href: "/amazon",
    category: "ecommerce",
    categoryLabel: "E-Commerce",
    kind: "receipt",
    kindLabel: "Recibo",
    description: "Resumen de pedido con artículos editables, envío e impuestos.",
    brandColor: "#FF9900",
    tintBg: "#FEF3E2",
    tintText: "#B45309",
    monogram: "AM",
    popular: true,
    tags: ["amazon", "orden", "pedido", "marketplace", "recibo"],
  },
  {
    id: "ebay",
    name: "eBay Receipt",
    shortName: "eBay",
    href: "/ebay",
    category: "ecommerce",
    categoryLabel: "E-Commerce",
    kind: "receipt",
    kindLabel: "Recibo",
    description: "Confirmación multi-vendedor con secciones dinámicas de productos.",
    brandColor: "#0064D2",
    tintBg: "#E8F0FE",
    tintText: "#174EA6",
    monogram: "EB",
    popular: true,
    tags: ["ebay", "subasta", "vendedor", "marketplace", "recibo"],
  },
  {
    id: "target",
    name: "Target Receipt",
    shortName: "Target",
    href: "/target",
    category: "retail",
    categoryLabel: "Retail y Clubes",
    kind: "receipt",
    kindLabel: "Recibo",
    description: "Comprobante de compra en tienda y envío de Target.",
    brandColor: "#CC0000",
    tintBg: "#FCE8E6",
    tintText: "#A50E0E",
    monogram: "TG",
    tags: ["target", "tienda", "retail", "recibo"],
  },
  {
    id: "walmart",
    name: "Walmart Receipt",
    shortName: "Walmart",
    href: "/walmart",
    category: "retail",
    categoryLabel: "Retail y Clubes",
    kind: "receipt",
    kindLabel: "Recibo",
    description: "Detalle de compra minorista con cálculo automático de totales.",
    brandColor: "#0071DC",
    tintBg: "#E6F2FF",
    tintText: "#0B57D0",
    monogram: "WM",
    popular: true,
    tags: ["walmart", "supermercado", "retail", "recibo"],
  },
  {
    id: "apple",
    name: "Apple Store Receipt",
    shortName: "Apple Store",
    href: "/apple",
    category: "retail",
    categoryLabel: "Retail y Clubes",
    kind: "receipt",
    kindLabel: "Recibo",
    description: "Recibo minimalista de Apple Store con seguimiento de envío.",
    brandColor: "#1D1D1F",
    tintBg: "#F1F3F4",
    tintText: "#202124",
    monogram: "AP",
    popular: true,
    tags: ["apple", "tecnologia", "iphone", "watch", "recibo"],
  },
  {
    id: "costco",
    name: "Costco Receipt",
    shortName: "Costco",
    href: "/costco",
    category: "retail",
    categoryLabel: "Retail y Clubes",
    kind: "receipt",
    kindLabel: "Recibo",
    description: "Comprobante de compra mayorista y membresía Costco.",
    brandColor: "#E31837",
    tintBg: "#FDE7EA",
    tintText: "#B31412",
    monogram: "CO",
    tags: ["costco", "club", "mayorista", "recibo"],
  },
  {
    id: "shopsimon",
    name: "Shop Simon Receipt",
    shortName: "Shop Simon",
    href: "/shopsimon",
    category: "fashion",
    categoryLabel: "Moda y Ofertas",
    kind: "receipt",
    kindLabel: "Recibo",
    description: "Recibo de pedidos de moda y outlet Shop Simon.",
    brandColor: "#D93025",
    tintBg: "#FCE8E6",
    tintText: "#B31412",
    monogram: "SS",
    tags: ["simon", "outlet", "moda", "ropa", "recibo"],
  },
  {
    id: "evanfischer",
    name: "Evan Fischer Invoice",
    shortName: "Evan Fischer",
    href: "/evanfischer",
    category: "industrial",
    categoryLabel: "Auto e Industrial",
    kind: "invoice",
    kindLabel: "Factura",
    description: "Factura comercial de autopartes y repuestos Evan Fischer.",
    brandColor: "#188038",
    tintBg: "#E6F4EA",
    tintText: "#137333",
    monogram: "EF",
    tags: ["evan fischer", "autopartes", "factura", "invoice"],
  },
  {
    id: "shein",
    name: "Shein Invoice",
    shortName: "Shein",
    href: "/shein",
    category: "fashion",
    categoryLabel: "Moda y Ofertas",
    kind: "invoice",
    kindLabel: "Factura",
    description: "Factura de venta con tabla de prendas, cantidades e impuestos.",
    brandColor: "#202124",
    tintBg: "#F1F3F4",
    tintText: "#202124",
    monogram: "SH",
    popular: true,
    tags: ["shein", "moda", "ropa", "factura", "invoice"],
  },
  {
    id: "temu",
    name: "Temu Receipt",
    shortName: "Temu",
    href: "/temu",
    category: "fashion",
    categoryLabel: "Moda y Ofertas",
    kind: "receipt",
    kindLabel: "Recibo",
    description: "Detalle de pedido Temu con precios unitarios y descuentos.",
    brandColor: "#FB7701",
    tintBg: "#FFF0E0",
    tintText: "#C25100",
    monogram: "TM",
    tags: ["temu", "ofertas", "ecommerce", "recibo"],
  },
  {
    id: "rockauto",
    name: "RockAuto Receipt",
    shortName: "RockAuto",
    href: "/rockauto",
    category: "industrial",
    categoryLabel: "Auto e Industrial",
    kind: "receipt",
    kindLabel: "Recibo",
    description: "Orden de repuestos automotrices con desglose por almacén.",
    brandColor: "#7627BB",
    tintBg: "#F3E8FD",
    tintText: "#681DA8",
    monogram: "RA",
    tags: ["rockauto", "autos", "repuestos", "recibo"],
  },
  {
    id: "rki-instruments",
    name: "RKI Instruments Invoice",
    shortName: "RKI Instruments",
    href: "/rki-instruments",
    category: "industrial",
    categoryLabel: "Auto e Industrial",
    kind: "invoice",
    kindLabel: "Factura",
    description: "Factura técnica B2B para instrumentación y equipos RKI.",
    brandColor: "#174EA6",
    tintBg: "#E8F0FE",
    tintText: "#174EA6",
    monogram: "RK",
    tags: ["rki", "instrumentos", "industrial", "b2b", "factura", "invoice"],
  },
];

export function getTemplateByPath(pathname: string): ReceiptTemplate | undefined {
  return RECEIPT_TEMPLATES.find((t) => t.href === pathname);
}
