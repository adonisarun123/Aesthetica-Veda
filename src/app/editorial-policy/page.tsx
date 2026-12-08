import { CmsPage, cmsMetadata } from "@/components/CmsPage";

export const generateMetadata = () => cmsMetadata("/editorial-policy");

export default function EditorialPage() {
  return <CmsPage path="/editorial-policy"></CmsPage>;
}
