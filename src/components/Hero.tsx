export default function Hero() {
  return (
    <section className="pt-24 pb-20 bg-navy text-white">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <h1 className="font-heading text-4xl md:text-6xl font-bold">We Build High-Impact Websites, Mobile Apps & AI Chatbots.</h1>
        <p className="mt-4 text-white/70 max-w-2xl mx-auto">Full-stack engineering, AI automation and cloud delivery for startups and growing businesses.</p>
        <div className="mt-8 flex gap-4 justify-center flex-wrap">
          <a href="#contact" className="bg-orange px-6 py-3 rounded-lg font-semibold">Request Free Consultation</a>
          <a href="#services" className="border border-white/30 px-6 py-3 rounded-lg">Explore Services & Plans</a>
        </div>
        <div className="mt-10 flex gap-6 justify-center flex-wrap text-sm text-white/60">
          <span>24/7 AI Support Bots</span><span>Full-Stack Web & Mobile</span><span>Fast MVP Delivery</span>
        </div>
      </div>
    </section>
  );
}
