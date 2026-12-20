import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type MonthlyTransaction = {
  date: string;
  type: string;
  amount: number;
  category?: string;
  [key: string]: unknown;
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY")!;
    const senderEmail = Deno.env.get("SENDER_EMAIL") || "noreply@mail.capfinanzas.com";

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const resend = new Resend(resendApiKey);

    const { user_id, month, transactions, accounts, company_name } = await req.json();

    if (!user_id) {
      throw new Error("user_id is required");
    }

    // Get user email
    const { data: userData, error: userError } = await supabase.auth.admin.getUserById(user_id);
    if (userError || !userData.user?.email) {
      throw new Error("User not found or email not available");
    }
    const userEmail = userData.user.email;

    // Generate PDF using pdfmake (client-side in edge function is complex, 
    // so we'll generate a simple HTML email with the report data)
    // For full PDF, the client should generate and send as attachment
    // Here we send a summary email with key metrics

    const reportMonth = month ? new Date(month) : new Date();
    reportMonth.setMonth(reportMonth.getMonth() - 1); // Previous month
    const startOfMonth = new Date(reportMonth.getFullYear(), reportMonth.getMonth(), 1);
    const endOfMonth = new Date(reportMonth.getFullYear(), reportMonth.getMonth() + 1, 0);

    // Filter transactions for the month
    const filteredTx = (transactions || []).filter((t: MonthlyTransaction) => {
      const d = new Date(t.date);
      return d >= startOfMonth && d <= endOfMonth;
    });

    const totals = filteredTx.reduce(
      (acc: { income: number; expense: number; balance: number }, t: MonthlyTransaction) => {
        if (t.type === "income") acc.income += t.amount;
        else acc.expense += Math.abs(t.amount);
        return acc;
      },
      { income: 0, expense: 0, balance: 0 }
    );
    totals.balance = totals.income - totals.expense;

    // Top categories
    const byCategory: Record<string, { income: number; expense: number }> = {};
    filteredTx.forEach((t: MonthlyTransaction) => {
      const cat = t.category || "Sin categoría";
      if (!byCategory[cat]) byCategory[cat] = { income: 0, expense: 0 };
      if (t.type === "income") byCategory[cat].income += t.amount;
      else byCategory[cat].expense += Math.abs(t.amount);
    });

    const topExpenses = Object.entries(byCategory)
      .sort((a, b) => b[1].expense - a[1].expense)
      .slice(0, 5);

    const formatCurrency = (amount: number) =>
      new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(amount);

    const monthLabel = reportMonth.toLocaleDateString("es-ES", { month: "long", year: "numeric" });

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #1e293b 0%, #334155 100%); color: white; padding: 32px; border-radius: 12px 12px 0 0; text-align: center; }
    .header h1 { margin: 0; font-size: 24px; }
    .header p { margin: 8px 0 0; opacity: 0.8; }
    .content { background: white; padding: 32px; border: 1px solid #e2e8f0; border-top: none; }
    .metric-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 24px 0; }
    .metric { background: #f8fafc; border-radius: 8px; padding: 16px; text-align: center; }
    .metric-label { font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
    .metric-value { font-size: 20px; font-weight: 700; margin-top: 4px; }
    .metric-value.income { color: #16a34a; }
    .metric-value.expense { color: #dc2626; }
    .metric-value.balance { color: ${totals.balance >= 0 ? "#16a34a" : "#dc2626"}; }
    .section-title { font-size: 14px; font-weight: 600; color: #1e293b; margin: 24px 0 12px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
    .category-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f1f5f9; }
    .category-name { font-weight: 500; }
    .category-amount { color: #dc2626; font-weight: 600; }
    .footer { background: #f8fafc; padding: 24px; text-align: center; font-size: 12px; color: #94a3b8; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0; border-top: none; }
    .cta-button { display: inline-block; background: #1e293b; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>📊 Informe mensual — ${monthLabel}</h1>
    <p>${company_name || "Cap Finanzas"} — Tu resumen financiero automático</p>
  </div>
  <div class="content">
    <div class="metric-grid">
      <div class="metric">
        <div class="metric-label">Ingresos</div>
        <div class="metric-value income">${formatCurrency(totals.income)}</div>
      </div>
      <div class="metric">
        <div class="metric-label">Gastos</div>
        <div class="metric-value expense">${formatCurrency(totals.expense)}</div>
      </div>
      <div class="metric">
        <div class="metric-label">Balance</div>
        <div class="metric-value balance">${formatCurrency(totals.balance)}</div>
      </div>
    </div>

    ${topExpenses.length > 0 ? `
    <div class="section-title">🏷️ Top 5 categorías de gasto</div>
    ${topExpenses.map(([name, vals]) => `
      <div class="category-row">
        <span class="category-name">${name}</span>
        <span class="category-amount">${formatCurrency(vals.expense)}</span>
      </div>
    `).join("")}
    ` : ""}

    <div style="text-align: center; margin-top: 32px;">
      <a href="https://capfinanzas.com/dashboard" class="cta-button">Ver informe completo en la app →</a>
    </div>
  </div>
  <div class="footer">
    <p>Generado automáticamente por <strong>Cap Finanzas</strong></p>
    <p>capfinanzas.com · <a href="https://capfinanzas.com/privacidad" style="color: #94a3b8;">Privacidad</a> · <a href="https://capfinanzas.com/ajustes" style="color: #94a3b8;">Preferencias de email</a></p>
  </div>
</body>
</html>
    `.trim();

    const { error: emailError } = await resend.emails.send({
      from: `Cap Finanzas <${senderEmail}>`,
      to: [userEmail],
      subject: `📊 Tu informe mensual — ${monthLabel}`,
      html: htmlContent,
    });

    if (emailError) {
      throw new Error(`Resend error: ${emailError.message}`);
    }

    // Log the report sent
    await supabase.from("monthly_reports_log").insert({
      user_id,
      month: reportMonth.toISOString().slice(0, 7), // YYYY-MM
      sent_at: new Date().toISOString(),
      totals,
      email_sent: true,
    }).catch(() => {}); // Table may not exist yet

    return new Response(
      JSON.stringify({ success: true, message: "Monthly report sent", email: userEmail }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("send-monthly-report error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});