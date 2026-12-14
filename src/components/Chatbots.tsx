export default function Chatbots() {
  return (
    <section id="ai-chatbots" className="py-20 bg-coolgray">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-heading text-3xl font-bold text-center mb-8">AI Chatbots</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {["Website FAQ", "WhatsApp", "E-commerce assistant", "Instagram DM"].map((t) => (
            <div key={t} className="bg-white p-6 rounded-xl shadow">
              <h3 className="font-bold">{t}</h3>
              <p className="text-sm text-slate/70 mt-2">Automated, 24/7 customer engagement.</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
