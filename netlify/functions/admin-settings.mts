import type { Config, Context } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import { getAuthenticatedAdmin, jsonNoStore } from "../../lib/auth.ts";

const db = getDatabase();

export default async (req: Request, context: Context) => {
  const admin = getAuthenticatedAdmin(context);
  if (!admin) {
    return jsonNoStore({ error: "Unauthorized" }, 401);
  }

  try {
    if (req.method === "GET") {
      const rows = await db.sql<{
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
      `;
      const s = rows[0];
      return jsonNoStore({
        settings: {
          storeName: s?.store_name || "دار الهدايا",
          whatsappNumber: s?.whatsapp_number || "",
          currency: s?.currency || "€",
          instagramUrl: s?.instagram_url || "",
          deliveryAreas: s?.delivery_areas || ""
        }
      });
    }

    if (req.method === "PUT") {
      const body = (await req.json()) as {
        storeName?: string;
        whatsappNumber?: string;
        currency?: string;
        instagramUrl?: string;
        deliveryAreas?: string;
      };

      const storeName = String(body.storeName ?? "").trim();
      const currency = String(body.currency ?? "").trim();
      const whatsappNumber = String(body.whatsappNumber ?? "").replace(/[^\d]/g, "");
      const instagramUrl = String(body.instagramUrl ?? "").trim();
      const deliveryAreas = String(body.deliveryAreas ?? "").trim();

      if (!storeName || !currency || !whatsappNumber) {
        return jsonNoStore({ error: "Invalid settings fields" }, 400);
      }

      await db.sql`
        INSERT INTO store_settings (
          id, store_name, whatsapp_number, currency, instagram_url, delivery_areas, updated_at
        )
        VALUES (
          1, ${storeName}, ${whatsappNumber}, ${currency}, ${instagramUrl}, ${deliveryAreas}, NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          store_name = EXCLUDED.store_name,
          whatsapp_number = EXCLUDED.whatsapp_number,
          currency = EXCLUDED.currency,
          instagram_url = EXCLUDED.instagram_url,
          delivery_areas = EXCLUDED.delivery_areas,
          updated_at = NOW()
      `;

      return jsonNoStore({
        settings: {
          storeName,
          whatsappNumber,
          currency,
          instagramUrl,
          deliveryAreas
        }
      });
    }

    return jsonNoStore({ error: "Method not allowed" }, 405);
  } catch (error) {
    console.error("Admin settings API error:", error);
    return jsonNoStore({ error: "Database operation failed" }, 500);
  }
};

export const config: Config = {
  path: "/api/admin/settings",
  method: ["GET", "PUT"]
};
