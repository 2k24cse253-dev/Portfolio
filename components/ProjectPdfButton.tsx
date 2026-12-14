"use client";

export default function ProjectPdfButton({ pdfUrl }: { pdfUrl?: string }) {
  if (!pdfUrl) return null;

  const filename = pdfUrl.split("/").pop() || "case-study.pdf";

  return (
    <a
      href={pdfUrl}
      download={filename}
      className="btn-primary display rounded-full px-6 py-3.5 text-center text-xs tracking-[0.16em] text-white"
    >
      Download PDF ↓
    </a>
  );
}
