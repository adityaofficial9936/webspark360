"use client";
import { useState } from "react";
import axios from "axios";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

export default function InquiryForm() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", serviceCategory: "", plan: "Not Sure", budget: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [waUrl, setWaUrl] = useState("");

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name) e.name = "Required";
    if (!form.phone) e.phone = "Required";
    if (!form.email) e.email = "Required";
    if (!form.serviceCategory) e.serviceCategory = "Required";
    if (!form.message) e.message = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    setLoading(true);
    const msg = `Name: ${form.name}\nPhone: ${form.phone}\nService: ${form.serviceCategory}\nPlan: ${form.plan}\nBudget: ${form.budget}\nRequirements: ${form.message}`;
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    setWaUrl(url);
    try {
      await axios.post("/api/inquiries", form);
      setSuccess(true);
      window.open(url, "_blank");
    } catch {
      setSuccess(false);
      setErrors({ api: "Failed to save, but you can still contact us on WhatsApp." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-coolgray">
      <div className="max-w-2xl mx-auto px-4">
        <h2 className="font-heading text-3xl font-bold text-center mb-6">Start Your Project</h2>
        {success && <p className="text-green-600 text-center mb-4">Saved! Opening WhatsApp...</p>}
        {errors.api && <p className="text-red-600 text-center mb-4">{errors.api}</p>}
        <div className="space-y-3">
          {(["name", "phone", "email"] as const).map((f) => (
            <div key={f}>
              <input className="w-full p-3 rounded border" placeholder={f} value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
              {errors[f] && <span className="text-red-500 text-xs">{errors[f]}</span>}
            </div>
          ))}
          <select className="w-full p-3 rounded border" value={form.serviceCategory} onChange={(e) => setForm({ ...form, serviceCategory: e.target.value })}>
            <option value="">Service Category</option>
            <option>Website & Full-Stack Development</option>
            <option>Mobile App Development</option>
            <option>AI Chatbots & Custom Software</option>
            <option>UI/UX, Cloud & Digital Growth</option>
            <option>Custom / Multiple</option>
          </select>
          {errors.serviceCategory && <span className="text-red-500 text-xs">{errors.serviceCategory}</span>}
          <select className="w-full p-3 rounded border" value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })}>
            <option>Starter</option><option>Growth</option><option>Custom</option><option>Not Sure</option>
          </select>
          <input className="w-full p-3 rounded border" placeholder="Budget Range" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
          <textarea className="w-full p-3 rounded border" placeholder="Requirements" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          {errors.message && <span className="text-red-500 text-xs">{errors.message}</span>}
          <button onClick={submit} disabled={loading} className="w-full bg-orange text-white py-3 rounded-lg font-semibold">
            {loading ? "Submitting..." : "Submit"}
          </button>
          {waUrl && <a href={waUrl} target="_blank" className="block text-center text-cyan">Open WhatsApp</a>}
        </div>
      </div>
    </section>
  );
}
