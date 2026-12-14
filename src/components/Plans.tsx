"use client";
import { useState } from "react";
import { plans, planCategories } from "@/data/plans";

export default function Plans() {
  const [cat, setCat] = useState(planCategories[0]);
  return (
    <section id="plans" className="py-20 bg-navy text-white">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-heading text-3xl font-bold text-center mb-6">Plans & Pricing</h2>
        <div className="flex justify-center gap-2 mb-8">
          {planCategories.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`px-4 py-2 rounded-lg text-sm ${cat === c ? "bg-cyan text-navy" : "bg-white/10"}`}>{c}</button>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {plans[cat as keyof typeof plans].map((p: any) => (
            <div key={p.name} className={`bg-white/5 border ${p.popular ? "border-orange" : "border-white/10"} rounded-xl p-6`}>
              {p.popular && <span className="text-orange text-xs font-bold">Most Popular</span>}
              <h3 className="font-heading text-xl font-bold mt-2">{p.name}</h3>
              <div className="text-2xl font-bold mt-2">{p.price}</div>
              <ul className="mt-4 space-y-1 text-sm text-white/70">
                {p.deliverables.map((d: string) => <li key={d}>• {d}</li>)}
              </ul>
              <div className="mt-4 text-xs text-white/50">Timeline: {p.timeline} · Support: {p.support}</div>
              <a href="#contact" className="mt-6 inline-block bg-orange px-4 py-2 rounded-lg text-sm font-semibold">Choose Plan</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
