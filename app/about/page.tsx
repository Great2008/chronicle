import SitePage, { pageMetadata } from "@/components/SitePage";

export const revalidate = 60;
export const generateMetadata = () => pageMetadata("about", "/about");

export default function AboutPage() {
  return <SitePage slug="about" />;
}
