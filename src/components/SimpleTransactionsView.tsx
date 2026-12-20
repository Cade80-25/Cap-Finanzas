import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Plus, TrendingUp, TrendingDown, Trash2, Pencil, Calendar, Tag, AlertTriangle, QrCode, Download, FileSpreadsheet, FileText, Calculator, StickyNote, Search, SlidersHorizontal, FilterX, RotateCcw, Wallet, Upload } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useJournalTransactions, type JournalTransaction } from "@/hooks/useJournalTransactions";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSimpleAccountingData } from "@/hooks/useSimpleAccountingData";
import { useCategories } from "@/hooks/useCategories";
import { CategoryIcon } from "@/components/CategoryIcon";
import { useSections } from "@/hooks/useSections";
import { CategorySelector } from "@/components/CategorySelector";
import { suggestCategory } from "@/hooks/useAutoCategory";
import { toast } from "sonner";
import QRReceiptScanner from "@/components/QRReceiptScanner";
import { exportToCSV, exportToExcel, exportToPDF, type ExportTransaction } from "@/lib/export-transactions";
import { importFromCSV, importFromExcel, type ImportedTransaction } from "@/lib/import-transactions";
import { parseFlexibleNumber } from "@/lib/parse-flexible-number";
import { repairMojibake } from "@/lib/repairMojibake";
import { FullCalculator } from "@/components/FullCalculator";
import { QuickExpenseDialog } from "@/components/FloatingQuickExpense";
import { QuickIncomeDialog } from "@/components/QuickIncomeDialog";
import { StatCard } from "@/components/StatCard";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface EditingTransaction {
  id: number;
  type: "income" | "expense";
  amount: number;
  description: string;
  category: string;
  subcategory?: string;
  date: string;
  price?: number;
  quantity?: number;
  creditor?: string;
  notes?: string;
  calcExpression?: string;
  customField1?: string;
  customField2?: boolean;
  customField3?: string;
  section?: string;
}

interface QRPrefillData {
  amount?: number;
  date?: string;
  description?: string;
  type?: "income" | "expense";
}

interface SimpleTransactionFormProps {
  onClose: () => void;
  defaultType?: "income" | "expense";
  editing?: EditingTransaction | null;
  qrPrefill?: QRPrefillData | null;
  allTransactions?: JournalTransaction[];
}

