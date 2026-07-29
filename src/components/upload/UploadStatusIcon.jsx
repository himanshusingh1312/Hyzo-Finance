import { CheckCircle2, CircleAlert, Loader2, ScanText } from "lucide-react";

export default function UploadStatusIcon({ status, size = 16 }) {
  if (status === "uploading" || status === "reading") {
    return <Loader2 className="animate-spin text-zinc-400" size={size} />;
  }
  if (status === "error" || status === "extract-failed") {
    return <CircleAlert className="text-red-500" size={size} />;
  }
  if (status === "read") return <ScanText className="text-emerald-500" size={size} />;
  return <CheckCircle2 className="text-emerald-500" size={size} />;
}
