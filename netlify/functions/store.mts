import type { Config } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import { jsonNoStore, mapProductRow, type ProductRow } from "../../lib/auth.ts";

const db = getDatabase();

export default async (req: Request) => {
  if (req.method !== "GET") {
    return jsonNoStore({ error: "Method not allowed" }, 405);
  }

  try {
    const [productRows, settingsRows] = await Promise.all([
      db.sql<ProductRow>`
        SELECT id, name_ar, name_en, name_de, desc_ar, desc_en, desc_de,
               price, category, image_url, available, created_at, updated_at
        FROM products
        WHERE available = TRUE
        ORDER BY created_at DESC, id DESC
      `,
      db.sql<{
        store_name: string;
        whatsapp_number: string;
        currency: string;
        instagram_url: string;
        delivery_areas: string;
      }>`
        SELECT store_name, whatsapp_number, currency, instagram_url, delivery_areas
        FROM store_settings
        WHERE id = 1
        LIMIT 1
      `
    ]);

    const s = settingsRows[0];
    const settings = {
      storeName: s?.store_name || "دار الهدايا",
      whatsappNumber: s?.whatsapp_number || "",
      currency: s?.currency || "€",
      instagramUrl: s?.instagram_url || "",
      deliveryAreas: s?.delivery_areas || ""
    };

    return jsonNoStore({
      products: productRows.map(mapProductRow),
      settings
    });
  } catch (error) {
    console.error("GET /api/store failed:", error);
    return jsonNoStore({ error: "Failed to load store data" }, 500);
  }
};

export const config: Config = {
  path: "/api/store",
  method: "GET"
};
