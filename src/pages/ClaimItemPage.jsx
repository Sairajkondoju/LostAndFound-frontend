import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";
import { formatDateTime } from "../utils/helpers";
import { Send, User as UserIcon, Phone, Mail, Calendar, MessageSquare, AlertCircle, CheckCircle } from "lucide-react";

export default function ClaimItemPage() {
  const { itemId, foundItemId } = useParams();
  const { user } = useAuth();
  const claimItemId = itemId || foundItemId;
  const isFoundItem = Boolean(foundItemId);
  const [poster, setPoster] = useState(null);
  const [message, setMessage] = useState("");
  const [contactPhone, setContactPhone] = useState(user?.phone || "");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [posterMissing, setPosterMissing] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadFoundItemContactFallback() {
      const { data: itemData } = await client.get(`/found-items/${claimItemId}`);
      const { data: userData } = await client.get(`/users/${itemData.userId}/contact`);

      return {
        posterId: userData.userId,
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        postedDate: itemData.date,
        message: itemData.description
      };
    }

    async function loadPoster() {
      setLoading(true);
      setError("");
      setPosterMissing(false);

      try {
        const posterPath = isFoundItem
          ? `/found-items/${claimItemId}/poster`
          : `/lost-items/${claimItemId}/poster`;
        let data;

        try {
          const response = await client.get(posterPath);
          data = response.data;
        } catch (err) {
          if (isFoundItem && err.response?.status === 404) {
            data = await loadFoundItemContactFallback();
          } else {
            throw err;
          }
        }

        if (!ignore) {
          setPoster(data);
        }
      } catch (err) {
        if (ignore) return;

        if (err.response?.status === 404) {
          setPoster(null);
          setPosterMissing(true);
        } else {
          setError(err.response?.data?.message || `Could not load ${isFoundItem ? "finder" : "reporter"} details`);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadPoster();

    return () => {
      ignore = true;
    };
  }, [claimItemId, isFoundItem]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeoutId = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  useEffect(() => {
    setContactPhone(user?.phone || "");
  }, [user?.phone]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user || sent) return;

    setSending(true);
    setError("");

    try {
      await client.post("/claims/request", {
        itemId: Number(claimItemId),
        itemType: isFoundItem ? "found" : "lost",
        claimerId: user.userId,
        claimerPhone: contactPhone.trim(),
        message
      });
      setSent(true);
      setToast("Claim request sent successfully. Wait for poster approval.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not send claim request");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="animate-fade-in mx-auto max-w-3xl space-y-8">
      {/* Toast Notification */}
      <div className={`fixed top-24 right-4 z-50 flex items-center gap-3 rounded-2xl bg-pine/90 px-6 py-4 text-sm font-semibold text-white shadow-2xl backdrop-blur-md transition-all duration-300 ${toast ? 'translate-x-0 opacity-100' : 'translate-x-12 opacity-0 pointer-events-none'}`}>
        <CheckCircle size={20} />
        {toast}
      </div>

      <div className="overflow-hidden rounded-[2.5rem] bg-white shadow-xl ring-1 ring-sand-200">
        <div className="bg-pine relative p-8 md:p-12 text-white overflow-hidden">
          <div className="absolute right-0 top-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
            <div>
              <h1 className="font-display text-4xl font-extrabold tracking-tight">Claim Item</h1>
              <p className="mt-2 text-pine-100 text-lg max-w-md">
                Review the {isFoundItem ? "finder" : "reporter"}'s details below and send a claim request.
              </p>
            </div>
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md">
              <MessageSquare size={32} className="text-white" />
            </div>
          </div>
        </div>

        <div className="p-8 md:p-12">
          {loading && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-sand-200 border-t-pine"></div>
              <p className="mt-4 text-sm font-medium text-slate-500">Loading poster details...</p>
            </div>
          )}

          {!loading && posterMissing && (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-sand-50 p-10 text-center ring-1 ring-sand-200">
              <AlertCircle size={48} className="text-slate-400 mb-4" />
              <h3 className="font-display text-xl font-bold text-ink">{isFoundItem ? "Finder Details Unavailable" : "Reporter Details Unavailable"}</h3>
              <p className="mt-2 max-w-sm text-sm text-slate-500">
                The details of the user who posted this item are currently unavailable.
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-red-600 ring-1 ring-red-100">
              <AlertCircle size={20} className="shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {!loading && poster && (
            <div className="space-y-8">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-start gap-4 rounded-2xl bg-sand-50 p-5 ring-1 ring-sand-200">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                    <UserIcon size={20} className="text-brand-primary" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">{isFoundItem ? "Finder" : "Reporter"}</h4>
                    <p className="mt-1 font-semibold text-ink">{poster.name || "Unknown User"}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-2xl bg-sand-50 p-5 ring-1 ring-sand-200">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                    <Calendar size={20} className="text-pine" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Posted On</h4>
                    <p className="mt-1 font-semibold text-ink">{formatDateTime(poster.postedDate)}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-sand-200 overflow-hidden">
                <div className="bg-sand-50 px-6 py-4 border-b border-sand-200">
                  <h4 className="font-display font-semibold text-ink">{isFoundItem ? "Finder's Message" : "Reporter's Message"}</h4>
                </div>
                <div className="p-6 bg-white">
                  <p className="text-slate-600 italic">
                    "{poster.message || `No additional message provided by the ${isFoundItem ? "finder" : "reporter"}.`}"
                  </p>
                </div>
              </div>

              <form className="space-y-6 pt-4 border-t border-sand-200" onSubmit={handleSubmit}>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="claim-phone">
                    Mobile number for contact
                  </label>
                  <input
                    id="claim-phone"
                    className="w-full rounded-2xl border border-sand-200 bg-sand-50 px-5 py-4 text-ink outline-none transition-all placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10 disabled:opacity-60"
                    placeholder="Enter your mobile number"
                    value={contactPhone}
                    onChange={(event) => setContactPhone(event.target.value)}
                    disabled={sending || sent}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-ink mb-2" htmlFor="claim-message">
                    Your claim message
                  </label>
                  <div className="relative">
                    <textarea
                      id="claim-message"
                      className="min-h-[140px] w-full resize-y rounded-2xl border border-sand-200 bg-sand-50 px-5 py-4 text-ink outline-none transition-all placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10 disabled:opacity-60"
                      placeholder="Explain in detail why you believe this item belongs to you to help the reporter verify your claim."
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      disabled={sending || sent}
                      required
                    />
                  </div>
                </div>

                <button
                  className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-coral py-4 text-lg font-bold text-white transition-all hover:shadow-lg hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-70 disabled:bg-slate-400"
                  disabled={sending || sent}
                >
                  {sent ? (
                    <>
                      <CheckCircle size={22} /> Claim Request Sent
                    </>
                  ) : sending ? (
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                  ) : (
                    <>
                      <Send size={20} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                      Send Claim Request
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
