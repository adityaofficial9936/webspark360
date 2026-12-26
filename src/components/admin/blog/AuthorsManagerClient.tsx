"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Sparkles, UserCheck, UserPlus } from "lucide-react";
import { saveBlogAuthorAction, seedFounderAuthorAction } from "@/actions/blog";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { Input, Textarea } from "@/components/ui/input";
import { slugifyText } from "@/lib/blog-workflow";

export interface AuthorAdminRow {
  id: string;
  name: string;
  slug: string;
  designation: string;
  bio: string;
  avatarImage: string | null;
  expertise: string[];
  schemaPersonId: string | null;
  socialLinks: Record<string, string> | null;
  isActive: boolean;
  postCount: number;
}

export function AuthorsManagerClient({
  authors,
  isAdmin,
  schemaReady,
}: {
  authors: AuthorAdminRow[];
  isAdmin: boolean;
  schemaReady: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editId, setEditId] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [designation, setDesignation] = useState("");
  const [bio, setBio] = useState("");
  const [avatarImage, setAvatarImage] = useState("");
  const [expertiseText, setExpertiseText] = useState("");
  const [schemaPersonId, setSchemaPersonId] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [xUrl, setXUrl] = useState("");
  const [youtube, setYoutube] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  function editAuthor(a: AuthorAdminRow) {
    setEditId(a.id);
    setName(a.name);
    setSlug(a.slug);
    setDesignation(a.designation);
    setBio(a.bio);
    setAvatarImage(a.avatarImage || "");
    setExpertiseText(a.expertise.join(", "));
    setSchemaPersonId(a.schemaPersonId || "");
    setLinkedin(a.socialLinks?.linkedin || "");
    setXUrl(a.socialLinks?.x || "");
    setYoutube(a.socialLinks?.youtube || "");
    setIsActive(a.isActive);
    setErrorMsg("");
  }

  function reset() {
    setEditId("");
    setName("");
    setSlug("");
    setDesignation("");
    setBio("");
    setAvatarImage("");
    setExpertiseText("");
    setSchemaPersonId("");
    setLinkedin("");
    setXUrl("");
    setYoutube("");
    setIsActive(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    startTransition(async () => {
      const res = await saveBlogAuthorAction({
        id: editId || undefined,
        name,
        slug,
        designation,
        bio,
        avatarImage,
        expertise: expertiseText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        schemaPersonId,
        linkedin,
        x: xUrl,
        instagram: "",
        youtube,
        isActive,
      });
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      reset();
      setToastMsg("Author profile saved.");
      router.refresh();
    });
  }

  function handleSeedFounder() {
    setErrorMsg("");
    startTransition(async () => {
      const res = await seedFounderAuthorAction();
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      setToastMsg("Aditya Yadav founder profile initialized.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">
            Blog Authors &amp; Bylines
          </h1>
          <p className="mt-1 text-sm text-muted">
            Link genuine WebSpark360 authors to <code className="font-mono text-xs">BlogPosting</code> schema and transparent E-E-A-T credentials.
          </p>
        </div>
        {isAdmin && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending || !schemaReady}
            onClick={handleSeedFounder}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Add Aditya Yadav (Founder)
          </Button>
        )}
      </div>

      {!isAdmin && (
        <div className="rounded-card border border-border bg-white p-4 text-sm text-muted">
          Only administrators can create or edit author profiles. You can view existing authors below and assign them when drafting posts.
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-btn border border-danger/40 bg-red-50 px-4 py-3 text-sm font-medium text-danger"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {isAdmin && (
          <section className="rounded-card border border-border bg-white p-5 shadow-xs lg:col-span-5">
            <h2 className="flex items-center gap-2 font-heading text-base font-bold text-ink">
              <UserPlus className="h-4 w-4 text-accent" aria-hidden="true" />
              {editId ? "Edit Author" : "Create Author Profile"}
            </h2>
            <form onSubmit={handleSave} className="mt-4 space-y-3">
              <Input
                label="Full Name"
                value={name}
                placeholder="Aditya Yadav"
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editId) setSlug(slugifyText(e.target.value));
                }}
              />
              <Input
                label="Author Slug"
                value={slug}
                placeholder="aditya-yadav"
                onChange={(e) => setSlug(slugifyText(e.target.value))}
              />
              <Input
                label="Designation"
                value={designation}
                placeholder="Founder & CEO"
                onChange={(e) => setDesignation(e.target.value)}
              />
              <Textarea
                label="Author Bio (honest factual background)"
                value={bio}
                className="min-h-[92px]"
                onChange={(e) => setBio(e.target.value)}
              />
              <Input
                label="Expertise Areas (comma-separated)"
                value={expertiseText}
                placeholder="Next.js, Technical SEO, Custom Software"
                onChange={(e) => setExpertiseText(e.target.value)}
              />
              <Input
                label="Avatar Path or HTTPS URL (optional)"
                value={avatarImage}
                placeholder="/images/..."
                onChange={(e) => setAvatarImage(e.target.value)}
              />
              <Input
                label="Schema @id Link (e.g., https://webspark360.com/#founder)"
                value={schemaPersonId}
                placeholder="https://webspark360.com/#founder"
                onChange={(e) => setSchemaPersonId(e.target.value)}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="LinkedIn URL"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                />
                <Input
                  label="YouTube / Social URL"
                  value={youtube}
                  onChange={(e) => setYoutube(e.target.value)}
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                Active author
              </label>
              <div className="flex gap-2 pt-1">
                <Button type="submit" disabled={pending || !schemaReady} className="flex-1">
                  {editId ? "Save Changes" : "Save Author"}
                </Button>
                {editId && (
                  <Button type="button" variant="outline" onClick={reset}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </section>
        )}

        <section
          className={`space-y-4 ${isAdmin ? "lg:col-span-7" : "lg:col-span-12"}`}
        >
          {authors.map((a) => (
            <div
              key={a.id}
              className="rounded-card border border-border bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                    <h3 className="font-heading text-lg font-bold text-ink">
                      {a.name}
                    </h3>
                    <span className="rounded bg-bg-soft px-2 py-0.5 text-xs font-medium text-muted">
                      {a.designation}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{a.bio}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {a.expertise.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-border bg-bg-soft px-2.5 py-0.5 text-xs text-ink"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-muted">
                    Articles attributed: {a.postCount}
                    {a.schemaPersonId ? ` · @id: ${a.schemaPersonId}` : ""}
                  </p>
                </div>
                {isAdmin && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => editAuthor(a)}
                  >
                    Edit
                  </Button>
                )}
              </div>
            </div>
          ))}
          {authors.length === 0 && (
            <div className="rounded-card border border-border bg-white p-8 text-center text-sm text-muted">
              No author profiles created yet.
            </div>
          )}
        </section>
      </div>

      {toastMsg && <Toast message={toastMsg} dismiss={() => setToastMsg("")} />}
    </div>
  );
}
