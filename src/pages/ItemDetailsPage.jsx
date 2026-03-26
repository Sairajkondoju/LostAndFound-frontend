import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import client from "../api/client";
import { assetUrl, formatDate } from "../utils/helpers";
import { MapPin, Calendar, Tag, ShieldCheck, ArrowLeft, ArrowRight, ShieldAlert } from "lucide-react";
import { cn } from "../utils/cn";

export default function ItemDetailsPage({ type }) {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const fallbackImage = "https://placehold.co/1200x800/f8fafc/94a3b8?text=No+Image";
  const isLost = type === "lost";

  useEffect(() => {
    async function loadItem() {
      try {
        setLoading(true);
        const { data } = await client.get(isLost ? `/lost-items/${id}` : `/found-items/${id}`);
        setItem(data);
      } catch (error) {
        console.error("Error fetching item details", error);
      } finally {
        setLoading(false);
      }
    }
    loadItem();
  }, [id, type, isLost]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-sand-200 border-t-brand-primary"></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[2rem] bg-white p-16 text-center ring-1 ring-sand-200">
        <h2 className="font-display text-2xl font-bold">Item Not Found</h2>
        <Link to={`/${type}-items`} className="mt-4 text-brand-primary hover:underline">Return to list</Link>
      </div>
    );
  }

  const statusColor = item.status === "CLAIMED" || item.status === "RECOVERED" 
    ? "bg-green-100 text-green-700"
    : isLost ? "bg-coral/10 text-coral" : "bg-pine/10 text-pine";

  return (
    <section className="animate-fade-in space-y-6">
      <Link to={`/${type}-items`} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-ink">
        <ArrowLeft size={16} /> Back to {isLost ? 'Lost' : 'Found'} Items
      </Link>
      
      <div className="grid gap-8 lg:grid-cols-[1.5fr,1fr]">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-sand-100 shadow-sm ring-1 ring-sand-200">
          <img
            src={assetUrl(item.imageUrl) || fallbackImage}
            alt={item.title}
            className="h-full min-h-[400px] w-full object-cover"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = fallbackImage;
            }}
          />
          <div className="absolute left-6 top-6 flex gap-2">
            <span className={cn("flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold uppercase tracking-wider backdrop-blur-md shadow-sm", statusColor)}>
              {isLost ? <ShieldAlert size={16} /> : <ShieldCheck size={16} />}
              {item.status}
            </span>
          </div>
        </div>
        
        <div className="flex flex-col rounded-[2.5rem] bg-white p-10 shadow-xl ring-1 ring-sand-200 relative overflow-hidden">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-sand-100 blur-3xl" />
          
          <div className="relative z-10 flex-1">
            <p className="inline-flex items-center gap-2 rounded-full bg-sand-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-pine">
              <Tag size={12} /> {item.type} item
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold text-ink leading-tight">{item.title}</h1>
            
            <div className="mt-8 space-y-6">
              <div className="flex items-start gap-4 rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-100">
                <MapPin size={24} className="mt-1 shrink-0 text-brand-primary" />
                <div>
                  <h4 className="text-sm font-semibold text-ink">Location</h4>
                  <p className="mt-1 text-slate-600">{item.location}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-100">
                <Calendar size={24} className="mt-1 shrink-0 text-brand-primary" />
                <div>
                  <h4 className="text-sm font-semibold text-ink">Date Reported</h4>
                  <p className="mt-1 text-slate-600">{formatDate(item.date)}</p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h4 className="font-display text-lg font-bold text-ink">Description</h4>
              <p className="mt-3 text-slate-600 leading-relaxed bg-white">{item.description}</p>
            </div>
          </div>
          
          <div className="relative z-10 mt-10 border-t border-sand-200 pt-8">
            {isLost && item.status === "OPEN" && (
              <Link 
                to={`/lost-items/${item.id}/claim`} 
                className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-pine py-4 text-lg font-semibold text-white transition-all hover:bg-pine/90 hover:shadow-lg hover:-translate-y-1"
              >
                Claim This Item
                <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
              </Link>
            )}
            {isLost && item.status !== "OPEN" && (
              <div className="rounded-2xl bg-sand-100 p-4 text-center">
                <p className="font-semibold text-pine">This item already has an active claim or has been resolved.</p>
              </div>
            )}
            {!isLost && item.status === "OPEN" && (
              <Link
                to={`/claim/${item.id}`}
                className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-pine py-4 text-lg font-semibold text-white transition-all hover:bg-pine/90 hover:shadow-lg hover:-translate-y-1"
              >
                Claim This Item
                <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
              </Link>
            )}
            {!isLost && item.status !== "OPEN" && (
              <div className="rounded-2xl bg-sand-100 p-4 text-center">
                <p className="font-semibold text-pine">This found item already has an active claim or has been resolved.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
