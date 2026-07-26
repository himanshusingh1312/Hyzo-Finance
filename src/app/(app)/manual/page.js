import { Suspense } from "react";
import ManualEntryForm from "@/components/manual/ManualEntryForm";

export default function ManualEntryPage() {
  return (
    <section>
      <Suspense>
        <ManualEntryForm />
      </Suspense>
    </section>
  );
}
