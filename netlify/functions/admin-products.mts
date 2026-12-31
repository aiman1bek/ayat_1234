import type { Config, Context } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import {
  getAuthenticatedAdmin,
  jsonNoStore,
  mapProductRow,
  type ProductRow
} from "../../lib/auth.ts";

const db = getDatabase();
const ALLOWED_CATEGORIES = new Set(["resin", "bouquets", "plaques", "custom"]);

function sanitizeImageUrl(raw: unknown): string {
  const url = String(raw ?? "").trim();
  if (!url) return "";
  if (/^(?:\.?\/)?products\/[a-zA-Z0-9._-]+$/i.test(url)) return url;
  if (!/^https?:\/\//i.test(url)) return "";
  const driveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1000`;
  }
  return url;
}

export default async (req: Request, context: Context) => {
  const admin = getAuthenticatedAdmin(context);
  if (!admin) {
    return jsonNoStore({ error: "Unauthorized" }, 401);
  }

  const rawId = context.params?.id;
  const productId = rawId ? Number.parseInt(rawId, 10) : null;
  if (rawId && (!Number.isInteger(productId) || (productId ?? 0) <= 0)) {
    return jsonNoStore({ error: "Invalid product ID" }, 400);
  }

  try {
    if (req.method === "GET") {
      const rows = await db.sql<ProductRow>`
        SELECT id, name_ar, name_en, name_de, desc_ar, desc_en, desc_de,
               price, category, image_url, available, created_at, updated_at
        FROM products
        ORDER BY created_at DESC, id DESC
      `;
      return jsonNoStore({ products: rows.map(mapProductRow) });
    }

    if (req.method === "POST") {
      const body = (await req.json()) as {
        name?: { ar?: string; en?: string; de?: string };
        description?: { ar?: string; en?: string; de?: string };
        price?: number;
        category?: string;
        imageUrl?: string;
        available?: boolean;
      };

      const nameAr = String(body.name?.ar ?? "").trim();
      const nameEn = String(body.name?.en ?? "").trim() || nameAr;
      const nameDe = String(body.name?.de ?? "").trim() || nameEn;
      const descAr = String(body.description?.ar ?? "").trim();
      const descEn = String(body.description?.en ?? "").trim();
      const descDe = String(body.description?.de ?? "").trim();
      const price = Number(body.price);
      const category = ALLOWED_CATEGORIES.has(String(body.category)) ? String(body.category) : "custom";
      const imageUrl = sanitizeImageUrl(body.imageUrl);
      const available = body.available !== false;

      if (!nameAr || Number.isNaN(price) || price < 0 || !imageUrl) {
        return jsonNoStore({ error: "Invalid product fields" }, 400);
      }

      const [created] = await db.sql<ProductRow>`
        INSERT INTO products (
          name_ar, name_en, name_de, desc_ar, desc_en, desc_de,
          price, category, image_url, available
        )
        VALUES (
          ${nameAr}, ${nameEn}, ${nameDe}, ${descAr}, ${descEn}, ${descDe},
          ${price}, ${category}, ${imageUrl}, ${available}
        )
        RETURNING *
      `;
      return jsonNoStore({ product: mapProductRow(created) }, 201);
    }

    if (req.method === "PUT" && productId) {
      const body = (await req.json()) as {
        name?: { ar?: string; en?: string; de?: string };
        description?: { ar?: string; en?: string; de?: string };
        price?: number;
        category?: string;
        imageUrl?: string;
        available?: boolean;
      };

      const nameAr = String(body.name?.ar ?? "").trim();
      const nameEn = String(body.name?.en ?? "").trim() || nameAr;
      const nameDe = String(body.name?.de ?? "").trim() || nameEn;
      const descAr = String(body.description?.ar ?? "").trim();
      const descEn = String(body.description?.en ?? "").trim();
      const descDe = String(body.description?.de ?? "").trim();
      const price = Number(body.price);
      const category = ALLOWED_CATEGORIES.has(String(body.category)) ? String(body.category) : "custom";
      const imageUrl = sanitizeImageUrl(body.imageUrl);
      const available = body.available !== false;

      if (!nameAr || Number.isNaN(price) || price < 0 || !imageUrl) {
        return jsonNoStore({ error: "Invalid product fields" }, 400);
      }

      const [updated] = await db.sql<ProductRow>`
        UPDATE products
        SET name_ar = ${nameAr},
            name_en = ${nameEn},
            name_de = ${nameDe},
            desc_ar = ${descAr},
            desc_en = ${descEn},
            desc_de = ${descDe},
            price = ${price},
            category = ${category},
            image_url = ${imageUrl},
            available = ${available},
            updated_at = NOW()
        WHERE id = ${productId}
        RETURNING *
      `;

      if (!updated) {
        return jsonNoStore({ error: "Product not found" }, 404);
      }
      return jsonNoStore({ product: mapProductRow(updated) });
    }

    if (req.method === "PATCH" && productId) {
      const body = (await req.json()) as { available?: boolean };
      const available = Boolean(body.available);
      const [updated] = await db.sql<ProductRow>`
        UPDATE products
        SET available = ${available}, updated_at = NOW()
        WHERE id = ${productId}
        RETURNING *
      `;
      if (!updated) {
        return jsonNoStore({ error: "Product not found" }, 404);
      }
      return jsonNoStore({ product: mapProductRow(updated) });
    }

    if (req.method === "DELETE" && productId) {
      const deleted = await db.sql<{ id: number }>`
        DELETE FROM products WHERE id = ${productId} RETURNING id
      `;
      if (!deleted.length) {
        return jsonNoStore({ error: "Product not found" }, 404);
      }
      return jsonNoStore({ deletedId: String(productId) });
    }

    return jsonNoStore({ error: "Method not allowed" }, 405);
  } catch (error) {
    console.error("Admin products API error:", error);
    return jsonNoStore({ error: "Database operation failed" }, 500);
  }
};

export const config: Config = {
  path: ["/api/admin/products", "/api/admin/products/:id"],
  method: ["GET", "POST", "PUT", "PATCH", "DELETE"]
};
