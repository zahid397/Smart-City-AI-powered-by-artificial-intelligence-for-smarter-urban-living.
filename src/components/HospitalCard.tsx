import { Phone, MapPin, Star, Bed, Siren } from "lucide-react";
import { Hospital } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface HospitalCardProps {
  hospital: Hospital;
}

const typeColor = {
  Government: "bg-secondary/15 text-secondary border-secondary/30",
  Private: "bg-primary/15 text-primary border-primary/30",
  Clinic: "bg-success/15 text-success border-success/30",
};

export default function HospitalCard({ hospital }: HospitalCardProps) {
  return (
    <div className="glass-card glass-card-hover p-5 animate-fade-in-up">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-base leading-tight mb-1.5 truncate">{hospital.name}</h3>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className={cn("border", typeColor[hospital.type])}>
              {hospital.type}
            </Badge>
            {hospital.emergency && (
              <Badge className="bg-destructive/15 text-destructive border-destructive/30 border gap-1">
                <Siren className="h-3 w-3" /> 24/7 Emergency
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4 py-3 border-y border-white/5">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-warning">
            <Star className="h-3.5 w-3.5 fill-warning" />
            <span className="text-sm font-semibold">{hospital.rating}</span>
          </div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">Rating</p>
        </div>
        <div className="text-center border-x border-white/5">
          <div className="flex items-center justify-center gap-1 text-success">
            <Bed className="h-3.5 w-3.5" />
            <span className="text-sm font-semibold">{hospital.beds}</span>
          </div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">Beds Free</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-primary">
            <MapPin className="h-3.5 w-3.5" />
            <span className="text-sm font-semibold">{hospital.distance}</span>
          </div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">Distance</p>
        </div>
      </div>

      <div className="flex gap-2">
        <a href={`tel:${hospital.phone}`} className="flex-1">
          <Button className="w-full bg-gradient-primary text-primary-foreground gap-2">
            <Phone className="h-4 w-4" /> Call Now
          </Button>
        </a>
        <Button variant="outline" className="flex-1 gap-2 border-white/10">
          <MapPin className="h-4 w-4" /> Direction
        </Button>
      </div>
    </div>
  );
}
