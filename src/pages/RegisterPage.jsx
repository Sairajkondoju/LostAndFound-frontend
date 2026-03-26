import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create account");
    }
  };

  return (
    <section className="grid min-h-[calc(100vh-10rem)] gap-8 lg:grid-cols-[1.1fr,0.9fr] lg:items-center">
      <div className="rounded-[2rem] bg-ink p-8 text-white shadow-xl">
        <p className="text-sm uppercase tracking-[0.35em] text-coral">Join The Network</p>
        <h1 className="mt-4 font-display text-4xl leading-tight">
          Create your campus lost-and-found account.
        </h1>
        <p className="mt-4 max-w-lg text-sm text-slate-200">
          Register to report missing belongings, upload item photos, track matches, and submit claim requests
          from one place.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-white/10 p-4">
            <p className="font-display text-lg">Report Faster</p>
            <p className="mt-2 text-sm text-slate-200">Share item details, date, location, and images in minutes.</p>
          </div>
          <div className="rounded-3xl bg-white/10 p-4">
            <p className="font-display text-lg">Recover Smarter</p>
            <p className="mt-2 text-sm text-slate-200">Search found items and send secure claim requests.</p>
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-8 shadow-xl ring-1 ring-sand-100">
        <h2 className="font-display text-3xl text-pine">Register</h2>
        <p className="mt-2 text-sm text-slate-500">Use your campus details to create an account.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <input
            name="name"
            className="w-full rounded-2xl border border-sand-100 px-4 py-3"
            placeholder="Full name"
            value={form.name}
            onChange={handleChange}
          />
          <input
            name="email"
            className="w-full rounded-2xl border border-sand-100 px-4 py-3"
            placeholder="Email address"
            type="email"
            value={form.email}
            onChange={handleChange}
          />
          <input
            name="phone"
            className="w-full rounded-2xl border border-sand-100 px-4 py-3"
            placeholder="Phone number"
            value={form.phone}
            onChange={handleChange}
          />
          <input
            name="password"
            className="w-full rounded-2xl border border-sand-100 px-4 py-3"
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={handleChange}
          />
          <input
            name="confirmPassword"
            className="w-full rounded-2xl border border-sand-100 px-4 py-3"
            placeholder="Confirm password"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="w-full rounded-2xl bg-coral px-4 py-3 font-semibold text-white">Create account</button>
        </form>
        <p className="mt-6 text-sm text-slate-500">
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-pine">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
