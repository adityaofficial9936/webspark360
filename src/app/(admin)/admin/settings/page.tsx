import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { updateSettings } from "@/actions/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireRole([Role.ADMIN]);
  const rows = await prisma.setting.findMany();
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  async function saveAction(formData: FormData) {
    "use server";
    await updateSettings({
      siteName: String(formData.get("siteName") || "WebSpark360"),
      email: String(formData.get("email") || "hello@webspark360.com"),
      phone: String(formData.get("phone") || ""),
      whatsapp: String(formData.get("whatsapp") || ""),
      address: String(formData.get("address") || ""),
    });
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Site Settings</h1>
        <p className="text-sm text-slate-600">Global contact and branding settings.</p>
      </div>

      <form action={saveAction} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-slate-700">Site Name</label>
          <input name="siteName" defaultValue={map.siteName || "WebSpark360"} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Business Email</label>
          <input name="email" type="email" defaultValue={map.email || "hello@webspark360.com"} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Phone</label>
          <input name="phone" defaultValue={map.phone || ""} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">WhatsApp Number (digits only)</label>
          <input name="whatsapp" defaultValue={map.whatsapp || ""} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Address</label>
          <input name="address" defaultValue={map.address || ""} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <button type="submit" className="rounded-lg bg-electric px-4 py-2 text-sm font-medium text-white hover:bg-electric/90">
          Save Settings
        </button>
      </form>
    </div>
  );
}
