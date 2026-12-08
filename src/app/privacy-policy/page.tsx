import { CmsPage, cmsMetadata } from "@/components/CmsPage";

export const generateMetadata = () => cmsMetadata("/privacy-policy");

export default function PrivacyPage() {
  return <CmsPage path="/privacy-policy"></CmsPage>;
}
