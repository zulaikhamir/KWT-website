import PageContainer from "@/components/layout/PageContainer";
import SEO from "@/components/shared/SEO";
import { siteUrl } from "@/config/site";
import Header from "@/components/sections/get-involved/Header";
import Details from "@/components/sections/get-involved/Details";
import FAQ from "@/components/sections/get-involved/FAQ";

export default function GetInvolved() {
  return (
    <PageContainer>
      <SEO
        title="Get Involved"
        description="Join Kashmiri Women in Tech as a member, volunteer, partner, or sponsor, and find answers to common questions about membership and events."
        url={siteUrl("/get-involved")}
        keywords="join KWT, become a member, volunteer opportunities, partnership, sponsorship, support women in tech, KWT FAQ, membership questions"
      />
      <Header />
      <Details />
      <FAQ />
    </PageContainer>
  );
}
