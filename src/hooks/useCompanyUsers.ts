import {
  useCallback,
  useMemo,
  useState,
  useEffect,
} from "react";
import { useLocalStorage } from "./useLocalStorage";
import { useLicense } from "./useLicense";

export type CompanyUserRole = "admin" | "contador" | "operativo" | "consulta";
export type CompanyUserStatus = "activo" | "invitado" | "inactivo";

export interface CompanyUser {
  id: string;
  email: string;
  nombre: string;
  rol: CompanyUserRole;
  status: CompanyUserStatus;
  invitadoPor?: string;
  invitadoEn?: string;
  ultimoAcceso?: string;
  creadoEn: string;
}

export interface CompanyInvitation {
  id: string;
  email: string;
  rol: CompanyUserRole;
  token: string;
  creadoEn: string;
  expiraEn: string;
  aceptado: boolean;
}

const COMPANY_USERS_KEY = "cap-finanzas-company-users";
const COMPANY_INVITATIONS_KEY = "cap-finanzas-company-invitations";

const FREE_USERS_LIMIT = 5;
const EXTRA_USER_PRICE_USD = 5;

export function useCompanyUsers() {
  const { status, accountSlots } = useLicense();
  const [users, setUsers] = useLocalStorage<CompanyUser[]>(
    COMPANY_USERS_KEY,
    []
  );
  const [invitations, setInvitations] = useLocalStorage<CompanyInvitation[]>(
    COMPANY_INVITATIONS_KEY,
    []
  );

  const isCompanyMode = status === "active";

  // Usuarios activos (excluye inactivos)
  const activeUsers = useMemo(
    () => users.filter((u) => u.status === "activo"),
    [users]
  );

  // Cuántos usuarios gratuitos tiene derecho (hasta 5 si es empresa activa)
  const freeUsersAllowed = useMemo(() => {
    if (!isCompanyMode) return 0;
    return FREE_USERS_LIMIT;
  }, [isCompanyMode]);

  // Usuarios pagos (más allá de los 5 gratis)
  const paidUsersCount = useMemo(() => {
    return Math.max(0, activeUsers.length - freeUsersAllowed);
  }, [activeUsers.length, freeUsersAllowed]);

  // Costo mensual por usuarios extra
  const extraUsersMonthlyCost = useMemo(() => {
    return paidUsersCount * EXTRA_USER_PRICE_USD;
  }, [paidUsersCount]);

  // Puede agregar más usuarios (si hay licencia activa y hay lugar)
  const canAddUser = useMemo(() => {
    if (!isCompanyMode) return false;
    return true; // Siempre se puede agregar, pero se cobra si pasa de 5
  }, [isCompanyMode]);

  const totalUsers = useMemo(() => activeUsers.length, [activeUsers.length]);

  const addUser = useCallback(
    (data: Omit<CompanyUser, "id" | "creadoEn">) => {
      if (!isCompanyMode) {
        return {
          success: false,
          message: "Se requiere licencia Empresarial para agregar usuarios de empresa.",
        };
      }

      const newUser: CompanyUser = {
        ...data,
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        creadoEn: new Date().toISOString(),
      };

      setUsers((prev) => [...prev, newUser]);
      return { success: true, message: `Usuario "${newUser.nombre}" agregado` };
    },
    [isCompanyMode, setUsers]
  );

  const updateUser = useCallback(
    (id: string, patch: Partial<CompanyUser>) => {
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, ...patch } : u))
      );
    },
    [setUsers]
  );

  const removeUser = useCallback(
    (id: string) => {
      setUsers((prev) => prev.filter((u) => u.id !== id));
    },
    [setUsers]
  );

  const createInvitation = useCallback(
    (email: string, rol: CompanyUserRole) => {
      if (!isCompanyMode) {
        return {
          success: false,
          message: "Se requiere licencia Empresarial para enviar invitaciones.",
        };
      }

      const token = `inv-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const expiraEn = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
      ).toISOString(); // 7 días

      const invitation: CompanyInvitation = {
        id: `inv-${Date.now()}`,
        email,
        rol,
        token,
        creadoEn: new Date().toISOString(),
        expiraEn,
        aceptado: false,
      };

      setInvitations((prev) => [...prev, invitation]);
      return { success: true, invitation };
    },
    [isCompanyMode, setInvitations]
  );

  const acceptInvitation = useCallback(
    (token: string, nombre: string) => {
      const invitation = invitations.find((i) => i.token === token && !i.aceptado);
      if (!invitation) {
        return { success: false, message: "Invitación inválida o ya aceptada." };
      }

      const newUser: CompanyUser = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        email: invitation.email,
        nombre,
        rol: invitation.rol,
        status: "activo",
        invitadoPor: "sistema",
        invitadoEn: new Date().toISOString(),
        creadoEn: new Date().toISOString(),
      };

      setUsers((prev) => [...prev, newUser]);
      setInvitations((prev) =>
        prev.map((i) => (i.id === invitation.id ? { ...i, aceptado: true } : i))
      );

      return { success: true, user: newUser };
    },
    [invitations, setUsers, setInvitations]
  );

  const getInvitationLink = useCallback(
    (token: string) => {
      return `${window.location.origin}/empresa/invitacion/${token}`;
    },
    []
  );

  return {
    // Datos
    users,
    activeUsers,
    invitations,
    totalUsers,
    // Límites y precios
    freeUsersAllowed,
    paidUsersCount,
    extraUsersMonthlyCost,
    canAddUser,
    isCompanyMode,
    // Acciones
    addUser,
    updateUser,
    removeUser,
    createInvitation,
    acceptInvitation,
    getInvitationLink,
  };
}

export { FREE_USERS_LIMIT, EXTRA_USER_PRICE_USD };
