"use client";

import { useState, useRef } from "react";

type Props = {
  onFileSelect: (file: File) => void;
};

export function UploadCSV({ onFileSelect }: Props) {
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      setError("Please select a CSV file");
      return;
    }

    onFileSelect(file);
  }

  function handleClick() {
    inputRef.current?.click();
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <input
        ref={inputRef}
        id="csv-upload"
        type="file"
        accept=".csv"
        onChange={handleChange}
        className="sr-only"
        aria-describedby={error ? "upload-error" : undefined}
      />

      <button
        type="button"
        onClick={handleClick}
        className="rounded bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-700"
      >
        Select CSV file
      </button>

      {error && (
        <p id="upload-error" role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
