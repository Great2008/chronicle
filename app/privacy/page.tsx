import SitePage, { pageMetadata } from "@/components/SitePage";

export const revalidate = 60;
export const generateMetadata = () => pageMetadata("privacy", "/privacy");

export default function PrivacyPage() {
  return <SitePage slug="privacy" />;
}
