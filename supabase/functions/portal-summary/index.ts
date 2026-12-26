import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

async function sha256(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

    const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      || req.headers.get("cf-connecting-ip") || "unknown";
    const ipHash = await sha256(forwarded + Deno.env.get("PORTAL_RATE_SALT")!);

    const { data: allowed, error: rateError } = await supabase.rpc("consume_portal_attempt", { p_ip_hash: ipHash });
    if (rateError || allowed !== true) {
      return new Response(JSON.stringify({ error: "Terlalu banyak percobaan. Coba lagi 15 menit." }), {
        status: 429, headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const password = String(body.password || "");
    const year = Number(body.year);
    const month = Number(body.month);
    if (!password || password.length > 200 || !Number.isInteger(year) || !Number.isInteger(month)) {
      return new Response(JSON.stringify({ error: "Permintaan tidak valid." }), {
        status: 400, headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const { data, error } = await supabase.rpc("get_public_cash_summary", {
      p_password: password, p_year: year, p_month: month,
    });
    if (error) {
      return new Response(JSON.stringify({ error: "Password salah atau laporan belum tersedia." }), {
        status: 401, headers: { ...cors, "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify(data), {
      status: 200, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Terjadi kesalahan server." }), {
      status: 500, headers: { ...cors, "Content-Type": "application/json" },
    });
  }
});
