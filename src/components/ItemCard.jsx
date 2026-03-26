import { Link } from "react-router-dom";
import { assetUrl, formatDate } from "../utils/helpers";
import { MapPin, Calendar, ArrowRight, ShieldAlert, ShieldCheck } from "lucide-react";
import { cn } from "../utils/cn";

export default function ItemCard({ item }) {
  const fallbackImage = "https://placehold.co/600x400/f8fafc/94a3b8?text=No+Image";
  
  const isLost = item.type === "lost";
  const statusColor = item.status === "CLAIMED" || item.status === "RECOVERED" 
    ? "bg-green-100 text-green-700"
    : isLost ? "bg-coral/10 text-coral" : "bg-pine/10 text-pine";

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-[1.5rem] bg-white shadow-md ring-1 ring-sand-200 transition-all hover:shadow-xl hover:-translate-y-1">
      <div className="relative h-56 w-full overflow-hidden bg-sand-100">
        <img
          src={assetUrl(item.imageUrl) || fallbackImage}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = fallbackImage;
          }}
        />
        <div className="absolute left-4 top-4 flex gap-2">
          <span className={cn("flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-md", statusColor)}>
            {isLost ? <ShieldAlert size={14} /> : <ShieldCheck size={14} />}
            {item.status}
          </span>
        </div>
      </div>
      
      <div className="flex flex-1 flex-col p-6">
        <h3 className="line-clamp-1 font-display text-xl font-bold text-ink">{item.title}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-600 leading-relaxed">{item.description}</p>
        
        <div className="mt-4 flex flex-col gap-2 border-t border-sand-100 pt-4 text-sm font-medium text-slate-500">
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-brand-primary" />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-brand-primary" />
            <span>{formatDate(item.date)}</span>
          </div>
        </div>
      </div>

      <div className="px-6 pb-6">
        <Link
          to={`/${item.type || (isLost ? 'lost' : 'found')}-items/${item.id}`}
          className="group/btn flex w-full items-center justify-center gap-2 rounded-xl bg-sand-50 py-3 font-semibold text-brand-primary transition-all hover:bg-brand-primary hover:text-white"
        >
          View details
          <ArrowRight size={18} className="transition-transform group-hover/btn:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}
