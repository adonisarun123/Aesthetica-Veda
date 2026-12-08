import { CmsPage, cmsMetadata } from "@/components/CmsPage";

export const generateMetadata = () => cmsMetadata("/terms-and-conditions");

export default function TermsPage() {
  return <CmsPage path="/terms-and-conditions"></CmsPage>;
}
