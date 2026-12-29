import { Page } from "@/components/shell/Page";
import { PageHeader } from "@/components/ui";
import { BrandKits } from "@/components/brand/BrandKits";

export const metadata = { title: "Brand Kit" };

export default function BrandPage() {
  return (
    <Page>
      <PageHeader title="Brand Kit" />
      <BrandKits />
    </Page>
  );
}
