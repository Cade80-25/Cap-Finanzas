import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { format, startOfMonth, endOfMonth, subMonths, parseISO } from "date-fns";
import { es } from "date-fns/locale";

pdfMake.vfs = pdfFonts.pdfMake.vfs;

interface Transaction {
  date: string;
  description: string;
  amount: number;
  category: string;
  type: "income" | "expense";
  account?: string;
}

interface Account {
  name: string;
  type: string;
  currency: string;
  balance: number;
}

interface ReportData {
  period: { start: Date; end: Date };
  transactions: Transaction[];
  accounts: Account[];
  totals: { income: number; expense: number; balance: number };
  byCategory: Record<string, { income: number; expense: number }>;
  byAccount: Record<string, { income: number; expense: number; balance: number }>;
}

function calculateReportData(
  transactions: Transaction[],
  accounts: Account[],
  startDate: Date,
  endDate: Date
): ReportData {
  const filtered = transactions.filter((t) => {
    const d = parseISO(t.date);
    return d >= startDate && d <= endDate;
  });

  const totals = filtered.reduce(
    (acc, t) => {
      if (t.type === "income") acc.income += t.amount;
      else acc.expense += Math.abs(t.amount);
      return acc;
    },
    { income: 0, expense: 0, balance: 0 }
  );
  totals.balance = totals.income - totals.expense;

  const byCategory: Record<string, { income: number; expense: number }> = {};
  const byAccount: Record<string, { income: number; expense: number; balance: number }> = {};

  filtered.forEach((t) => {
    const cat = t.category || "Sin categoría";
    if (!byCategory[cat]) byCategory[cat] = { income: 0, expense: 0 };
    if (t.type === "income") byCategory[cat].income += t.amount;
    else byCategory[cat].expense += Math.abs(t.amount);

    const acc = t.account || "Sin cuenta";
    if (!byAccount[acc]) byAccount[acc] = { income: 0, expense: 0, balance: 0 };
    if (t.type === "income") byAccount[acc].income += t.amount;
    else byAccount[acc].expense += Math.abs(t.amount);
  });

  Object.keys(byAccount).forEach((acc) => {
    byAccount[acc].balance = byAccount[acc].income - byAccount[acc].expense;
  });

  return {
    period: { start: startDate, end: endDate },
    transactions: filtered,
    accounts,
    totals,
    byCategory,
    byAccount,
  };
}

function formatCurrency(amount: number, currency = "EUR"): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

function generateTableHeader(columns: string[]): string[] {
  return columns.map((c) => ({ text: c, style: "tableHeader", fillColor: "#1e293b", color: "white" }));
}

function generateTableBody(rows: (string | number)[][], styles: string[] = []): { columns: { text: string; style: string }[] }[] {
  return rows.map((row, rowIdx) => ({
    columns: row.map((cell, colIdx) => ({
      text: String(cell),
      style: styles[colIdx] || (rowIdx % 2 === 0 ? "tableRowEven" : "tableRowOdd"),
    })),
  }));
}

