// Keep the staff catalogue and quotation attachments independent of public illustrations.
import { seed } from "./catalogue.js";
export const productRender = (product) => {
  const entry = seed.findIndex(([name]) => name === product.name);
  const fallback = { Windows: 0, Doors: 9, Railings: 3, "Mirrors & Glass": 11 };
  const id =
    entry >= 0 && entry < 12 ? entry : (fallback[product.category] ?? 11);
  return "/render-item" + id + ".jpg";
};
