"use client";
import { useState } from "react";
import { servicePillars } from "@/data/services";

export default function Services() {
  const [active, setActive] = useState(0);
  return (
    <section id="services" className="py-20 bg-coolgray">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-heading text-3xl font-bold text-center mb-8">Our Services</h2>
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {servicePillars.map((p, i) => (
            <button key={p.id} onClick={() => setActive(i)} className={`px-4 py-2 rounded-lg text-sm ${active === i ? "bg-indigo text-white" : "bg-white text-slate"}`}>{p.title}</button>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {servicePillars[active].items.map((it) => (
            <div key={it} className="bg-white p-6 rounded-xl shadow flex justify-between items-center">
              <span>{it}</span>
              <a href="#contact" className="text-orange text-sm font-semibold">Inquire Now</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
