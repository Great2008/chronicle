import SitePage, { pageMetadata } from "@/components/SitePage";

export const revalidate = 60;
export const generateMetadata = () => pageMetadata("submissions", "/submissions");

export default function SubmissionsPage() {
  return <SitePage slug="submissions" />;
}
