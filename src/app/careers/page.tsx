import { CmsPage, cmsMetadata } from "@/components/CmsPage";
import { CtaBand } from "@/components/CtaBand";
import { CENTRAL_EMAIL } from "@/lib/site";

export const generateMetadata = () => cmsMetadata("/careers");

export default function CareersPage() {
  return (
    <CmsPage path="/careers">
      <CtaBand
        title="Interested in joining us?"
        text="Send your CV and a short note about the role you are looking for. Our team will get in touch if there is a fit."
        primary={{ href: `mailto:${CENTRAL_EMAIL}?subject=${encodeURIComponent("Careers at Aesthetica Veda")}`, label: "Email your CV" }}
        secondary={{ href: "/about", label: "About us" }}
      />
    </CmsPage>
  );
}
