import { Suspense } from "react";
import { AssetsLibrary } from "@/components/assets/AssetsLibrary";
import { Page } from "@/components/shell/Page";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "My Files" };

export default function AssetsPage() {
  return (
    <Page>
      <PageHeader title="My Files" />
      <Suspense>
        <AssetsLibrary />
      </Suspense>
    </Page>
  );
}
