"use client";

import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";

export default function DropZone({ onFiles }) {
  const inputRef = useRef(null);
  const [isOver, setIsOver] = useState(false);

  function handleDrop(event) {
    event.preventDefault();
    setIsOver(false);
    onFiles(event.dataTransfer.files);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
      className={`rounded-2xl border-2 border-dashed p-10 text-center transition-all ${
        isOver
          ? "scale-[1.01] border-sky-400 bg-sky-50 dark:bg-sky-900/20"
          : "border-black/15 bg-white dark:border-white/15 dark:bg-zinc-900"
      }`}
    >
      <span
        className={`mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full transition-colors ${
          isOver ? "bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300" : "bg-black/5 text-zinc-400 dark:bg-white/10"
        }`}
      >
        <UploadCloud size={26} aria-hidden="true" />
      </span>
      <h3 className="font-medium">Upload your bills</h3>
      <p className="mx-auto mt-1 max-w-xs text-sm text-zinc-500 dark:text-zinc-400">
        Choose PDF or photo received on WhatsApp. You can select many bills together.
      </p>
      <label className={`mt-4 inline-flex cursor-pointer ${buttonClass({ variant: "primary", size: "lg" })}`}>
        Choose files
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,image/*"
          multiple
          hidden
          onChange={(e) => onFiles(e.target.files)}
        />
      </label>
    </div>
  );
}
