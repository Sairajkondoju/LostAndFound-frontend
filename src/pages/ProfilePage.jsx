import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import client from "../api/client";
import ItemCard from "../components/ItemCard";
import { User, Package, Clock, ShieldCheck } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();
  const [userItems, setUserItems] = useState({ lost: [], found: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserItems() {
      try {
        setLoading(true);
        // We'll fetch all items and filter by user for now, 
        // ideally backend has a /users/me/items endpoint
        const [lostRes, foundRes] = await Promise.all([
          client.get("/lost-items"),
          client.get("/found-items")
        ]);
        
        const myLost = lostRes.data.filter(item => item.reporterId === user.userId || item.reporter?.id === user.userId);
        const myFound = foundRes.data.filter(item => item.reporterId === user.userId || item.reporter?.id === user.userId);
        
        setUserItems({ lost: myLost, found: myFound });
      } catch (err) {
        console.error("Failed to fetch user items", err);
      } finally {
        setLoading(false);
      }
    }
    if (user) fetchUserItems();
  }, [user]);

  if (!user) return null;

  return (
    <div className="animate-fade-in space-y-8">
      {/* Profile Header */}
      <div className="relative overflow-hidden rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-sand-200">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-brand-primary/5 blur-3xl" />
        <div className="relative flex flex-col md:flex-row items-center md:items-start gap-6">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-sand-100 ring-4 ring-white shadow-md">
            <User size={48} className="text-ink/60" />
          </div>
          <div className="text-center md:text-left">
            <h1 className="font-display text-4xl font-bold text-ink">{user.name}</h1>
            <p className="mt-1 text-lg text-slate-500">{user.email}</p>
            <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sand-100 px-3 py-1 text-sm font-medium text-ink/70">
                <Clock size={16} /> Joined Recently
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary/10 px-3 py-1 text-sm font-medium text-brand-primary">
                <Package size={16} /> {userItems.lost.length + userItems.found.length} Items Reported
              </span>
              {user.role === "ADMIN" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-coral/10 px-3 py-1 text-sm font-medium text-coral">
                  <ShieldCheck size={16} /> Administrator
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Items Tabs */}
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink flex items-center gap-2">
            <Package size={24} className="text-brand-primary" /> My Reported Lost Items
          </h2>
          <div className="mt-4 h-px w-full bg-sand-200" />
        </div>
        
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-sand-200 border-t-brand-primary"></div>
          </div>
        ) : userItems.lost.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {userItems.lost.map(item => <ItemCard key={item.id} item={item} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-sand-200 bg-white p-12 text-center text-slate-500">
            No lost items reported yet.
          </div>
        )}
      </div>

      <div className="space-y-6 pt-8">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink flex items-center gap-2">
            <Package size={24} className="text-pine" /> My Reported Found Items
          </h2>
          <div className="mt-4 h-px w-full bg-sand-200" />
        </div>
        
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-sand-200 border-t-pine"></div>
          </div>
        ) : userItems.found.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {userItems.found.map(item => <ItemCard key={item.id} item={item} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-sand-200 bg-white p-12 text-center text-slate-500">
            No found items reported yet.
          </div>
        )}
      </div>
    </div>
  );
}
