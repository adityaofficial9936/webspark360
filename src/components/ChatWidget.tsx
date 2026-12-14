"use client";
import { useState } from "react";
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open && <div className="bg-white shadow-xl rounded-xl p-4 w-72 mb-2">Hi! Ask about services, pricing, timelines. <a href="#contact" className="text-orange">Get a Quote</a></div>}
      <button onClick={() => setOpen(!open)} className="bg-orange text-white rounded-full w-12 h-12">AI</button>
    </div>
  );
}
