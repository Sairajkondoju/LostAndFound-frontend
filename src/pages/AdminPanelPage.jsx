import { useEffect, useState } from "react";
import client from "../api/client";
import { formatDateTime } from "../utils/helpers";

export default function AdminPanelPage() {
  const [claims, setClaims] = useState([]);

  const loadClaims = async () => {
    const { data } = await client.get("/admin/claims");
    setClaims(data);
  };

  useEffect(() => {
    loadClaims();
  }, []);

  const approve = async (id) => {
    await client.patch(`/admin/claims/${id}/approve`);
    loadClaims();
  };

  return (
    <section className="space-y-6">
      <h1 className="font-display text-3xl text-pine">Admin Claim Review</h1>
      <div className="space-y-4">
        {claims.map((claim) => (
          <div key={claim.id} className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-sand-100">
            <p>Claim #{claim.id}</p>
            <p>Item ID: {claim.itemId}</p>
            <p>Poster ID: {claim.posterId}</p>
            <p>Claimer ID: {claim.claimantId}</p>
            <p>Message: {claim.message}</p>
            <p>Created At: {formatDateTime(claim.createdAt)}</p>
            <p>Status: {claim.status}</p>
            {claim.status === "PENDING" && (
              <button className="mt-4 rounded-full bg-pine px-4 py-2 text-white" onClick={() => approve(claim.id)}>
                Approve
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
