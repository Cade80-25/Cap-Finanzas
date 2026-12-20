import {
  Briefcase, Banknote, Gift, Clock, Target, Laptop, ClipboardList, Lightbulb,
  ShoppingBag, Package, Handshake, Recycle, TrendingUp, Gem, Landmark,
  ChartBar, Coins, Building2, Sparkles, Undo2, ReceiptText, Utensils, ShoppingCart,
  Car, Fuel, ParkingCircle, Bus, CarTaxiFront, Wrench, MapPin, Plane, Home, Key, Hammer,
  Sofa, Frame, Sparkle, Zap, Droplets, Flame, Globe, Phone, Tv, HeartPulse,
  Stethoscope, Pill, Shield, Smile, Glasses, Dumbbell, Clapperboard, Music,
  Trophy, Luggage, Gamepad2, Mic2, GraduationCap, BookOpen, School, PenLine,
  Shirt, Footprints, ShoppingBasket, Smartphone, Cpu, Puzzle, Headphones,
  RefreshCw, CarFront, HeartHandshake, PawPrint, FolderOpen, Coffee, CupSoda,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { repairMojibake } from "@/lib/repairMojibake";
import { NAME_ICON_MAP } from "@/lib/icon-library";

/**
 * Mapeo de id de categoría/subcategoría → ícono SVG de lucide-react.
 * Reemplaza los emojis (que renderizan inconsistente en Electron/Windows)
 * por vectores nítidos y de aspecto profesional.
 */
const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  // Income
  salario: Briefcase,
  "sueldo-mensual": Banknote,
  aguinaldo: Sparkles,
  "horas-extra": Clock,
  bonos: Target,
  freelance: Laptop,
  proyectos: ClipboardList,
  consultoria: Lightbulb,
  ventas: ShoppingBag,
  "venta-productos": Package,
  "venta-servicios": Handshake,
  "venta-usados": Recycle,
  inversiones: TrendingUp,
  dividendos: Gem,
  intereses: Landmark,
  plusvalia: ChartBar,
  cripto: Coins,
  alquileres: Building2,
  regalo: Gift,
  devolucion: Undo2,
  reembolso: Banknote,
  "devolucion-impuestos": ReceiptText,
  "otros-ingresos": Banknote,
  // Expense
  alimentacion: Utensils,
  supermercado: ShoppingCart,
  restaurantes: Utensils,
  delivery: ShoppingBag,
  cafeteria: Coffee,
  panaderia: Utensils,
  bebidas: CupSoda,
  transporte: Car,
  combustible: Fuel,
  estacionamiento: ParkingCircle,
  "transporte-publico": Bus,
  "taxi-uber": CarTaxiFront,
  "mantenimiento-auto": Wrench,
  peajes: MapPin,
  vuelos: Plane,
  vivienda: Home,
  alquiler: Key,
  hipoteca: Landmark,
  "mantenimiento-hogar": Hammer,
  muebles: Sofa,
  decoracion: Frame,
  limpieza: Sparkle,
  servicios: Zap,
  electricidad: Zap,
  agua: Droplets,
  gas: Flame,
  internet: Globe,
  telefono: Phone,
  "cable-streaming": Tv,
  salud: HeartPulse,
  medico: Stethoscope,
  farmacia: Pill,
  "seguro-medico": Shield,
  dentista: Smile,
  oculista: Glasses,
  gimnasio: Dumbbell,
  entretenimiento: Clapperboard,
  cine: Clapperboard,
  musica: Music,
  deportes: Trophy,
  viajes: Luggage,
  juegos: Gamepad2,
  eventos: Mic2,
  educacion: GraduationCap,
  cursos: BookOpen,
  libros: BookOpen,
  matricula: School,
  materiales: PenLine,
  ropa: Shirt,
  "ropa-casual": Shirt,
  calzado: Footprints,
  "accesorios-ropa": ShoppingBasket,
  tecnologia: Smartphone,
  hardware: Cpu,
  software: Puzzle,
  accesorios: Headphones,
  suscripciones: RefreshCw,
  seguros: Shield,
  "seguro-auto": CarFront,
  "seguro-hogar": Home,
  "seguro-vida": HeartHandshake,
  impuestos: Landmark,
  ahorros: Landmark,
  "ahorro-emergencia": Shield,
  "ahorro-vacaciones": Luggage,
  mascotas: PawPrint,
  "otros-gastos": FolderOpen,
};

export interface CategoryIconProps {
  icon?: string;
  id?: string;
  className?: string;
}

export function CategoryIcon({ icon, id, className = "h-4 w-4" }: CategoryIconProps) {
  // 1) id conocido (categorías por defecto) -> ícono SVG de alta calidad.
  const MappedIcon = id ? CATEGORY_ICON_MAP[id] : undefined;
  if (MappedIcon) {
    return <MappedIcon className={className} aria-hidden="true" />;
  }

  // 2) icon = name de la biblioteca (p.ej. "utensils"), elegido en IconPicker
  //    al crear/editar -> SVG nítido.
  const ByName = icon ? NAME_ICON_MAP[icon] : undefined;
  if (ByName) {
    return <ByName className={className} aria-hidden="true" />;
  }

  // 3) Fallback: emoji textual para categorías viejas.
  //    Reparar mojibake y descartar emojis corruptos (cuadros / secuencias rotas).
  const sane = icon ? repairMojibake(icon).replace(/^\s+|\s+$/g, "") : "";
  const looksLikeEmoji =
    sane.length > 0 &&
    sane.length <= 8 &&
    !/[\uFFFD\ufffd]/.test(sane) &&
    (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\u200D]|\p{Emoji_Presentation}/u.test(sane) ||
      /[\u{FE0F}]/u.test(sane));

  if (sane && looksLikeEmoji) {
    return <span className={className} aria-hidden="true">{sane}</span>;
  }

  // 4) Último recurso: ícono genérico limpio.
  return <FolderOpen className={className} aria-hidden="true" />;
}

export default CategoryIcon;
