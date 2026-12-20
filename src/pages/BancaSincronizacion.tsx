import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBankSync } from "@/hooks/useBankSync";
import { useLicense } from "@/hooks/useLicense";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Monitor, Banknote, RefreshCw, Wallet, TrendingUp, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const BANKS = [
  { id: "banco-nation", nombre: "Banco de la Nación", icono: "🏦" },
  { id: "brou", nombre: "Banco República (BROU)", icono: "🏛️" },
  { id: "santander", nombre: "Santander", icono: "🏦" },
  { id: "itau", nombre: "Itaú", icono: "🏦" },
  { id: "scotiabank", nombre: "Scotiabank", icono: "🏦" },
  { id: "bbva", nombre: "BBVA", icono: "🏦" },
  { id: "hipotecario", nombre: "Banco Hipotecario", icono: "🏠" },
  { id: "otro", nombre: "Otro banco", icono: "🔗" },
];

const TIPO_CUENTA = [
  { value: "cuenta-corriente", label: "Cuenta Corriente" },
  { value: "caja-ahorro", label: "Caja de Ahorro" },
  { value: "tarjeta-credito", label: "Tarjeta de Crédito" },
];

const MONEDAS = [
  { value: "UYU", label: "Peso Uruguayo (UYU)" },
  { value: "USD", label: "Dólar Estadounidense (USD)" },
  { value: "ARS", label: "Peso Argentino (ARS)" },
  { value: "BRL", label: "Real Brasileño (BRL)" },
];

