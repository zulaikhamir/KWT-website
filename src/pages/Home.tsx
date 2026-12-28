import PageContainer from "@/components/layout/PageContainer";
import SEO from "@/components/shared/SEO";
import { siteUrl } from "@/config/site";
import LakeStory     from "@/components/sections/home/LakeStory";
import Talim         from "@/components/sections/home/Talim";
import AboutKWT      from "@/components/sections/home/AboutKWT";
import MeetupFeature from "@/components/sections/home/MeetupFeature";
import WhereWeAre    from "@/components/sections/home/WhereWeAre";
import Seasons       from "@/components/sections/home/Seasons";

export default function Home() {
  return (
    <PageContainer>
      <SEO
        title="Home"
        description="KWT is a community of Kashmiri women in technology. We provide mentorship, networking opportunities, career resources, and support to help women thrive in tech careers."
        url={siteUrl("/")}
        keywords="Kashmir women tech community, women in tech Kashmir, tech mentorship"
      />
      <LakeStory />
      <Talim />
      <AboutKWT />
      <MeetupFeature />
      <WhereWeAre />
      <Seasons />
    </PageContainer>
  );
}
