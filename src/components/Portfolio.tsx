import { projects } from "@/data/projects";
export default function Portfolio() {
  return (
    <section id="portfolio" className="py-20 bg-coolgray">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-heading text-3xl font-bold text-center mb-8">Portfolio</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <div key={p.title} className="bg-white p-6 rounded-xl shadow">
              <h3 className="font-bold">{p.title}</h3>
              <p className="text-sm text-slate/70 mt-2">{p.desc}</p>
              <div className="mt-2 flex gap-2">{p.tags.map((t) => <span key={t} className="text-xs bg-indigo/10 text-indigo px-2 py-1 rounded">{t}</span>)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
