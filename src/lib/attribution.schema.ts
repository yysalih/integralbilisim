/**
 * Lead kaynağı şeması. Yalnızca sunucu fonksiyonları içe aktarır: zod'u
 * tarayıcının ana paketine sokmamak için attribution.ts'ten ayrı tutulur.
 */
import { z } from "zod";

const field = z.string().max(200).optional();

/** Bir talebin hangi kanaldan geldiğini anlatan, formla birlikte gönderilen bilgi. */
export const attributionSchema = z
  .object({
    channel: z.string().max(30),
    referrer_host: field,
    utm_source: field,
    utm_medium: field,
    utm_campaign: field,
    utm_term: field,
    utm_content: field,
    /** Reklam tıklama kimliğinin türü (gclid, msclkid, fbclid); değeri saklanmaz. */
    click_id: field,
    landing_page: field,
    form_page: field,
    first_seen: field,
  })
  .optional();

export type Attribution = NonNullable<z.infer<typeof attributionSchema>>;
