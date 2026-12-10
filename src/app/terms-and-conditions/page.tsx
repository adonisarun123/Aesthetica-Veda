import { CmsPage, cmsMetadata } from "@/components/CmsPage";
import { CtaBand } from "@/components/CtaBand";
import { CENTRAL_EMAIL } from "@/lib/site";

export const generateMetadata = () => cmsMetadata("/terms-and-conditions");

export default function TermsPage() {
  return (
    <CmsPage path="/terms-and-conditions">
      <CtaBand
        title="Questions about this page?"
        text="Write to us and we will reply, or call any of our clinics."
        primary={{ href: `mailto:${CENTRAL_EMAIL}`, label: "Email us" }}
      />
    </CmsPage>
  );
}