function SimpleTransactionForm({ onClose, defaultType = "expense", editing, qrPrefill, allTransactions = [] }: SimpleTransactionFormProps) {
  const { transactions, setTransactions } = useJournalTransactions();
  const { getCategoryById } = useCategories();
  const [type, setType] = useState<"income" | "expense">(editing?.type ?? qrPrefill?.type ?? defaultType);
  const [amount, setAmount] = useState(editing ? String(editing.amount) : qrPrefill?.amount ? String(qrPrefill.amount) : "");
  const [useCalculator, setUseCalculator] = useState(!!(editing?.quantity && editing.quantity > 1));
  const [price, setPrice] = useState(editing?.price ? String(editing.price) : "");
  const [quantity, setQuantity] = useState(editing?.quantity ? String(editing.quantity) : "1");
  const [description, setDescription] = useState(editing?.description ?? qrPrefill?.description ?? "");
  const [category, setCategory] = useState(editing?.category ?? "");
  const [subcategory, setSubcategory] = useState(editing?.subcategory ?? "");
  const [date, setDate] = useState(editing?.date ?? qrPrefill?.date ?? new Date().toISOString().split("T")[0]);
  const [creditor, setCreditor] = useState(editing?.creditor ?? qrPrefill?.description ?? "");
  const [notes, setNotes] = useState(editing?.notes ?? "");
  const [calcExpression, setCalcExpression] = useState<string>(editing?.calcExpression ?? "");
  const [customField1, setCustomField1] = useState(editing?.customField1 ?? "");
  const [customField2, setCustomField2] = useState(editing?.customField2 ?? false);
  const [customField3, setCustomField3] = useState(editing?.customField3 ?? "");
  const [section, setSection] = useState(editing?.section ?? "none");

  const { sections } = useSections();

  const sum = useMemo(() => {
    if (useCalculator) {
      const p = parseFlexibleNumber(price);
      const q = parseFlexibleNumber(quantity, 1);
      return p * q;
    }
    return parseFlexibleNumber(amount);
  }, [useCalculator, price, quantity, amount]);

  const handleQRScanned = useCallback((data: { amount?: number; date?: string; description?: string; type?: "income" | "expense" }) => {
    if (data.amount) setAmount(String(data.amount));
    if (data.date) {
      const parts = data.date.split(/[-/]/);
      if (parts.length === 3) {
        const [d, m, y] = parts;
        const year = y.length === 2 ? `20${y}` : y;
        setDate(`${year}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`);
      }
    }
    if (data.description) setDescription(data.description);
    if (data.type) setType(data.type);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sum <= 0) {
      toast.error("Ingresa un precio válido");
      return;
    }
    if (!category) {
      toast.error("Selecciona una categoría");
      return;
    }

    const cat = getCategoryById(category);
    const label = cat?.label || category;
    const parsedPrice = parseFlexibleNumber(price);
    const parsedQuantity = parseFlexibleNumber(quantity, 1);

    if (editing) {
      setTransactions(transactions.map(tx =>
        tx.id === editing.id
          ? {
              ...tx, date, account: category, subcategory: subcategory || undefined,
              description: description || label,
              debit: type === "expense" ? sum : 0,
              credit: type === "income" ? sum : 0,
              price: parsedPrice && parsedPrice > 0 ? parsedPrice : undefined,
              quantity: parsedQuantity && parsedQuantity !== 1 ? parsedQuantity : undefined,
              creditor: creditor || undefined,
              notes: notes || undefined,
              calcExpression: calcExpression || undefined,
              customField1: customField1 || undefined,
              customField2: customField2 || undefined,
              customField3: customField3 || undefined,
              section: section === "none" ? undefined : section,
            }
          : tx
      ));
      toast.success("Movimiento actualizado");
    } else {
      const newTransaction = {
        id: Date.now(), date, account: category, subcategory: subcategory || undefined,
        description: description || label,
        debit: type === "expense" ? sum : 0,
        credit: type === "income" ? sum : 0,
        price: parsedPrice && parsedPrice > 0 ? parsedPrice : undefined,
        quantity: parsedQuantity && parsedQuantity !== 1 ? parsedQuantity : undefined,
        creditor: creditor || undefined,
        notes: notes || undefined,
        calcExpression: calcExpression || undefined,
        customField1: customField1 || undefined,
        customField2: customField2 || undefined,
        customField3: customField3 || undefined,
        section: section === "none" ? undefined : section,
      };
      setTransactions([...transactions, newTransaction]);
      toast.success(type === "income" ? "Ingreso registrado" : "Gasto registrado");
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Type selector */}
      <Tabs value={type} onValueChange={(v) => setType(v as "income" | "expense")}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="income" className="gap-2">
            <TrendingUp className="h-4 w-4" /> Ingreso
          </TabsTrigger>
          <TabsTrigger value="expense" className="gap-2">
            <TrendingDown className="h-4 w-4" /> Gasto
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Amount input */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Importe</Label>
          <Button type="button" variant="ghost" size="sm" className="text-xs gap-1 h-6"
            onClick={() => {
              if (!useCalculator && sum > 0) {
                setPrice(String(sum));
                setQuantity("1");
              }
              if (useCalculator) {
                setAmount(String(sum));
              }
              setUseCalculator(!useCalculator);
            }}>
            <Calculator className="h-3 w-3" />
            {useCalculator ? "Ingreso directo" : "Usar calculadora"}
          </Button>
        </div>

        {useCalculator ? (
          <FullCalculator
            initialValue={amount || (price ? String(parseFlexibleNumber(price) * parseFlexibleNumber(quantity, 1)) : "")}
            onChange={(v) => {
              setPrice(String(v));
              setQuantity("1");
              setAmount(String(v));
            }}
            onApply={(v, expr) => {
              setAmount(String(v));
              setPrice(String(v));
              setQuantity("1");
              setCalcExpression(expr || "");
              setUseCalculator(false);
              toast.success(
                expr ? `Importe aplicado: ${expr}` : `Importe aplicado: $${v.toFixed(2)}`
              );
            }}
            applyLabel="Usar este importe"
          />
        ) : (
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
            <Input
              type="text" inputMode="decimal" autoComplete="off"
              value={amount}
              onChange={e => { setAmount(e.target.value); if (calcExpression) setCalcExpression(""); }}
              placeholder="0.00" className="pl-7 text-lg font-semibold h-12" autoFocus
            />
          </div>
        )}
        {!useCalculator && (
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">Precio unitario (opcional)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                <Input type="text" inputMode="decimal" value={price}
                  onChange={e => setPrice(e.target.value)} placeholder="0.00" className="pl-7" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Cantidad (opcional)</Label>
              <Input type="text" inputMode="decimal" value={quantity}
                onChange={e => setQuantity(e.target.value)} placeholder="1" />
            </div>
            {price && quantity && parseFlexibleNumber(price) > 0 && parseFlexibleNumber(quantity, 1) > 0 && (
              <Button type="button" variant="outline" size="sm" className="col-span-2"
                onClick={() => setAmount(String(parseFlexibleNumber(price) * parseFlexibleNumber(quantity, 1)))}>
                Calcular importe ({(parseFlexibleNumber(price) * parseFlexibleNumber(quantity, 1)).toFixed(2)})
              </Button>
            )}
          </div>
        )}
        {calcExpression && (
          <p className="text-xs text-muted-foreground">
            Cálculo guardado: <span className="font-mono">{calcExpression}</span>
            <button
              type="button"
              className="ml-2 underline hover:text-foreground"
              onClick={() => setCalcExpression("")}
            >
              quitar
            </button>
          </p>
        )}
      </div>

      {/* Category with subcategory support */}
      <CategorySelector
        type={type}
        value={category}
        subcategoryValue={subcategory}
        onSelect={(catId, subId) => { setCategory(catId); setSubcategory(subId || ""); }}
      />

      {/* Acreedor / Pagador (reemplaza descripción) */}
      <div className="space-y-2">
        <Label htmlFor="creditor">Acreedor / Pagador</Label>
        <Input
          id="creditor"
          value={creditor}
          onChange={e => {
            setCreditor(e.target.value);
            setDescription(e.target.value);
            if (!category || !editing) {
              const suggested = suggestCategory(e.target.value);
              if (suggested) setCategory(suggested);
            }
          }}
          placeholder="Ej: Juan Pérez, Empresa X, Almuerzo con cliente"
          list="desc-suggestions"
        />
        <datalist id="desc-suggestions">
          {Array.from(new Set(transactions.map(t => t.description))).slice(0, 50).map(d => (
            <option key={d} value={d} />
          ))}
        </datalist>
      </div>

      {/* Anotaciones */}
      <div className="space-y-2">
        <Label htmlFor="notes">
          <StickyNote className="h-3.5 w-3.5 inline mr-1" />
          Anotaciones
        </Label>
        <Textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notas adicionales..." rows={2} />
      </div>

      {/* Campos personalizados */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="customField1">Campo personalizado 1</Label>
          <Input
            id="customField1"
            value={customField1}
            onChange={e => setCustomField1(e.target.value)}
            placeholder="Texto libre..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="customField3">Campo personalizado 3</Label>
          <Input
            id="customField3"
            value={customField3}
            onChange={e => setCustomField3(e.target.value)}
            placeholder="Texto libre..."
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="customField2"
          checked={customField2}
          onCheckedChange={(checked) => setCustomField2(checked === true)}
        />
        <Label htmlFor="customField2" className="cursor-pointer">
          Campo personalizado 2
        </Label>
      </div>

      {/* Sección */}
      <div className="space-y-2">
        <Label htmlFor="section">Sección</Label>
        <Select value={section} onValueChange={setSection}>
          <SelectTrigger id="section">
            <SelectValue placeholder="Sin sección" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Sin sección</SelectItem>
            {sections.map(s => (
              <SelectItem key={s.id} value={s.id}>
                <span className="inline-flex items-center gap-1.5">
                  <CategoryIcon icon={s.icon} className="h-3.5 w-3.5" />
                  {s.label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Date */}
      <div className="space-y-2">
        <Label htmlFor="date">Fecha</Label>
        <Input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} />
      </div>

      {/* QR Scanner */}
      <div className="flex items-center gap-2">
        <QRReceiptScanner onDataScanned={handleQRScanned} triggerVariant="outline" triggerSize="sm" />
        <span className="text-xs text-muted-foreground">Escanear recibo QR</span>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
        <Button type="submit" className={type === "income" ? "bg-success hover:bg-success/90" : ""}>
          {editing ? "Guardar Cambios" : type === "income" ? "Agregar Ingreso" : "Agregar Gasto"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function SimpleTransactionsView() {
  const { transactions, setTransactions } = useJournalTransactions();
  const { totals } = useSimpleAccountingData();
  const { getCategoryById, incomeCategories, expenseCategories } = useCategories();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [quickExpenseOpen, setQuickExpenseOpen] = useState(false);
  const [quickIncomeOpen, setQuickIncomeOpen] = useState(false);
  const [defaultType, setDefaultType] = useState<"income" | "expense">("expense");
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");
  const [search, setSearch] = useState("");
  const [groupBy, setGroupBy] = useLocalStorage<"none" | "day" | "month" | "year">(`simple-tx-groupBy:${filter}`, "none");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [subcategoryFilter, setSubcategoryFilter] = useState<string | null>(null);
  const [editingTx, setEditingTx] = useState<EditingTransaction | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [previousPreferences, setPreviousPreferences] = useState<{ groupBy: "none" | "day" | "month" | "year"; sortBy: "date-desc" | "date-asc" | "amount-desc" | "amount-asc" | "net-desc" | "net-asc" } | null>(null);
  const [resetAnnouncement, setResetAnnouncement] = useState("");
  const [qrPrefill, setQrPrefill] = useState<QRPrefillData | null>(null);
  // Filtros avanzados
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useLocalStorage<"date-desc" | "date-asc" | "amount-desc" | "amount-asc" | "net-desc" | "net-asc">(`simple-tx-sortBy:${filter}`, "date-desc");

  // Mes seleccionado (default: mes actual; cambia automáticamente al pasar el mes real)
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const [selectedMonth, setSelectedMonth] = useState<string>(`${currentYear}-${String(currentMonth).padStart(2, "0")}`);

  // Filtro explícito por categoría/subcategoría
  const [catFilterExplicit, setCatFilterExplicit] = useState<string>("none");
  const [subFilterExplicit, setSubFilterExplicit] = useState<string>("none");

  const hasCustomPreferences = groupBy !== "none" || sortBy !== "date-desc";

  const handleResetPreferences = () => {
    setPreviousPreferences({ groupBy, sortBy });
    setConfirmResetOpen(true);
  };

  const confirmResetPreferences = () => {
    setGroupBy("none");
    setSortBy("date-desc");
    setConfirmResetOpen(false);
    // Reset then set, so screen readers re-announce even on repeated resets
    setResetAnnouncement("");
    setTimeout(() => {
      setResetAnnouncement(
        "Preferencias restablecidas. Hay una notificación con la opción Deshacer disponible durante unos segundos."
      );
    }, 50);
    toast.success("Preferencias restablecidas", {
      action: {
        label: "Deshacer",
        onClick: () => {
          if (previousPreferences) {
            setGroupBy(previousPreferences.groupBy);
            setSortBy(previousPreferences.sortBy);
            toast.success("Preferencias recuperadas");
            setResetAnnouncement("");
            setTimeout(() => {
              setResetAnnouncement("Preferencias recuperadas a los valores anteriores.");
            }, 50);
          }
        },
      },
    });
  };

  const amountRangeInvalid = useMemo(() => {
    const min = parseFlexibleNumber(minAmount, 0);
    const max = parseFlexibleNumber(maxAmount, 0);
    return min > 0 && max > 0 && min > max;
  }, [minAmount, maxAmount]);

  const handleDelete = (id: number) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    toast.success("Movimiento eliminado");
  };

  const handleClearAll = () => {
    setTransactions([]);
    setConfirmClearOpen(false);
    toast.success("Todos los movimientos han sido eliminados");
  };

  const openDialog = (type: "income" | "expense") => {
    setEditingTx(null);
    setQrPrefill(null);
    setDefaultType(type);
    setDialogOpen(true);
  };

  const openEditDialog = (tx: EditingTransaction) => {
    setEditingTx(tx);
    setDefaultType(tx.type);
    setDialogOpen(true);
  };

  const allTransactions = useMemo(() =>
    transactions
      .map(tx => ({
        id: tx.id, date: tx.date, description: tx.description,
        category: tx.account, subcategory: tx.subcategory,
        type: tx.credit > 0 ? "income" as const : "expense" as const,
        amount: tx.credit > 0 ? tx.credit : tx.debit,
        price: tx.price, quantity: tx.quantity,
        creditor: tx.creditor, notes: tx.notes,
        calcExpression: tx.calcExpression,
      }))
      .sort((a, b) => b.date.localeCompare(a.date)),
    [transactions]
  );

  const getCategoryLabel = useCallback((categoryId: string, subcategoryId?: string) => {
    const cat = getCategoryById(categoryId);
    if (cat) {
      const sub = subcategoryId ? cat.subcategories.find(s => s.id === subcategoryId) : null;
      const rawLabel = sub ? `${cat.label} > ${sub.label}` : cat.label;
      return {
        label: repairMojibake(rawLabel),
        icon: cat.icon,
        id: sub ? sub.id : cat.id,
      };
    }
    return { label: repairMojibake(categoryId), icon: "📁", id: categoryId };
  }, [getCategoryById]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const min = parseFlexibleNumber(minAmount, 0);
    const max = parseFlexibleNumber(maxAmount, 0);
    
    // Mes seleccionado: si hay un mes elegido y NO hay rango manual, usamos ese mes
    let from = dateFrom ? dateFrom : null;
    let to = dateTo ? dateTo : null;
    if (!dateFrom && !dateTo && selectedMonth) {
      const [year, month] = selectedMonth.split("-").map(Number);
      from = `${year}-${String(month).padStart(2, "0")}-01`;
      const lastDay = new Date(year, month, 0).getDate(); // month is 1-indexed here
      to = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    }

    const result = allTransactions.filter(t => {
      if (filter !== "all" && t.type !== filter) return false;
      // Filtro explícito por categoría/subcategoría
      if (catFilterExplicit !== "none" && t.category !== catFilterExplicit) return false;
      if (subFilterExplicit !== "none" && t.subcategory !== subFilterExplicit) return false;
      // Filtros legacy (quick filters)
      if (categoryFilter && t.category !== categoryFilter) return false;
      if (subcategoryFilter && t.subcategory !== subcategoryFilter) return false;
      if (!amountRangeInvalid && min > 0 && t.amount < min) return false;
      if (!amountRangeInvalid && max > 0 && t.amount > max) return false;
      if (from && t.date < from) return false;
      if (to && t.date > to) return false;
      if (!q) return true;
      const cat = getCategoryLabel(t.category, t.subcategory);
      const haystack = [
        t.description, t.creditor, t.notes, t.date, t.calcExpression,
        cat.label, String(t.amount), String(t.price ?? ""), String(t.quantity ?? ""),
      ].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(q);
    });
    return [...result].sort((a, b) => {
      switch (sortBy) {
        case "date-asc": return a.date.localeCompare(b.date);
        case "amount-desc": return b.amount - a.amount;
        case "amount-asc": return a.amount - b.amount;
        case "date-desc":
        default: return b.date.localeCompare(a.date);
      }
    });
  }, [allTransactions, filter, search, getCategoryLabel, categoryFilter, subcategoryFilter, catFilterExplicit, subFilterExplicit, minAmount, maxAmount, dateFrom, dateTo, selectedMonth, sortBy, amountRangeInvalid]);

  // Quick-filter suggestions: top categories/subcategories + recent keywords
  const quickFilters = useMemo(() => {
    const catCount = new Map<string, number>();
    const subCount = new Map<string, { catId: string; subId: string; count: number }>();
    const wordCount = new Map<string, number>();
    for (const t of allTransactions) {
      catCount.set(t.category, (catCount.get(t.category) ?? 0) + 1);
      if (t.subcategory) {
        const key = `${t.category}::${t.subcategory}`;
        const prev = subCount.get(key);
        subCount.set(key, { catId: t.category, subId: t.subcategory, count: (prev?.count ?? 0) + 1 });
      }
      const text = `${t.creditor ?? ""} ${t.description ?? ""}`.toLowerCase();
      for (const w of text.split(/\s+/)) {
        const word = w.replace(/[^\p{L}\p{N}]/gu, "");
        if (word.length >= 4) wordCount.set(word, (wordCount.get(word) ?? 0) + 1);
      }
    }
    const topCats = Array.from(catCount.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => id);
    const topSubs = Array.from(subCount.values()).sort((a, b) => b.count - a.count).slice(0, 5);
    const topWords = Array.from(wordCount.entries()).filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([w]) => w);
    return { topCats, topSubs, topWords };
  }, [allTransactions]);

  // Build regex for highlighting search matches
  const highlightRegex = useMemo(() => {
    const q = search.trim();
    if (!q) return null;
    try {
      return new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    } catch {
      return null;
    }
  }, [search]);

  const renderHighlighted = useCallback((text: string | undefined | null) => {
    if (!text) return text ?? "";
    if (!highlightRegex) return text;
    const parts = text.split(highlightRegex);
    return parts.map((p, i) =>
      i % 2 === 1 ? (
        <mark key={i} className="bg-primary/30 text-foreground rounded px-0.5">{p}</mark>
      ) : (
        <span key={i}>{p}</span>
      )
    );
  }, [highlightRegex]);

  const incomeTransactions = filteredTransactions.filter(t => t.type === "income");
  const expenseTransactions = filteredTransactions.filter(t => t.type === "expense");
  const totalFilteredIncome = incomeTransactions.reduce((s, t) => s + t.amount, 0);
  const totalFilteredExpense = expenseTransactions.reduce((s, t) => s + t.amount, 0);

  const groupedTransactions = useMemo(() => {
    if (groupBy === "none") return null;
    const groups = new Map<string, typeof filteredTransactions>();
    const fmt = (d: string) => {
      const [y, m, day] = d.split("-");
      if (groupBy === "year") return y;
      if (groupBy === "month") return `${y}-${m}`;
      return `${y}-${m}-${day}`;
    };
    const labelFmt = (key: string) => {
      if (groupBy === "year") return key;
      if (groupBy === "month") {
        const [y, m] = key.split("-");
        const date = new Date(Number(y), Number(m) - 1, 1);
        return date.toLocaleDateString("es", { month: "long", year: "numeric" });
      }
      const [y, m, d] = key.split("-");
      return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    };
    for (const t of filteredTransactions) {
      const k = fmt(t.date);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k)!.push(t);
    }
    return Array.from(groups.entries())
      .map(([key, items]) => ({
        key,
        label: labelFmt(key),
        items,
        income: items.filter(i => i.type === "income").reduce((s, i) => s + i.amount, 0),
        expense: items.filter(i => i.type === "expense").reduce((s, i) => s + i.amount, 0),
      }))
      .sort((a, b) => {
        if (sortBy === "net-desc") return (b.income - b.expense) - (a.income - a.expense);
        if (sortBy === "net-asc") return (a.income - a.expense) - (b.income - b.expense);
        if (sortBy === "amount-desc") return (b.income + b.expense) - (a.income + a.expense);
        if (sortBy === "amount-asc") return (a.income + a.expense) - (b.income + b.expense);
        return sortBy === "date-asc" ? a.key.localeCompare(b.key) : b.key.localeCompare(a.key);
      });
  }, [filteredTransactions, groupBy, sortBy]);

  const exportData = (): ExportTransaction[] => allTransactions.map(t => ({
    fecha: t.date,
    descripcion: repairMojibake(t.description),
    categoria: getCategoryLabel(t.category, t.subcategory).label,
    tipo: t.type === "income" ? "Ingreso" : "Gasto",
    monto: t.type === "income" ? t.amount : -t.amount,
    precioUnitario: t.price,
    cantidad: t.quantity,
    precioTotal: t.amount,
  }));

  const fileInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "n" || e.key === "N") { e.preventDefault(); setDialogOpen(true); }
      if (e.key === "/") { e.preventDefault(); const el = document.querySelector<HTMLInputElement>('[data-search-input]'); el?.focus(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      let rows: ImportedTransaction[] = [];
      if (file.name.toLowerCase().endsWith(".csv")) {
        const text = await file.text();
        rows = await importFromCSV(text);
      } else {
        const buf = await file.arrayBuffer();
        rows = await importFromExcel(buf);
      }
      if (rows.length === 0) { toast.error("No se encontraron movimientos válidos"); return; }
      const now = new Date().toISOString();
      const imported = rows.map((r, i) => ({
        id: `imp-${Date.now()}-${i}`,
        date: r.fecha || now.slice(0, 10),
        description: r.descripcion || "Importado",
        category: r.categoria || "otros",
        type: r.tipo,
        amount: Math.abs(r.monto),
        price: r.precioUnitario,
        quantity: r.cantidad,
        notes: r.notas,
        createdAt: now,
      }));
      setTransactions(prev => [...imported, ...prev] as unknown as JournalTransaction[]);
      toast.success(`Importados ${imported.length} movimientos`);
    } catch (err) {
      toast.error("Error al importar: " + (err as Error).message);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };
    return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Mis Movimientos</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Registra tus ingresos y gastos de forma detallada
          </p>
        </div>
        {transactions.length > 0 && (
          <div className="flex gap-2">
            <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleImportFile} />
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" /> Importar
            </Button>
            <Button variant="outline" size="sm" onClick={() => {
              const now = new Date();
              const ym = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;
              const monthTx = allTransactions.filter(t => t.date.startsWith(ym));
              const inc = monthTx.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
              const exp = monthTx.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
              localStorage.setItem(`cap-finanzas-cierre-${ym}`, JSON.stringify({ym,ingresos:inc,gastos:exp,balance:inc-exp,count:monthTx.length,closedAt:new Date().toISOString()}));
              toast.success(`Mes ${ym} cerrado: ingresos $${inc.toFixed(2)}, gastos $${exp.toFixed(2)}, balance $${(inc-exp).toFixed(2)}`);
            }}>
              📅 Cerrar mes
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" /> Exportar
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => { exportToCSV(exportData()); toast.success("Exportando CSV..."); }}>
                  <FileText className="h-4 w-4 mr-2" /> CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={async () => { await exportToExcel(exportData()); toast.success("Exportando Excel..."); }}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" /> Excel
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { exportToPDF(exportData()); toast.success("Generando PDF..."); }}>
                  <FileText className="h-4 w-4 mr-2" /> PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => setConfirmClearOpen(true)}>
              <Trash2 className="h-4 w-4 mr-2" /> Borrar Todo
            </Button>
          </div>
        )}
      </div>

      {/* Quick action cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="cursor-pointer hover:border-success/50 transition-colors group" onClick={() => openDialog("income")}>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center group-hover:bg-success/20 transition-colors">
              <TrendingUp className="h-6 w-6 text-success" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Agregar Ingreso</p>
              <p className="text-sm text-muted-foreground">Salario, ventas, etc.</p>
            </div>
            <Plus className="h-5 w-5 text-muted-foreground group-hover:text-success transition-colors" />
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:border-destructive/50 transition-colors group" onClick={() => openDialog("expense")}>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center group-hover:bg-destructive/20 transition-colors">
              <TrendingDown className="h-6 w-6 text-destructive" />
            </div>
            <div className="flex-1">
              <p className="font-semibold">Agregar Gasto</p>
              <p className="text-sm text-muted-foreground">Compras, servicios, etc.</p>
            </div>
            <Plus className="h-5 w-5 text-muted-foreground group-hover:text-destructive transition-colors" />
          </CardContent>
        </Card>
      </div>

      {/* Barra de acciones rápidas (un solo paso) */}
      <div className="flex flex-wrap gap-2">
        <Button variant="default" size="sm" onClick={() => setQuickIncomeOpen(true)}>
          <TrendingUp className="h-4 w-4 mr-1" />
          Ingreso Rápido
        </Button>
        <Button variant="default" size="sm" onClick={() => setQuickExpenseOpen(true)}>
          <TrendingDown className="h-4 w-4 mr-1" />
          Gasto Rápido
        </Button>
      </div>

      {/* QR Scanner Banner */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10 hover:border-primary/40 transition-colors">
        <CardContent className="flex items-center gap-4 p-4">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <QrCode className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm">Escanear Recibo con QR</p>
            <p className="text-xs text-muted-foreground">Apunta la cámara al código QR de tu factura</p>
          </div>
          <QRReceiptScanner
            onDataScanned={(data) => {
              setEditingTx(null);
              setDefaultType(data.type || "expense");
              setDialogOpen(true);
              setQrPrefill(data);
            }}
            triggerVariant="default" triggerSize="sm"
          />
        </CardContent>
      </Card>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Balance"
          value={`$${totals.balance.toFixed(2)}`}
          icon={Wallet}
          variant={totals.balance >= 0 ? "default" : "destructive"}
        />
        <StatCard
          title="Ingresos del Mes"
          value={`+$${totals.ingresosDelMes.toFixed(2)}`}
          icon={TrendingUp}
          variant="success"
        />
        <StatCard
          title="Gastos del Mes"
          value={`-$${totals.gastosDelMes.toFixed(2)}`}
          icon={TrendingDown}
          variant="destructive"
        />
      </div>

      {/* Transactions list with grouping */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle>Historial</CardTitle>
                <CardDescription>Todos tus movimientos</CardDescription>
              </div>
              <Tabs value={filter} onValueChange={v => setFilter(v as "all" | "income" | "expense")}>
                <TabsList>
                  <TabsTrigger value="all">Todos</TabsTrigger>
                  <TabsTrigger value="income">Ingresos</TabsTrigger>
                  <TabsTrigger value="expense">Gastos</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              {/* Selector de mes visible */}
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-full sm:w-[160px]" aria-label="Mes a visualizar">
                  <SelectValue placeholder="Mes actual" />
                </SelectTrigger>
                <SelectContent>
                  {(() => {
                    const months = [];
                    const now = new Date();
                    const curYear = now.getFullYear();
                    const curMonth = now.getMonth() + 1;
                    // Últimos 12 meses + próximos 3 meses
                    for (let i = -12; i <= 3; i++) {
                      let m = curMonth + i;
                      let y = curYear;
                      while (m < 1) { m += 12; y -= 1; }
                      while (m > 12) { m -= 12; y += 1; }
                      months.push({ value: `${y}-${String(m).padStart(2, "0")}`, label: new Date(y, m - 1).toLocaleDateString("es-ES", { month: "long", year: "numeric" }) });
                    }
                    return months.map(m => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ));
                  })()}
                </SelectContent>
              </Select>

              {/* Filtro de categoría visible */}
              <Select value={catFilterExplicit} onValueChange={v => { setCatFilterExplicit(v || "none"); setSubFilterExplicit("none"); }}>
                <SelectTrigger className="w-full sm:w-[160px]" aria-label="Filtrar por categoría">
                  <SelectValue placeholder="Todas las categorías" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Todas las categorías</SelectItem>
                  {incomeCategories.concat(expenseCategories).map(c => (
                    <SelectItem key={c.id} value={c.id}>
                      <span className="inline-flex items-center gap-2"><CategoryIcon id={c.id} icon={c.icon} className="h-3.5 w-3.5" /> {c.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Filtro de subcategoría visible */}
              {(catFilterExplicit !== "none" || subFilterExplicit !== "none") && (
                <Select value={subFilterExplicit} onValueChange={v => setSubFilterExplicit(v || "none")}>
                  <SelectTrigger className="w-full sm:w-[160px]" aria-label="Filtrar por subcategoría">
                    <SelectValue placeholder="Todas las subcategorías" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Todas las subcategorías</SelectItem>
                    {(() => {
                      const cat = incomeCategories.concat(expenseCategories).find(c => c.id === catFilterExplicit);
                      if (!cat) return [];
                      return cat.subcategories.map(s => (
                        <SelectItem key={s.id} value={s.id}>
                          <span className="inline-flex items-center gap-2"><CategoryIcon id={s.id} icon={s.icon || "📌"} className="h-3.5 w-3.5" /> {s.label}</span>
                        </SelectItem>
                      ));
                    })()}
                  </SelectContent>
                </Select>
              )}

              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por palabra, categoría, fecha, monto..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  data-search-input
                  className="pl-9"
                />
              </div>
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="icon" className="shrink-0 relative" aria-label="Filtros avanzados">
                      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                      {(minAmount || maxAmount || dateFrom || dateTo) && (
                        <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 p-4 space-y-4" align="end">
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase text-muted-foreground">Rango de Monto</Label>
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">Min $</span>
                          <Input
                            type="text" inputMode="decimal"
                            value={minAmount} onChange={e => setMinAmount(e.target.value)}
                            placeholder="0.00"
                            className={cn("pl-10 text-sm", amountRangeInvalid && "border-destructive focus-visible:ring-destructive")}
                          />
                        </div>
                        <span className="text-muted-foreground text-xs">a</span>
                        <div className="relative flex-1">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">Max $</span>
                          <Input
                            type="text" inputMode="decimal"
                            value={maxAmount} onChange={e => setMaxAmount(e.target.value)}
                            placeholder="0.00"
                            className={cn("pl-10 text-sm", amountRangeInvalid && "border-destructive focus-visible:ring-destructive")}
                          />
                        </div>
                      </div>
                      {amountRangeInvalid && (
                        <p className="text-xs text-destructive flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          El monto mínimo no puede ser mayor que el máximo
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold uppercase text-muted-foreground">Rango de Fechas</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="date"
                          value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                          className="text-sm flex-1"
                        />
                        <span className="text-muted-foreground text-xs">a</span>
                        <Input
                          type="date"
                          value={dateTo} onChange={e => setDateTo(e.target.value)}
                          className="text-sm flex-1"
                        />
                      </div>
                    </div>
                    {(minAmount || maxAmount || dateFrom || dateTo) && (
                      <Button
                        variant="ghost" size="sm" className="w-full text-destructive hover:text-destructive"
                        onClick={() => { setMinAmount(""); setMaxAmount(""); setDateFrom(""); setDateTo(""); }}
                      >
                        <FilterX className="h-4 w-4 mr-2" /> Limpiar filtros avanzados
                      </Button>
                    )}
                  </PopoverContent>
                </Popover>
                <Select value={groupBy} onValueChange={v => {
                  setGroupBy(v as "none" | "day" | "month" | "year");
                  if (v === "none" && (sortBy === "net-desc" || sortBy === "net-asc")) setSortBy("date-desc");
                }}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Agrupar por" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin agrupar</SelectItem>
                    <SelectItem value="day">Por día</SelectItem>
                    <SelectItem value="month">Por mes</SelectItem>
                    <SelectItem value="year">Por año</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={v => setSortBy(v as "date-desc" | "date-asc" | "amount-desc" | "amount-asc" | "net-desc" | "net-asc")}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Ordenar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date-desc">Fecha (más reciente)</SelectItem>
                    <SelectItem value="date-asc">Fecha (más antigua)</SelectItem>
                    <SelectItem value="amount-desc">Monto (mayor a menor)</SelectItem>
                    <SelectItem value="amount-asc">Monto (menor a mayor)</SelectItem>
                    {groupBy !== "none" && (
                      <>
                        <SelectItem value="net-desc">Saldo neto (mayor a menor)</SelectItem>
                        <SelectItem value="net-asc">Saldo neto (menor a mayor)</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                  title="Restablecer preferencias"
                  aria-label="Restablecer preferencias de filtros"
                  onClick={handleResetPreferences}
                  disabled={!hasCustomPreferences}
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Quick filters */}
            {(quickFilters.topCats.length > 0 || quickFilters.topWords.length > 0 || categoryFilter || subcategoryFilter) && (
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-xs text-muted-foreground mr-1">Filtros rápidos:</span>
                {(categoryFilter || subcategoryFilter || search) && (
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-destructive/10 border-destructive/40 text-destructive text-xs"
                    onClick={() => { setCategoryFilter(null); setSubcategoryFilter(null); setSearch(""); }}
                  >
                    ✕ Limpiar
                  </Badge>
                )}
                {quickFilters.topCats.map(catId => {
                  const c = getCategoryLabel(catId);
                  const active = categoryFilter === catId && !subcategoryFilter;
                  return (
                    <Badge
                      key={`cat-${catId}`}
                      variant={active ? "default" : "secondary"}
                      className="cursor-pointer text-xs"
                      onClick={() => { setSubcategoryFilter(null); setCategoryFilter(active ? null : catId); }}
                    >
                      <span className="inline-flex items-center gap-1"><CategoryIcon id={c.id} icon={c.icon} className="h-3 w-3" /> {c.label}</span>
                    </Badge>
                  );
                })}
                {quickFilters.topSubs.map(({ catId, subId }) => {
                  const c = getCategoryLabel(catId, subId);
                  const active = subcategoryFilter === subId;
                  return (
                    <Badge
                      key={`sub-${catId}-${subId}`}
                      variant={active ? "default" : "outline"}
                      className="cursor-pointer text-xs"
                      onClick={() => { setCategoryFilter(active ? null : catId); setSubcategoryFilter(active ? null : subId); }}
                    >
                      <span className="inline-flex items-center gap-1"><CategoryIcon id={c.id} icon={c.icon} className="h-3 w-3" /> {c.label}</span>
                    </Badge>
                  );
                })}
                {quickFilters.topWords.map(w => (
                  <Badge
                    key={`w-${w}`}
                    variant={search.toLowerCase() === w ? "default" : "outline"}
                    className="cursor-pointer text-xs"
                    onClick={() => setSearch(search.toLowerCase() === w ? "" : w)}
                  >
                    #{w}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length > 0 ? (
            <div className="space-y-2">
              {filter === "all" && (
                <div className="flex items-center justify-between text-sm p-2 rounded-md bg-muted/50 mb-3 flex-wrap gap-2">
                  <span className="text-success font-medium">Ingresos: ${totalFilteredIncome.toFixed(2)}</span>
                  <span className="text-destructive font-medium">Gastos: ${totalFilteredExpense.toFixed(2)}</span>
                  <span className={cn("font-bold", totalFilteredIncome - totalFilteredExpense >= 0 ? "text-success" : "text-destructive")}>
                    Neto: ${(totalFilteredIncome - totalFilteredExpense).toFixed(2)}
                  </span>
                </div>
              )}

              {(() => {
                const renderRow = (tx: typeof filteredTransactions[number]) => {
                  const cat = getCategoryLabel(tx.category, tx.subcategory);
                  const hasUnitInfo = tx.price != null || (tx.quantity != null && tx.quantity !== 1);
                  return (
                    <div key={tx.id} className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center shrink-0"><CategoryIcon id={cat.id} icon={cat.icon} className="h-5 w-5" /></div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{renderHighlighted(tx.description)}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                          <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{renderHighlighted(tx.date)}</span>
                          <span className="inline-flex items-center gap-1"><Tag className="h-3 w-3" />{renderHighlighted(cat.label)}</span>
                          {tx.quantity && tx.quantity !== 1 && (<span className="text-primary">×{tx.quantity}</span>)}
                          {tx.creditor && (<span className="text-muted-foreground">• {renderHighlighted(tx.creditor)}</span>)}
                        </div>
                        {tx.notes && (<p className="text-xs text-muted-foreground mt-0.5 truncate italic">📝 {renderHighlighted(tx.notes)}</p>)}
                        {tx.calcExpression && (
                          <p className="text-[11px] text-muted-foreground mt-0.5 truncate font-mono" title={tx.calcExpression}>
                            🧮 {renderHighlighted(tx.calcExpression)}
                          </p>
                        )}
                        {hasUnitInfo && (
                          <p className="text-[11px] text-muted-foreground mt-0.5 tabular-nums font-medium">
                            {tx.price != null ? `P. unit.: $${tx.price.toFixed(2)}` : ''}{tx.price != null && tx.quantity && tx.quantity !== 1 ? ' × ' : ''}{tx.quantity && tx.quantity !== 1 ? `${tx.quantity}` : ''}{tx.price != null && tx.quantity && tx.quantity !== 1 ? ` = $${(tx.price * tx.quantity).toFixed(2)} (P. total)` : (tx.price != null ? ` (P. total: $${tx.amount.toFixed(2)})` : '')}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`font-bold ${tx.type === "income" ? "text-success" : "text-destructive"}`}>
                          {tx.type === "income" ? "+" : "-"}${tx.amount.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary"
                          aria-label={`Editar transacción: ${tx.description}`}
                          onClick={e => { e.stopPropagation(); openEditDialog(tx); }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          aria-label={`Eliminar transacción: ${tx.description}`}
                          onClick={e => { e.stopPropagation(); handleDelete(tx.id); }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                };

                if (groupedTransactions) {
                  return groupedTransactions.map(group => (
                    <div key={group.key} className="space-y-2">
                      <div className="flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur py-1.5 px-2 rounded border-l-4 border-primary mt-3">
                        <h3 className="font-semibold capitalize text-sm">{group.label}</h3>
                        <div className="flex gap-3 text-xs">
                          {group.income > 0 && <span className="text-success">+${group.income.toFixed(2)}</span>}
                          {group.expense > 0 && <span className="text-destructive">-${group.expense.toFixed(2)}</span>}
                        </div>
                      </div>
                      {group.items.map(renderRow)}
                    </div>
                  ));
                }
                return filteredTransactions.map(renderRow);
              })()}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <p className="mb-2">{search ? "No se encontraron resultados" : "No hay movimientos registrados"}</p>
              <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-4 w-4 mr-2" /> Importar CSV/Excel
              </Button>
              <p className="text-sm">{search ? "Prueba con otros términos de búsqueda" : "Usa los botones de arriba para agregar tu primer ingreso o gasto"}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={open => { setDialogOpen(open); if (!open) { setEditingTx(null); setQrPrefill(null); } }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingTx ? "Editar Movimiento" : defaultType === "income" ? "Nuevo Ingreso" : "Nuevo Gasto"}
            </DialogTitle>
            <DialogDescription>
              {editingTx ? "Modifica los datos del movimiento" : `Registra un ${defaultType === "income" ? "ingreso" : "gasto"} con detalle`}
            </DialogDescription>
          </DialogHeader>
          <SimpleTransactionForm
            onClose={() => { setDialogOpen(false); setEditingTx(null); setQrPrefill(null); }}
            defaultType={defaultType}
            editing={editingTx}
            qrPrefill={qrPrefill}
          />
        </DialogContent>
      </Dialog>

      {/* Confirm clear all */}
      <AlertDialog open={confirmClearOpen} onOpenChange={setConfirmClearOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              ¿Borrar todos los movimientos?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente todos los movimientos ({transactions.length} en total). No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleClearAll} className="bg-destructive hover:bg-destructive/90">
              Sí, borrar todo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm reset preferences */}
      <AlertDialog open={confirmResetOpen} onOpenChange={setConfirmResetOpen}>
        <AlertDialogContent
          role="alertdialog"
          aria-labelledby="reset-prefs-title"
          aria-describedby="reset-prefs-desc"
          onOpenAutoFocus={(e) => {
            // Move focus to Cancel (safer default for destructive confirmations)
            e.preventDefault();
            const cancelBtn = document.getElementById("reset-prefs-cancel");
            cancelBtn?.focus();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle id="reset-prefs-title" className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              ¿Restablecer preferencias?
            </AlertDialogTitle>
            <AlertDialogDescription id="reset-prefs-desc" asChild>
              <div className="space-y-3">
                <p>
                  Se restablecerán las preferencias del filtro{" "}
                  <strong>
                    {filter === "all" ? "Todos" : filter === "income" ? "Ingresos" : "Gastos"}
                  </strong>{" "}
                  a sus valores por defecto. Se perderá la siguiente configuración:
                </p>
                <ul className="rounded-md border border-border bg-muted/40 p-3 text-sm space-y-1 list-none">
                  <li>
                    <span className="text-muted-foreground">Agrupar por:</span>{" "}
                    <strong className="text-foreground">
                      {{
                        none: "Sin agrupar",
                        day: "Por día",
                        month: "Por mes",
                        year: "Por año",
                      }[groupBy]}
                    </strong>
                  </li>
                  <li>
                    <span className="text-muted-foreground">Ordenar por:</span>{" "}
                    <strong className="text-foreground">
                      {{
                        "date-desc": "Fecha (más reciente)",
                        "date-asc": "Fecha (más antigua)",
                        "amount-desc": "Monto (mayor a menor)",
                        "amount-asc": "Monto (menor a mayor)",
                        "net-desc": "Saldo neto (mayor a menor)",
                        "net-asc": "Saldo neto (menor a mayor)",
                      }[sortBy]}
                    </strong>
                  </li>
                </ul>
                <p className="text-xs text-muted-foreground">
                  Podrás deshacer esta acción desde la notificación que aparecerá tras restablecer.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel id="reset-prefs-cancel" autoFocus>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmResetPreferences}>
              Restablecer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Anuncio accesible para lectores de pantalla */}
      <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleImportFile} />
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {resetAnnouncement}
      </div>

      {/* Diálogos rápidos */}
      <QuickIncomeDialog open={quickIncomeOpen} onOpenChange={setQuickIncomeOpen} />
      <QuickExpenseDialog open={quickExpenseOpen} onOpenChange={setQuickExpenseOpen} />
    </div>
  );
}