export default function BancaSincronizacion() {
  const navigate = useNavigate();
  const { accounts, connectedAccounts, transactions, pendingTransactions, totalSaldoConectado, syncStatus, syncError, isBankSyncAvailable, addBankAccount, removeBankAccount, simulateSync, contabilizeTransaction, ignoreTransaction, availableBanks } = useBankSync();
  const { status } = useLicense();

  const [showAdd, setShowAdd] = useState(false);
  [nuevoBanco, setNuevoBanco] = useState("");
  [nuevoTipo, setNuevoTipo] = useState("cuenta-corriente");
  [nuevoNombre, setNuevoNombre] = useState("");
  [nuevoUltimo4, setNuevoUltimo4] = useState("");
  [nuevaMoneda, setNuevaMoneda] = useState("UYU");
  [nuevoSaldo, setNuevoSaldo] = useState("0");

  if (!isBankSyncAvailable) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Sincronización bancaria</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                La sincronización bancaria automática requiere una licencia activa.
              </p>
              <Button onClick={() => navigate("/landing#precios")} className="w-full">
                Ver planes y precios
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container mx-auto max-w-5xl">
        <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Sincronización Bancaria</h1>
            <p className="text-muted-foreground">
              Conecta tus cuentas bancarias para importar movimientos automáticamente en tu red cerrada de empresa.
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => simulateSync()} disabled={syncStatus === "sincronizando"} className="flex items-center gap-2">
              {syncStatus === "sincronizando" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sincronizando…
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Sincronizar ahora
                </>
              )}
            </Button>
            <Button onClick={() => setShowAdd(true)} className="flex items-center gap-2">
              <Monitor className="h-4 w-4" />
              Conectar cuenta
            </Button>
          </div>
        </div>

        {/* Saldo total */}
        <Card className="mb-6">
          <CardContent className="pt-6 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Saldo total conectado</p>
                <p className="text-3xl font-bold text-foreground">
                  ${totalSaldoConectado.toLocaleString("es-UY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <Wallet className="h-10 w-10 text-primary opacity-20" />
            </div>
          </CardContent>
        </Card>

        {/* Estado de sincronización */}
        {syncError && (
          <div className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
            <AlertCircle className="h-4 w-4 text-destructive mr-2" />
            <span className="text-sm text-destructive">{syncError}</span>
          </div>
        )}

        {/* Cuentas conectadas */}
        <Card>
          <CardHeader>
            <CardTitle>Cuentas bancarias conectadas ({connectedAccounts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {connectedAccounts.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Banknote className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No hay cuentas conectadas aún.</p>
                <Button onClick={() => setShowAdd(true)} className="mt-4">
                  Conectar primera cuenta
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Banco</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Últimos 4</TableHead>
                      <TableHead className="text-right">Saldo</TableHead>
                      <TableHead>Última sync.</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {connectedAccounts.map((account) => (
                      <TableRow key={account.id}>
                        <TableCell className="font-medium">
                          {BANKS.find((b) => b.id === account.banco)?.nombre || account.banco}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {account.tipo.replace("-", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                          </Badge>
                        </TableCell>
                        <TableCell>{account.nombre}</TableCell>
                        <TableCell className="font-mono text-xs">{account.ultimo4}</TableCell>
                        <TableCell className="text-right font-medium">
                          ${account.saldoActual.toLocaleString("es-UY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {account.moneda}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-xs">
                          {account.ultimaSincronizacion ? new Date(account.ultimaSincronizacion).toLocaleString("es-UY") : "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="outline" size="sm" onClick={() => removeBankAccount(account.id)}>
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Desconectar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transacciones pendientes */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Movimientos pendientes de contabilizar ({pendingTransactions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {pendingTransactions.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p>No hay movimientos pendientes.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Descripción</TableHead>
                      <TableHead className="text-right">Monto</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingTransactions.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(tx.fecha).toLocaleDateString("es-UY")}
                        </TableCell>
                        <TableCell>{tx.descripcion}</TableCell>
                        <TableCell className="text-right font-medium">
                          {tx.tipo === "credito" ? "+" : "-"}
                          ${Math.abs(tx.monto).toLocaleString("es-UY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell>
                          <Badge variant={tx.tipo === "credito" ? "default" : "secondary"}>
                            {tx.tipo}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => contabilizeTransaction(tx.id)}
                          >
                            Contabilizar
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => ignoreTransaction(tx.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            Ignorar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Formulario agregar cuenta */}
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" onClick={() => setShowAdd(false)} />
            <Card className="w-full max-w-md p-6">
              <CardHeader>
                <CardTitle>Conectar nueva cuenta bancaria</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="bank-select">Banco</Label>
                  <select
                    id="bank-select"
                    value={nuevoBanco}
                    onChange={(e) => setNuevoBanco(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  >
                    {BANKS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.icono} {b.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account-type">Tipo de cuenta</Label>
                  <select
                    id="account-type"
                    value={nuevoTipo}
                    onChange={(e) => setNuevoTipo(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  >
                    {TIPO_CUENTA.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account-name">Nombre de la cuenta</Label>
                  <Input
                    id="account-name"
                    placeholder="Cuenta principal"
                    value={nuevoNombre}
                    onChange={(e) => setNuevoNombre(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last4">Últimos 4 dígitos</Label>
                  <Input
                    id="last4"
                    type="text"
                    maxLength="4"
                    placeholder="1234"
                    value={nuevoUltimo4}
                    onChange={(e) => setNuevoUltimo4(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Moneda</Label>
                  <select
                    id="currency"
                    value={nuevaMoneda}
                    onChange={(e) => setNuevaMoneda(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  >
                    {MONEDAS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="balance">Saldo actual</Label>
                  <Input
                    id="balance"
                    type="number"
                    placeholder="0.00"
                    value={nuevoSaldo}
                    onChange={(e) => setNuevoSaldo(e.target.value)}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowAdd(false)}>
                    Cancelar
                  </Button>
                  <Button
                    onClick={() => {
                      if (!nuevoNombre || !nuevoUltimo4) {
                        toast({ title: "Datos incompletos", description: "Completa nombre y últimos 4 dígitos", variant: "destructive" });
                        return;
                      }
                      const result = addBankAccount({
                        banco: nuevoBanco,
                        tipo: nuevoTipo as "cuenta-corriente" | "caja-ahorro" | "tarjeta-credito",
                        nombre: nuevoNombre,
                        ultimo4: nuevoUltimo4,
                        moneda: nuevaMoneda,
                        saldoActual: parseFloat(nuevoSaldo || "0"),
                        saldoDisponible: parseFloat(nuevoSaldo || "0"),
                        status: "conectada",
                        cuentaInternaId: undefined,
                      });
                      if (result.success) {
                        toast({ title: "Cuenta conectada", description: `Se conectó ${nuevoNombre} correctamente` });
                        setShowAdd(false);
                        setNuevoBanco("");
                        setNuevoTipo("cuenta-corriente");
                        setNuevoNombre("");
                        setNuevoUltimo4("");
                        setNuevaMoneda("UYU");
                        setNuevoSaldo("0");
                      } else {
                        toast({ title: "Error", description: result.message, variant: "destructive" });
                      }
                    }}
                  >
                    Conectar cuenta
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
