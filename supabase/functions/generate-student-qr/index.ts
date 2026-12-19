// Core Release 01: the issuance endpoint is intentionally unavailable even to
// authenticated callers. Future implementation remains in implementation.disabled.ts
// and must not be imported or deployed without an independent security review.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Cache-Control": "no-store",
};

Deno.serve((req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  return new Response(JSON.stringify({ error: "QR issuance is unavailable." }), {
    status: 503,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