export async function generateMonthlyReportPDF(
  transactions: Transaction[],
  accounts: Account[],
  options: { month?: Date; companyName?: string; logo?: string } = {}
): Promise<Blob> {
  const month = options.month || subMonths(new Date(), 1);
  const startDate = startOfMonth(month);
  const endDate = endOfMonth(month);

  const data = calculateReportData(transactions, accounts, startDate, endDate);

  const periodLabel = format(month, "MMMM yyyy", { locale: es });
  const generatedAt = format(new Date(), "dd/MM/yyyy HH:mm", { locale: es });

  const docDefinition = {
    pageSize: "A4",
    pageMargins: [40, 60, 40, 60],
    defaultStyle: { font: "Roboto", fontSize: 10 },
    styles: {
      title: { fontSize: 24, bold: true, color: "#1e293b", margin: [0, 0, 0, 8] },
      subtitle: { fontSize: 14, color: "#64748b", margin: [0, 0, 0, 16] },
      sectionHeader: { fontSize: 14, bold: true, color: "#1e293b", margin: [0, 16, 0, 8] },
      tableHeader: { bold: true, fontSize: 9, alignment: "center" },
      tableRowEven: { fontSize: 9, fillColor: "#f8fafc" },
      tableRowOdd: { fontSize: 9 },
      totalRow: { bold: true, fontSize: 9, fillColor: "#e2e8f0" },
      footer: { fontSize: 8, color: "#94a3b8", alignment: "center", margin: [0, 20, 0, 0] },
      highlightPositive: { color: "#16a34a" },
      highlightNegative: { color: "#dc2626" },
    },
    content: [
      // Header
      {
        columns: [
          {
            stack: [
              options.logo
                ? { image: options.logo, width: 60, margin: [0, 0, 12, 0] }
                : { text: "📊", fontSize: 28 },
              { text: options.companyName || "Cap Finanzas", style: "title" },
              { text: `Informe mensual — ${periodLabel}`, style: "subtitle" },
            ],
          },
          {
            stack: [
              { text: `Generado: ${generatedAt}`, style: "subtitle", alignment: "right" },
              { text: `Período: ${format(startDate, "dd/MM/yyyy", { locale: es })} - ${format(endDate, "dd/MM/yyyy", { locale: es })}`, style: "subtitle", alignment: "right" },
            ],
            width: "*",
          },
        ],
        columnGap: 20,
      },

      // Resumen ejecutivo
      { text: "Resumen ejecutivo", style: "sectionHeader" },
      {
        table: {
          widths: ["*", "*", "*"],
          body: [
            generateTableHeader(["Concepto", "Importe", "% del total"]),
            ...generateTableBody([
              ["Ingresos totales", formatCurrency(data.totals.income), "100%"],
              ["Gastos totales", formatCurrency(data.totals.expense), `${data.totals.income > 0 ? Math.round((data.totals.expense / data.totals.income) * 100) : 0}%`],
              [{ text: "Balance neto", style: "totalRow" }, { text: formatCurrency(data.totals.balance), style: "totalRow" }, { text: data.totals.balance >= 0 ? "✓ Positivo" : "⚠ Negativo", style: "totalRow" }],
            ]),
          ],
        },
        layout: "lightHorizontalLines",
        margin: [0, 0, 0, 16],
      },

      // Cuentas
      { text: "Saldos por cuenta", style: "sectionHeader" },
      {
        table: {
          widths: ["*", "*", "*", "*"],
          body: [
            generateTableHeader(["Cuenta", "Ingresos", "Gastos", "Saldo neto"]),
            ...Object.entries(data.byAccount).map(([name, vals], idx) => ({
              columns: [
                { text: name, style: idx % 2 === 0 ? "tableRowEven" : "tableRowOdd" },
                { text: formatCurrency(vals.income), style: { ...(idx % 2 === 0 ? "tableRowEven" : "tableRowOdd"), ...styles.highlightPositive }, alignment: "right" },
                { text: formatCurrency(vals.expense), style: { ...(idx % 2 === 0 ? "tableRowEven" : "tableRowOdd"), ...styles.highlightNegative }, alignment: "right" },
                { text: formatCurrency(vals.balance), style: { ...(idx % 2 === 0 ? "tableRowEven" : "tableRowOdd"), bold: true }, alignment: "right" },
              ],
            })),
          ],
        },
        layout: "lightHorizontalLines",
        margin: [0, 0, 0, 16],
      },

      // Por categoría
      { text: "Desglose por categoría", style: "sectionHeader" },
      {
        table: {
          widths: ["*", "*", "*", "*"],
          body: [
            generateTableHeader(["Categoría", "Ingresos", "Gastos", "Netos"]),
            ...Object.entries(data.byCategory)
              .sort((a, b) => b[1].expense - a[1].expense)
              .map(([name, vals], idx) => ({
                columns: [
                  { text: name, style: idx % 2 === 0 ? "tableRowEven" : "tableRowOdd" },
                  { text: formatCurrency(vals.income), style: [idx % 2 === 0 ? "tableRowEven" : "tableRowOdd", "highlightPositive"], alignment: "right" },
                  { text: formatCurrency(vals.expense), style: [idx % 2 === 0 ? "tableRowEven" : "tableRowOdd", "highlightNegative"], alignment: "right" },
                  { text: formatCurrency(vals.income - vals.expense), style: [idx % 2 === 0 ? "tableRowEven" : "tableRowOdd", "totalRow"], alignment: "right" },
                ],
              })),
          ],
        },
        layout: "lightHorizontalLines",
        margin: [0, 0, 0, 16],
      },

      // Transacciones recientes (top 20)
      { text: "Últimas transacciones (máx. 20)", style: "sectionHeader" },
      {
        table: {
          widths: ["auto", "*", "auto", "auto", "auto"],
          body: [
            generateTableHeader(["Fecha", "Descripción", "Categoría", "Tipo", "Importe"]),
            ...data.transactions
              .slice(-20)
              .reverse()
              .map((t, idx) => ({
                columns: [
                  { text: format(parseISO(t.date), "dd/MM", { locale: es }), style: idx % 2 === 0 ? "tableRowEven" : "tableRowOdd" },
                  { text: t.description, style: idx % 2 === 0 ? "tableRowEven" : "tableRowOdd" },
                  { text: t.category, style: idx % 2 === 0 ? "tableRowEven" : "tableRowOdd", fontSize: 8 },
                  { text: t.type === "income" ? "↑ Ingreso" : "↓ Gasto", style: [idx % 2 === 0 ? "tableRowEven" : "tableRowOdd", t.type === "income" ? "highlightPositive" : "highlightNegative"], fontSize: 8 },
                  { text: formatCurrency(t.amount), style: [idx % 2 === 0 ? "tableRowEven" : "tableRowOdd", "highlightPositive"], alignment: "right" },
                ],
              })),
          ],
        },
        layout: "lightHorizontalLines",
        margin: [0, 0, 0, 16],
      },

      // Footer
      {
        columns: [
          { text: "Generado automáticamente por Cap Finanzas", style: "footer" },
          { text: "capfinanzas.com", style: ["footer", { alignment: "right" }] },
        ],
      },
    ],
  };

  return new Promise((resolve) => {
    const pdfDoc = pdfMake.createPdf(docDefinition);
    pdfDoc.getBlob((blob: Blob) => resolve(blob));
  });
}

export function downloadMonthlyReportPDF(
  transactions: Transaction[],
  accounts: Account[],
  options: { month?: Date; companyName?: string; filename?: string } = {}
) {
  const month = options.month || subMonths(new Date(), 1);
  const filename = options.filename || `informe-mensual-${format(month, "yyyy-MM", { locale: es })}.pdf`;

  generateMonthlyReportPDF(transactions, accounts, options).then((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
}