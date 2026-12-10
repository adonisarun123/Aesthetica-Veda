import { CmsPage, cmsMetadata } from "@/components/CmsPage";
import { CtaBand } from "@/components/CtaBand";

export const generateMetadata = () => cmsMetadata("/about");

export default function AboutPage() {
  return (
    <CmsPage path="/about">
      <CtaBand
        title="See how we can help"
        text="Request a consultation and our reception team will call you to arrange a visit with the right specialist."
        secondary={{ href: "/our-team", label: "Meet our clinicians" }}
      />
    </CmsPage>
  );
}
