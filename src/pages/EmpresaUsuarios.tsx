import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCompanyUsers } from "@/hooks/useCompanyUsers";
import { useLicense } from "@/hooks/useLicense";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, UserPlus, CreditCard, DollarSign, Shield, Mail, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export type CompanyUserRole = "admin" | "contador" | "operativo" | "consulta";

const ROLES: { value: CompanyUserRole; label: string; descripcion: string }[] = [
  { value: "admin", label: "Administrador", descripcion: "Acceso total a todos los módulos y configuración de empresa" },
  { value: "contador", label: "Contador", descripcion: "Contabilidad, facturación, impuestos y reportes" },
  { value: "operativo", label: "Operativo", descripcion: "Transacciones, gastos, cobros y pagos" },
  { value: "consulta", label: "Consulta", descripcion: "Solo lectura de reportes y dashboards" },
];

const ROLE_BADGE: Record<CompanyUserRole, string> = {
  admin: "bg-primary/10 text-primary border-primary/20",
  contador: "bg-blue/10 text-blue border-blue/20",
  operativo: "bg-amber/10 text-amber border-amber/20",
  consulta: "bg-muted/10 text-muted-foreground border-muted/30",
};

export default function EmpresaUsuarios() {
  const navigate = useNavigate();
  const { users, activeUsers, totalUsers, freeUsersAllowed, paidUsersCount, extraUsersMonthlyCost, canAddUser, isCompanyMode, addUser, removeUser, updateUser, createInvitation, getInvitationLink } = useCompanyUsers();
  const { status } = useLicense();

  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRol, setInviteRol] = useState<CompanyUserRole>("operativo");

  if (!isCompanyMode) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Licencia requerida</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                La gestión de usuarios de empresa requiere una licencia Empresarial activa.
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
            <h1 className="text-3xl font-bold text-foreground">Usuarios de Empresa</h1>
            <p className="text-muted-foreground">
              Gestiona quién tiene acceso a Cap Finanzas en tu empresa. Hasta 5 usuarios sin costo adicional.
            </p>
          </div>
          <Button
            onClick={() => setShowInvite(true)}
            className="flex items-center gap-2"
          >
            <UserPlus className="h-4 w-4" />
            Invitar usuario
          </Button>
        </div>

        {/* Resumen */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Usuarios activos</p>
                  <p className="text-2xl font-bold">{totalUsers}</p>
                </div>
                <Users className="h-8 w-8 text-primary opacity-20" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Usuarios gratis (hasta 5)</p>
                  <p className="text-2xl font-bold">
                    {Math.min(totalUsers, freeUsersAllowed)} / {freeUsersAllowed}
                  </p>
                </div>
                <Shield className="h-8 w-8 text-emerald-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Usuarios pagos</p>
                  <p className="text-2xl font-bold">{paidUsersCount}</p>
                </div>
                <DollarSign className="h-8 w-8 text-amber-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Costo extra / mes</p>
                  <p className="text-2xl font-bold">
                    ${extraUsersMonthlyCost} USD
                  </p>
                </div>
                <CreditCard className="h-8 w-8 text-blue-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabla de usuarios */}
        <Card>
          <CardHeader>
            <CardTitle>Usuarios registrados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.nombre}</TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell>
                        <Badge className={ROLE_BADGE[user.rol]}>
                          {ROLES.find((r) => r.value === user.rol)?.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.status === "activo" ? "default" : "secondary"}>
                          {user.status === "activo" ? "Activo" : "Inactivo"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeUser(user.id)}
                        >
                          <Mail className="h-3 w-3 mr-1" />
                          Remover
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Invitación pendiente */}
        {showInvite && (
          <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" onClick={() => setShowInvite(false)} />
            <Card className="w-full max-w-md p-6">
              <CardHeader>
                <CardTitle>Invitar nuevo usuario</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="invite-email">Correo electrónico</Label>
                  <Input
                    id="invite-email"
                    type="email"
                    placeholder="usuario@empresa.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invite-rol">Rol</Label>
                  <Select
                    value={inviteRol}
                    onValueChange={(value) => setInviteRol(value as CompanyUserRole)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar rol" />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="bg-muted/50 p-3 rounded-lg text-sm">
                  <p className="font-medium mb-1">Enlace de invitación:</p>
                  <p className="font-mono text-xs break-all text-primary">
                    {getInvitationLink("pendiente")}
                  </p>
                  <p className="text-muted-foreground mt-1">
                    El usuario recibirá el enlace por email y podrá unirse a tu empresa.
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowInvite(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={() => {
                    if (!inviteEmail) return;
                    const result = createInvitation(inviteEmail, inviteRol);
                    if (result.success) {
                      toast({
                        title: "Invitación creada",
                        description: `Se invitó a ${inviteEmail} como ${ROLES.find(r => r.value === inviteRol)?.label}`,
                      });
                      setShowInvite(false);
                      setInviteEmail("");
                    } else {
                      toast({
                        title: "Error",
                        description: result.message,
                        variant: "destructive",
                      });
                    }
                  }}>
                    Enviar invitación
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
