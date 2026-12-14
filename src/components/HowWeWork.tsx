export default function HowWeWork() {
  const steps = ["Discovery", "UI/UX Design", "Agile Development", "Testing & Launch"];
  return (
    <section id="how-we-work" className="py-20 bg-navy text-white">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-heading text-3xl font-bold text-center mb-8">How We Work</h2>
        <div className="grid md:grid-cols-4 gap-4">
          {steps.map((s, i) => (
            <div key={s} className="bg-white/5 p-6 rounded-xl">
              <div className="text-orange font-bold text-2xl">{i + 1}</div>
              <div className="font-semibold mt-2">{s}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
