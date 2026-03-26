import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import client from "../api/client";
import { formatDateTime } from "../utils/helpers";
import { PackageMinus, Search, SearchCheck, LayoutGrid, Bell, Inbox, SendHorizontal, Phone } from "lucide-react";
import { cn } from "../utils/cn";

const actions = [
  { title: "Report Lost Item", to: "/report-lost", tone: "bg-coral", icon: PackageMinus, desc: "Lost something? Let the campus know." },
  { title: "Report Found Item", to: "/report-found", tone: "bg-pine", icon: SearchCheck, desc: "Found something? Help return it." },
  { title: "Browse Lost Items", to: "/lost-items", tone: "bg-ink", icon: LayoutGrid, desc: "View all currently lost items." },
  { title: "Browse Found Items", to: "/found-items", tone: "bg-slate-700", icon: Search, desc: "See items waiting to be claimed." }
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [incomingClaims, setIncomingClaims] = useState([]);
  const [outgoingClaims, setOutgoingClaims] = useState([]);
  const [loadingClaims, setLoadingClaims] = useState(true);
  const [claimError, setClaimError] = useState("");

  const pendingIncomingCount = incomingClaims.filter((claim) => claim.status === "PENDING").length;

  const fetchUserContact = async (userId) => {
    const { data } = await client.get(`/users/${userId}/contact`);
    return data;
  };

  const enrichClaimsWithContacts = async (claims, role) => {
    const idsToFetch = [
      ...new Set(
        claims
          .filter((claim) => {
            if (role === "incoming") {
              return (!claim.claimantName || !claim.claimantPhone) && claim.claimantId;
            }

            return (!claim.posterName || !claim.posterPhone) && claim.posterId;
          })
          .map((claim) => (role === "incoming" ? claim.claimantId : claim.posterId))
      )
    ];

    if (idsToFetch.length === 0) {
      return claims;
    }

    const contacts = await Promise.all(
      idsToFetch.map(async (id) => {
        try {
          const contact = await fetchUserContact(id);
          return [id, contact];
        } catch {
          return [id, null];
        }
      })
    );

    const contactMap = new Map(contacts);

    return claims.map((claim) => {
      if (role === "incoming") {
        const contact = contactMap.get(claim.claimantId);
        return {
          ...claim,
          claimantName: claim.claimantName || contact?.name || claim.claimantName,
          claimantPhone: claim.claimantPhone || contact?.phone || claim.claimantPhone
        };
      }

      const contact = contactMap.get(claim.posterId);
      return {
        ...claim,
        posterName: claim.posterName || contact?.name || claim.posterName,
        posterPhone: claim.posterPhone || contact?.phone || claim.posterPhone
      };
    });
  };

  const loadClaimsFromLegacyEndpoint = async () => {
    const { data } = await client.get("/admin/claims");
    const allClaims = Array.isArray(data) ? data : [];

    return {
      incoming: allClaims.filter((claim) => claim.posterId === user.userId),
      outgoing: allClaims.filter((claim) => claim.claimantId === user.userId)
    };
  };

  useEffect(() => {
    if (!user?.userId) {
      setLoadingClaims(false);
      return undefined;
    }

    let ignore = false;

    async function loadClaims(showLoader = false) {
      try {
        if (showLoader) {
          setLoadingClaims(true);
        }
        setClaimError("");
        let incomingData = [];
        let outgoingData = [];

        try {
          const [incomingRes, outgoingRes] = await Promise.all([
            client.get("/claims/incoming"),
            client.get("/claims/outgoing")
          ]);
          incomingData = Array.isArray(incomingRes.data) ? incomingRes.data : [];
          outgoingData = Array.isArray(outgoingRes.data) ? outgoingRes.data : [];
        } catch (error) {
          if (error.response?.status === 404) {
            const legacyClaims = await loadClaimsFromLegacyEndpoint();
            incomingData = legacyClaims.incoming;
            outgoingData = legacyClaims.outgoing;
          } else {
            throw error;
          }
        }

        const [enrichedIncoming, enrichedOutgoing] = await Promise.all([
          enrichClaimsWithContacts(incomingData, "incoming"),
          enrichClaimsWithContacts(outgoingData, "outgoing")
        ]);

        if (!ignore) {
          setIncomingClaims(enrichedIncoming);
          setOutgoingClaims(enrichedOutgoing);
        }
      } catch (error) {
        if (!ignore) {
          setClaimError(error.response?.data?.message || "We couldn't load your claim activity right now.");
        }
      } finally {
        if (!ignore && showLoader) {
          setLoadingClaims(false);
        }
      }
    }

    loadClaims(true);
    const pollId = window.setInterval(() => {
      loadClaims(false);
    }, 5000);

    return () => {
      ignore = true;
      window.clearInterval(pollId);
    };
  }, [user?.userId]);

  return (
    <section className="animate-fade-in space-y-10">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-white p-10 shadow-xl ring-1 ring-sand-200">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-coral/5 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-pine/5 blur-3xl" />

        <div className="relative z-10">
          <p className="inline-flex items-center gap-2 rounded-full bg-brand-primary/10 px-4 py-1 text-sm font-bold uppercase tracking-[0.2em] text-brand-primary">
            Campus Support Network
          </p>
          <h1 className="mt-6 font-display text-5xl font-extrabold tracking-tight text-ink md:text-6xl">
            Welcome back, <br className="hidden md:block" />
            <span className="bg-gradient-to-r from-pine to-brand-primary bg-clip-text text-transparent">
              {user?.name || "Explorer"}.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-600 leading-relaxed">
            Report missing belongings, review found items, and keep claims organized in one centralized platform to keep our campus connected.
          </p>

          <div className="mt-8 inline-flex items-center gap-3 rounded-2xl border border-sand-200 bg-sand-50 px-5 py-4 text-sm text-ink">
            <Bell size={18} className={pendingIncomingCount > 0 ? "text-coral" : "text-slate-400"} />
            <span className="font-semibold">
              {pendingIncomingCount > 0
                ? `${pendingIncomingCount} claim request${pendingIncomingCount > 1 ? "s" : ""} waiting for your approval`
                : "No pending claim requests at the moment"}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {actions.map((action, i) => (
          <Link
            key={action.to}
            to={action.to}
            className={cn(
              "group relative overflow-hidden rounded-[2rem] p-8 text-white shadow-lg transition-all hover:-translate-y-1 hover:shadow-2xl",
              action.tone,
              "animate-slide-up"
            )}
            style={{ animationDelay: `${i * 100}ms`, animationFillMode: "both" }}
          >
            <div className="absolute right-0 top-0 -mr-8 -mt-8 h-32 w-32 rounded-full bg-white/10 blur-2xl transition-transform group-hover:scale-150" />

            <div className="relative z-10 flex h-full flex-col justify-between gap-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 shadow-inner backdrop-blur-sm transition-transform group-hover:scale-110 group-hover:rotate-3">
                <action.icon size={28} className="text-white" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight">{action.title}</h2>
                <p className="mt-2 font-medium text-white/80">{action.desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <div className="rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-sand-200">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-coral">Reporter Notifications</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink">Incoming Claims</h2>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-coral/10 text-coral">
              <Inbox size={26} />
            </div>
          </div>

          {loadingClaims ? (
            <div className="mt-8 flex h-40 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-sand-200 border-t-brand-primary"></div>
            </div>
          ) : claimError ? (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {claimError}
            </div>
          ) : incomingClaims.length > 0 ? (
            <div className="mt-8 space-y-4">
              {incomingClaims.map((claim) => (
                <div key={claim.id} className="rounded-2xl border border-sand-200 bg-sand-50 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-ink">{claim.itemTitle || `Item #${claim.itemId}`}</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Claim from <span className="font-semibold text-ink">{claim.claimantName || `User #${claim.claimantId}`}</span>
                      </p>
                    </div>
                    <span className={cn(
                      "rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
                      claim.status === "PENDING" && "bg-amber-100 text-amber-700",
                      claim.status === "APPROVED" && "bg-green-100 text-green-700",
                      claim.status === "REJECTED" && "bg-slate-200 text-slate-600"
                    )}>
                      {claim.status}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-600">{claim.message}</p>
                  <p className="mt-3 text-xs text-slate-500">Requested on {formatDateTime(claim.createdAt)}</p>

                  {claim.status === "PENDING" && (
                    <div className="mt-4 rounded-2xl border border-pine/20 bg-white p-4">
                      <p className="text-sm font-semibold text-ink">Contact the claimant directly</p>
                      <p className="mt-1 text-sm text-slate-600">
                        Reach out by mobile number to verify details and arrange the handover.
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-2 rounded-full bg-pine/10 px-4 py-2 text-sm font-semibold text-pine">
                          <Phone size={16} />
                          {claim.claimantPhone || "Phone number not available"}
                        </span>
                        {claim.claimantPhone && (
                          <a
                            href={`tel:${claim.claimantPhone}`}
                            className="rounded-full bg-pine px-4 py-2 text-sm font-semibold text-white transition hover:bg-pine/90"
                          >
                            Call claimant
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-sand-200 bg-sand-50 p-10 text-center text-slate-500">
              No claim requests have reached your lost-item posts yet.
            </div>
          )}
        </div>

        <div className="rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-sand-200">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-pine">Claim Updates</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink">Outgoing Claims</h2>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pine/10 text-pine">
              <SendHorizontal size={24} />
            </div>
          </div>

          {loadingClaims ? (
            <div className="mt-8 flex h-40 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-sand-200 border-t-brand-primary"></div>
            </div>
          ) : claimError ? (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {claimError}
            </div>
          ) : outgoingClaims.length > 0 ? (
            <div className="mt-8 space-y-4">
              {outgoingClaims.map((claim) => (
                <div key={claim.id} className="rounded-2xl border border-sand-200 bg-sand-50 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-ink">{claim.itemTitle || `Item #${claim.itemId}`}</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Reporter <span className="font-semibold text-ink">{claim.posterName || `User #${claim.posterId}`}</span>
                      </p>
                    </div>
                    <span className={cn(
                      "rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
                      claim.status === "PENDING" && "bg-amber-100 text-amber-700",
                      claim.status === "APPROVED" && "bg-green-100 text-green-700",
                      claim.status === "REJECTED" && "bg-slate-200 text-slate-600"
                    )}>
                      {claim.status}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">Requested on {formatDateTime(claim.createdAt)}</p>

                  {claim.status === "APPROVED" && (
                    <p className="mt-4 text-sm font-medium text-pine">
                      Approved on {formatDateTime(claim.resolvedAt)}. The reporter has handed this item over to you.
                    </p>
                  )}

                  {claim.status === "PENDING" && (
                    <div className="mt-4 rounded-2xl border border-sand-200 bg-white p-4">
                      <p className="text-sm text-slate-600">
                        Waiting for the reporter to contact you and coordinate the handover.
                      </p>
                      {claim.posterPhone && (
                        <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-sand-50 px-4 py-2 text-sm font-semibold text-ink">
                          <Phone size={16} />
                          {claim.posterPhone}
                        </p>
                      )}
                    </div>
                  )}

                  {claim.status === "REJECTED" && (
                    <p className="mt-4 text-sm text-slate-600">
                      This claim was not approved. You can continue browsing other lost items.
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-sand-200 bg-sand-50 p-10 text-center text-slate-500">
              You have not sent any claim requests yet.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
