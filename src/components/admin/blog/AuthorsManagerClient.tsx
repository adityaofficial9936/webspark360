"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { RotateCcw, Sparkles, UserCheck, UserPlus } from "lucide-react";
import { saveBlogAuthorAction, seedFounderAuthorAction } from "@/actions/blog";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/feedback";
import { Input, Textarea } from "@/components/ui/input";
import {
  slugifyText,
  validateAuthorFormClient,
  type AuthorFormFieldErrors,
} from "@/lib/blog-workflow";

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
  const nameInputRef = useRef<HTMLInputElement>(null);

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
  const [instagram, setInstagram] = useState("");
  const [youtube, setYoutube] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<AuthorFormFieldErrors>({});
  const [errorMsg, setErrorMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  const founderAuthor = authors.find((a) => a.slug === "aditya-yadav") || null;

  function clearFieldError(field: keyof AuthorFormFieldErrors) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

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
    setInstagram(a.socialLinks?.instagram || "");
    setYoutube(a.socialLinks?.youtube || "");
    setIsActive(a.isActive);
    setFieldErrors({});
    setErrorMsg("");
    requestAnimationFrame(() => {
      nameInputRef.current?.focus();
      nameInputRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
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
    setInstagram("");
    setYoutube("");
    setIsActive(true);
    setFieldErrors({});
    setErrorMsg("");
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    const payload = {
      id: editId || undefined,
      name: name.trim(),
      slug: (slug || slugifyText(name)).trim(),
      designation: designation.trim(),
      bio: bio.trim(),
      avatarImage: avatarImage.trim(),
      expertise: expertiseText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      schemaPersonId: schemaPersonId.trim(),
      linkedin: linkedin.trim(),
      x: xUrl.trim(),
      instagram: instagram.trim(),
      youtube: youtube.trim(),
      isActive,
    };

    const validation = validateAuthorFormClient(payload);
    if (!validation.ok) {
      setFieldErrors(validation.fieldErrors);
      setErrorMsg(validation.summary);
      if (validation.fieldErrors.name) {
        nameInputRef.current?.focus();
      }
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      const res = await saveBlogAuthorAction(payload);
      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      reset();
      setToastMsg(editId ? "Author profile updated cleanly." : "Author profile created cleanly.");
      router.refresh();
    });
  }

  function handleSeedOrEditFounder(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    setErrorMsg("");
    setFieldErrors({});

    if (founderAuthor) {
      editAuthor(founderAuthor);
      setToastMsg("Loaded Aditya Yadav into editor form.");
      return;
    }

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
            Link genuine WebSpark360 authors to <code className="font-mono text-xs">BlogPosting</code> schema and transparent E-E-A-T credentials. Avatar photos remain optional.
          </p>
        </div>
        {isAdmin && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending || !schemaReady}
            onClick={handleSeedOrEditFounder}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {founderAuthor ? "Edit Aditya Yadav Profile" : "Add Aditya Yadav (Founder)"}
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
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-heading text-base font-bold text-ink">
                <UserPlus className="h-4 w-4 text-accent" aria-hidden="true" />
                {editId ? "Edit Author Profile" : "Create Author Profile"}
              </h2>
              {(editId || name || bio) && (
                <button
                  type="button"
                  onClick={() => {
                    reset();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted hover:text-ink"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>

            {!editId && founderAuthor && (
              <p className="mt-2 rounded-btn border border-border bg-bg-soft px-3 py-2 text-xs text-muted">
                Note: Click <strong className="text-ink">Edit</strong> on an author card to update existing details (such as bio or social links), or fill out this form only when adding a second team author.
              </p>
            )}

            <form onSubmit={handleSave} noValidate className="mt-4 space-y-3">
              <Input
                ref={nameInputRef}
                label="Full Name *"
                value={name}
                error={fieldErrors.name}
                placeholder="Aditya Yadav"
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  clearFieldError("name");
                  if (!editId) {
                    setSlug(slugifyText(val));
                    clearFieldError("slug");
                  }
                }}
              />
              <Input
                label="Author Slug *"
                value={slug}
                error={fieldErrors.slug}
                placeholder="aditya-yadav"
                onChange={(e) => {
                  setSlug(slugifyText(e.target.value));
                  clearFieldError("slug");
                }}
              />
              <Input
                label="Designation *"
                value={designation}
                error={fieldErrors.designation}
                placeholder="Founder & CEO"
                onChange={(e) => {
                  setDesignation(e.target.value);
                  clearFieldError("designation");
                }}
              />
              <Textarea
                label="Author Bio (honest factual background, min 10 chars) *"
                value={bio}
                error={fieldErrors.bio}
                placeholder="Founder & CEO of WebSpark360 in Noida, Uttar Pradesh..."
                className="min-h-[92px]"
                onChange={(e) => {
                  setBio(e.target.value);
                  clearFieldError("bio");
                }}
              />
              <Input
                label="Expertise Areas (comma-separated)"
                value={expertiseText}
                placeholder="Next.js, Technical SEO, Custom Software"
                onChange={(e) => setExpertiseText(e.target.value)}
              />
              <Input
                label="Avatar Path or HTTPS URL (optional — leaves clean initials badge if blank)"
                value={avatarImage}
                error={fieldErrors.avatarImage}
                placeholder="Optional (leave blank if not uploading a photo)"
                onChange={(e) => {
                  setAvatarImage(e.target.value);
                  clearFieldError("avatarImage");
                }}
              />
              <Input
                label="Schema @id Link (optional, e.g., https://webspark360.com/#founder)"
                value={schemaPersonId}
                error={fieldErrors.schemaPersonId}
                placeholder="https://webspark360.com/#founder"
                onChange={(e) => {
                  setSchemaPersonId(e.target.value);
                  clearFieldError("schemaPersonId");
                }}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="LinkedIn URL (optional)"
                  value={linkedin}
                  error={fieldErrors.linkedin}
                  onChange={(e) => {
                    setLinkedin(e.target.value);
                    clearFieldError("linkedin");
                  }}
                />
                <Input
                  label="YouTube URL (optional)"
                  value={youtube}
                  error={fieldErrors.youtube}
                  onChange={(e) => {
                    setYoutube(e.target.value);
                    clearFieldError("youtube");
                  }}
                />
                <Input
                  label="X / Twitter URL (optional)"
                  value={xUrl}
                  error={fieldErrors.x}
                  onChange={(e) => {
                    setXUrl(e.target.value);
                    clearFieldError("x");
                  }}
                />
                <Input
                  label="Instagram URL (optional)"
                  value={instagram}
                  error={fieldErrors.instagram}
                  onChange={(e) => {
                    setInstagram(e.target.value);
                    clearFieldError("instagram");
                  }}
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
                  {editId ? "Save Changes" : "Save New Author"}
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
          {authors.map((a) => {
            const isBeingEdited = editId === a.id;
            return (
              <div
                key={a.id}
                className={`rounded-card border bg-white p-5 shadow-xs transition-colors ${
                  isBeingEdited ? "border-accent ring-1 ring-accent/25" : "border-border"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <UserCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                      <h3 className="font-heading text-lg font-bold text-ink">
                        {a.name}
                      </h3>
                      <span className="rounded bg-bg-soft px-2 py-0.5 text-xs font-medium text-muted">
                        {a.designation}
                      </span>
                      {!a.avatarImage && (
                        <span className="rounded border border-border px-2 py-0.5 text-[11px] text-muted">
                          Initials badge (no avatar photo)
                        </span>
                      )}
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
                      variant={isBeingEdited ? "default" : "outline"}
                      size="sm"
                      onClick={() => editAuthor(a)}
                    >
                      {isBeingEdited ? "Editing" : "Edit"}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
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
