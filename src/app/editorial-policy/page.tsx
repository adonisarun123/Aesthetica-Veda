import { CmsPage, cmsMetadata } from "@/components/CmsPage";
import { CtaBand } from "@/components/CtaBand";
import { CENTRAL_EMAIL } from "@/lib/site";

export const generateMetadata = () => cmsMetadata("/editorial-policy");

export default function EditorialPage() {
  return (
    <CmsPage path="/editorial-policy">
      <CtaBand
        title="Questions about this page?"
        text="Write to us and we will reply, or call any of our clinics."
        primary={{ href: `mailto:${CENTRAL_EMAIL}`, label: "Email us" }}
      />
    </CmsPage>
  );
}
