import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";

export interface TestimonialItem {
  nombre: string;
  rol: string;
  texto: string;
  estrellas: number;
}

interface TestimonialsSectionProps {
  testimonios: TestimonialItem[];
  className?: string;
}

export function TestimonialsSection({ testimonios, className = "" }: TestimonialsSectionProps) {
  return (
    <section className={`py-20 ${className}`} id="testimonials">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
          <span className="inline-block px-3 py-1 text-sm font-medium text-muted-foreground bg-muted/50 rounded-full mb-4">
            Testimonios
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Lo que dicen nuestros usuarios</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {testimonios.map((t, idx) => (
            <Card key={idx} className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.estrellas }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mb-4 italic leading-relaxed">"{t.texto}"</p>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">{t.nombre[0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t.nombre}</p>
                    <p className="text-xs text-muted-foreground">{t.rol}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}