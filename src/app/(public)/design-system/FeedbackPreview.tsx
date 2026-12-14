"use client";

import { useState } from "react";
import { Dialog, Toast } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";

export function FeedbackPreview() {
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-wrap gap-5">
      <Dialog title="Dialog preview" trigger="Open dialog">
        <p>Press Escape or use the close button to return to the preview.</p>
      </Dialog>
      <Button variant="secondary" onClick={() => setShow(true)}>Show toast</Button>
      {show && <Toast message="Preview ready" dismiss={() => setShow(false)} />}
    </div>
  );
}
