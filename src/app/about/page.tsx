import { CmsPage, RequestLink, cmsMetadata } from "@/components/CmsPage";

export const generateMetadata = () => cmsMetadata("/about");

export default function AboutPage() {
  return <CmsPage path="/about"><RequestLink /></CmsPage>;
}
