import SitePage, { pageMetadata } from "@/components/SitePage";

export const revalidate = 60;
export const generateMetadata = () => pageMetadata("terms", "/terms");

export default function TermsPage() {
  return <SitePage slug="terms" />;
}
