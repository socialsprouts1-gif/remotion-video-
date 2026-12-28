import { Suspense } from "react";
import { QuickTools } from "@/components/tools/QuickTools";
import { Page } from "@/components/shell/Page";

export const metadata = { title: "Quick Tools" };

export default function ToolsPage() {
  return (
    <Page>
      <Suspense>
        <QuickTools />
      </Suspense>
    </Page>
  );
}
