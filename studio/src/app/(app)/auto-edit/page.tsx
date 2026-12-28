import { Suspense } from "react";
import { Page } from "@/components/shell/Page";
import { AutoEditStudio } from "@/components/ai/AutoEditStudio";

export const metadata = { title: "AI Edit" };

export default function AutoEditPage() {
  return (
    <Page>
      <Suspense>
        <AutoEditStudio />
      </Suspense>
    </Page>
  );
}
