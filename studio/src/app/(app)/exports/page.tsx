import { ExportsList } from "@/components/projects/ExportsList";
import { Page } from "@/components/shell/Page";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Exports" };

export default function ExportsPage() {
  return (
    <Page>
      <PageHeader title="Exports" />
      <ExportsList />
    </Page>
  );
}
