import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const PADDLE_WEBHOOK_SECRET = Deno.env.get("PADDLE_WEBHOOK_SECRET")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

serve(async (req) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, paddle-signature",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const signature = req.headers.get("paddle-signature");
    const payload = await req.text();

    // TODO: Verificar firma de Paddle con PADDLE_WEBHOOK_SECRET
    // Por ahora aceptamos el payload (desarrollo)

    const event = JSON.parse(payload);
    const eventType = event.event_type || event.type;
    const data = event.data || {};

    console.log("Paddle webhook received:", eventType, JSON.stringify(data).slice(0, 200));

    switch (eventType) {
      case "subscription.created":
      case "transaction.completed":
      case "license.created": {
        const customerId = data.customer_id || data.paddle_customer_id;
        const subscriptionId = data.subscription_id || data.paddle_subscription_id;
        const status = data.status || "active";

        if (!customerId) {
          return new Response(JSON.stringify({ error: "Missing customer_id" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        // Buscar o crear usuario por email de Paddle
        const email = data.customer_email || data.email;
        if (!email) {
          return new Response(JSON.stringify({ error: "Missing customer email" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        // Buscar usuario existente en auth.users
        const { data: users, error: userError } = await supabase.auth.admin.listUsers({
          filter: `email.eq.${email}`,
        });

        let userId: string | null = null;
        if (users && users.length > 0) {
          userId = users[0].id;
        } else {
          // Crear usuario automático (invitado) — recibirá email para activar contraseña
          const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
            email,
            password: crypto.randomUUID(),
            email_confirm: true,
          });
          if (createError) {
            console.error("Error creating user:", createError);
            return new Response(JSON.stringify({ error: "Failed to create user" }), {
              status: 500,
              headers: { "Content-Type": "application/json" },
            });
          }
          userId = newUser.id;
        }

        // Determinar plan
        const plan = data.plan || data.price_id || data.product_id || "personal";
        const planType = plan.toString().includes("empresarial") || plan.toString().includes("business")
          ? "empresarial"
          : "personal";

        // Calcular fecha de vencimiento
        const now = new Date();
        const fechaVencimiento = planType === "empresarial"
          ? new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000) // 6 meses
          : null; // Pago único = sin vencimiento (licencia permanente)

        const estado = status === "active" || status === "completed" ? "activa" : "expirada";

        // Generar código de activación
        const codigoActivacion = "CF-" + crypto.randomUUID().slice(0, 8).toUpperCase();

        // Upsert licencia
        const { error: licenseError } = await supabase.from("licencias").upsert(
          {
            user_id: userId,
            codigo_activacion,
            plan: planType,
            estado,
            fecha_activacion: now.toISOString(),
            fecha_vencimiento: fechaVencimiento?.toISOString() || null,
            paddle_subscription_id: subscriptionId || null,
            paddle_customer_id: customerId,
            dispositivos_activos: 0,
            dispositivos_maximos: 5,
            actualizado_en: now.toISOString(),
          },
          { onConflict: "paddle_customer_id" }
        );

        if (licenseError) {
          console.error("License upsert error:", licenseError);
          return new Response(JSON.stringify({ error: "Failed to save license" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }

        console.log("License saved for user:", userId, "plan:", planType);
        break;
      }

      case "subscription.updated":
      case "subscription.cancelled": {
        const customerId = data.customer_id || data.paddle_customer_id;
        const status = data.status || "canceled";

        if (!customerId) {
          return new Response(JSON.stringify({ error: "Missing customer_id" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        const { error: updateError } = await supabase
          .from("licencias")
          .update({
            estado: status === "active" ? "activa" : "cancelada",
            actualizado_en: new Date().toISOString(),
          })
          .eq("paddle_customer_id", customerId);

        if (updateError) {
          console.error("License update error:", updateError);
          return new Response(JSON.stringify({ error: "Failed to update license" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }

        console.log("License updated for customer:", customerId, "status:", status);
        break;
      }

      default:
        console.log("Unhandled event type:", eventType);
    }

    return new Response(JSON.stringify({ received: true, event_type: eventType }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Webhook error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
