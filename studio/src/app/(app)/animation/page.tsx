import { Page } from "@/components/shell/Page";
import { PageHeader } from "@/components/ui";
import { GenerationStudio } from "@/components/ai/GenerationStudio";

export const metadata = { title: "AI Animation" };

export default function AnimationStudio() {
  return (
    <Page>
      <PageHeader title="AI animation" />
      <GenerationStudio
        tabs={[
          { capability: "image-to-video", label: "Image to video", needsImage: true, promptLabel: "Describe the motion", placeholder: "The character walks toward the camera, turns around, smiles and waves" },
          { capability: "text-to-video", label: "Text to video", placeholder: "A paper-cut fox runs through an autumn forest, 2D animation, warm palette" },
        ]}
      />
    </Page>
  );
}
