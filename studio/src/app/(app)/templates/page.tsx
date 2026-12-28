import { TemplatesBrowser } from "@/components/projects/TemplatesBrowser";
import { Page } from "@/components/shell/Page";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Templates" };

export default function TemplatesPage() {
  return (
    <Page>
      <PageHeader title="Templates" />
      <TemplatesBrowser />
    </Page>
  );
}
