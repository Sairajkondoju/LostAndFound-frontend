import { useEffect, useState } from "react";
import client from "../api/client";
import ItemCard from "../components/ItemCard";
import { Search, Info, PackageMinus, LocateIcon } from "lucide-react";

export default function ItemsListPage({ type }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isLost = type === "lost";

  useEffect(() => {
    async function fetchItems() {
      try {
        setLoading(true);
        setError("");
        const { data } = await client.get(isLost ? "/lost-items" : "/found-items", {
          params: query ? { query } : {}
        });
        setItems(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching items", error);
        setItems([]);
        setError(error.response?.data?.message || "We couldn't load items right now. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    const delayDebounceFn = setTimeout(() => {
      fetchItems();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [type, query]);

  return (
    <section className="animate-fade-in space-y-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-sand-200">
        <div>
          <div className="flex items-center gap-3">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${isLost ? 'bg-coral/10 text-coral' : 'bg-pine/10 text-pine'}`}>
              {isLost ? <PackageMinus size={24} /> : <LocateIcon size={24} />}
            </div>
            <h1 className="font-display text-4xl font-bold text-ink">
              {isLost ? "Lost Items" : "Found Items"}
            </h1>
          </div>
          <p className="mt-2 text-slate-500 max-w-xl">
            {isLost 
              ? "Browse through all items currently reported as lost around the campus." 
              : "Help reunite these found items with their rightful owners."}
          </p>
        </div>
        
        <div className="relative w-full md:w-96">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
            <Search size={20} />
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, location..."
            className="w-full rounded-2xl border border-sand-200 bg-sand-50 py-4 pl-12 pr-4 text-ink outline-none transition-all placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-sand-200 border-t-brand-primary"></div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-[2rem] border border-red-200 bg-red-50 p-16 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-red-400 ring-1 ring-red-100">
            <Info size={32} />
          </div>
          <h3 className="mt-6 font-display text-2xl font-bold text-ink">Could not load items</h3>
          <p className="mt-2 max-w-md text-slate-600">{error}</p>
        </div>
      ) : items.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-sand-200 bg-white p-16 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-sand-100 text-slate-400">
            <Search size={32} />
          </div>
          <h3 className="mt-6 font-display text-2xl font-bold text-ink">No items found</h3>
          <p className="mt-2 max-w-sm text-slate-500">
            We couldn't find any {isLost ? 'lost' : 'found'} items matching your current search. Try adjusting your keywords.
          </p>
        </div>
      )}
    </section>
  );
}
