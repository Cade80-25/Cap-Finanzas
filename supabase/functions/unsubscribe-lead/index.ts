import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "npm:zod@3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BodySchema = z.object({
  token: z.string().uuid().optional(),
  email: z.string().email().optional(),
}).refine((data) => data.token || data.email, {
  message: "Either token or email is required",
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const raw = await req.json();
    const parsed = BodySchema.safeParse(raw);

    if (!parsed.success) {
      return new Response(JSON.stringify({ error: "invalid_input", details: parsed.error.flatten() }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { token, email } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    let targetEmail = email;
    let targetToken = token;

    // If token provided, look up the email
    if (token && !email) {
      const { data: tokenData, error: tokenError } = await supabase
        .from("email_unsubscribe_tokens")
        .select("email, used_at")
        .eq("token", token)
        .single();

      if (tokenError || !tokenData) {
        return new Response(
          JSON.stringify({ success: false, error: "Token inválido o expirado" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      if (tokenData.used_at) {
        return new Response(
          JSON.stringify({ success: false, error: "Este enlace ya fue utilizado" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      targetEmail = tokenData.email;
      targetToken = token;
    }

    // If email provided (no token), look up the token
    if (email && !token) {
      const { data: tokenData, error: tokenError } = await supabase
        .from("email_unsubscribe_tokens")
        .select("token, used_at")
        .eq("email", email)
        .single();

      if (tokenError || !tokenData) {
        return new Response(
          JSON.stringify({ success: false, error: "No encontramos ese email en nuestra lista" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      if (tokenData.used_at) {
        return new Response(
          JSON.stringify({ success: false, error: "Este email ya se dio de baja anteriormente" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      targetEmail = email;
      targetToken = tokenData.token;
    }

    // Add to suppressed_emails (idempotent via unique constraint on email)
    const { error: suppressError } = await supabase.from("suppressed_emails").upsert(
      {
        email: targetEmail!,
        reason: "unsubscribe",
        metadata: { token: targetToken, unsubscribed_at: new Date().toISOString() },
      },
      { onConflict: "email" },
    );

    if (suppressError) {
      console.error("Suppressed email error:", suppressError);
      return new Response(JSON.stringify({ error: "db_error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Mark token as used
    if (targetToken) {
      const { error: tokenUpdateError } = await supabase
        .from("email_unsubscribe_tokens")
        .update({ used_at: new Date().toISOString() })
        .eq("token", targetToken);

      if (tokenUpdateError) {
        console.error("Token update error:", tokenUpdateError);
      }
    }

    // Also update the lead record to mark as unsubscribed
    const { error: leadError } = await supabase
      .from("leads")
      .update({ metadata: { unsubscribed: true, unsubscribed_at: new Date().toISOString() } })
      .eq("email", targetEmail!);

    if (leadError) {
      console.error("Lead update error:", leadError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Te has dado de baja correctamente. Ya no recibirás más emails.",
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("Unexpected error:", e);
    return new Response(JSON.stringify({ error: "unexpected" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});