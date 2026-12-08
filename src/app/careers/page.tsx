import { CmsPage, cmsMetadata } from "@/components/CmsPage";

export const generateMetadata = () => cmsMetadata("/careers");

export default function CareersPage() {
  return <CmsPage path="/careers"></CmsPage>;
}
