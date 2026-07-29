import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { PendingUploadsProvider } from "@/lib/uploads/PendingUploadsContext";

export default function AppShell({ children }) {
  return (
    <PendingUploadsProvider>
      <div className="min-h-screen bg-gradient-to-br from-sky-50/70 via-white to-white p-3 dark:from-sky-950/10 dark:via-zinc-950 dark:to-zinc-950 sm:p-5">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
          <Sidebar />
          <main className="min-w-0 pb-10">
            <Topbar />
            <div className="animate-fade-in">{children}</div>
          </main>
        </div>
      </div>
    </PendingUploadsProvider>
  );
}
