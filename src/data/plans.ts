export const planCategories = ["Web & App Plans", "AI Chatbot & Software Plans"] as const;

export const plans = {
  "Web & App Plans": [
    { name: "Starter", price: "₹15,000", popular: false, deliverables: ["5-page responsive website", "Mobile-first design", "Contact form", "Basic SEO"], timeline: "1-2 weeks", support: "1 month" },
    { name: "Growth", price: "₹35,000", popular: true, deliverables: ["10+ pages", "CMS integration", "E-commerce ready", "Advanced SEO", "Analytics"], timeline: "3-4 weeks", support: "3 months" },
    { name: "Custom/Enterprise", price: "Contact us", popular: false, deliverables: ["Full-stack web app", "Custom APIs", "Admin dashboard", "Cloud deployment"], timeline: "6-12 weeks", support: "6 months" },
  ],
  "AI Chatbot & Software Plans": [
    { name: "Starter", price: "₹20,000", popular: false, deliverables: ["Website FAQ chatbot", "Basic flows", "Email capture"], timeline: "1-2 weeks", support: "1 month" },
    { name: "Growth", price: "₹50,000", popular: true, deliverables: ["WhatsApp + Instagram automation", "CRM integration", "Analytics dashboard"], timeline: "3-4 weeks", support: "3 months" },
    { name: "Custom/Enterprise", price: "Contact us", popular: false, deliverables: ["Custom CRM/HRM/billing", "Gen AI workflows", "Dedicated support"], timeline: "8-16 weeks", support: "12 months" },
  ],
};
