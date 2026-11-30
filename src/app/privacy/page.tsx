import type { Metadata } from "next";
import { PageTransition } from "@/components/site/page-transition";
import { PageIntro, Section } from "@/components/site/primitives";
import { siteStyles } from "@/components/site/styles";
import { pageMetadata } from "@/lib/seo";

const description = "How this website collects, uses and protects personal information.";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description,
  path: "/privacy",
});

export default function Privacy() {
  return (
    <PageTransition>
      <PageIntro title="Privacy policy.">
        <p>{description}</p>
        <p className="text-meta text-muted-foreground">Effective: November 27, 2026</p>
      </PageIntro>
      <Section labelledBy="privacy-information">
        <div className={siteStyles.editorialRow}>
          <h2 id="privacy-information" className={siteStyles.sectionTitle}>Information we collect.</h2>
          <div className={siteStyles.copy}>
            <p>This website is operated by Miki Lombardi. It may collect information you provide directly, such as your email address when you subscribe to the newsletter or contact me.</p>
            <p>It may also collect limited technical and usage information, including browser or device data, approximate location, page visits and interactions. This can occur through hosting infrastructure and configured analytics services.</p>
          </div>
        </div>
      </Section>
      <Section labelledBy="privacy-use">
        <div className={siteStyles.editorialRow}>
          <h2 id="privacy-use" className={siteStyles.sectionTitle}>How it is used.</h2>
          <div className={siteStyles.copy}>
            <p>Information is used to operate and secure the website, respond to enquiries, send newsletter messages you explicitly request, measure site usage and improve content and functionality.</p>
            <p>Newsletter subscriptions use double opt-in. Confirmation is required before a subscription is considered active.</p>
          </div>
        </div>
      </Section>
      <Section labelledBy="privacy-services">
        <div className={siteStyles.editorialRow}>
          <h2 id="privacy-services" className={siteStyles.sectionTitle}>Services and analytics.</h2>
          <div className={siteStyles.copy}>
            <p>The website may use Google Analytics and Umami to understand aggregate usage. It may use Brevo to store and process newsletter subscriptions and confirmation emails. Hosting and delivery providers may process request logs and connection information needed to serve and protect the site.</p>
            <p>These providers have their own privacy practices. Information is shared with them only as needed to provide their services or comply with applicable law.</p>
          </div>
        </div>
      </Section>
      <Section labelledBy="privacy-cookies">
        <div className={siteStyles.editorialRow}>
          <h2 id="privacy-cookies" className={siteStyles.sectionTitle}>Cookies and similar technology.</h2>
          <div className={siteStyles.copy}>
            <p>Analytics and third-party services may use cookies or similar identifiers to recognize activity and produce usage measurements. Browser settings can block or remove cookies. Blocking analytics cookies may not affect core website functionality.</p>
          </div>
        </div>
      </Section>
      <Section labelledBy="privacy-sharing">
        <div className={siteStyles.editorialRow}>
          <h2 id="privacy-sharing" className={siteStyles.sectionTitle}>Sharing and retention.</h2>
          <div className={siteStyles.copy}>
            <p>Personal information is not sold. It may be disclosed to service providers, as required by law, or to protect the rights and safety of visitors and the website.</p>
            <p>Data is retained only as long as needed for the purpose collected, to maintain records where required, or while a newsletter subscription remains active. You can ask for newsletter data to be removed.</p>
          </div>
        </div>
      </Section>
      <Section labelledBy="privacy-rights">
        <div className={siteStyles.editorialRow}>
          <h2 id="privacy-rights" className={siteStyles.sectionTitle}>Your choices and rights.</h2>
          <div className={siteStyles.copy}>
            <p>Depending on where you live, you may have rights to access, correct, delete or transfer your personal information, object to or restrict certain processing, or withdraw consent. You may unsubscribe from newsletters using the confirmation or unsubscribe link supplied with them.</p>
            <p>To make a privacy request or ask a question, email <a className="underline underline-offset-4" href="mailto:me@mikilombardi.com">me@mikilombardi.com</a>. Identity verification may be required before sensitive requests are fulfilled.</p>
          </div>
        </div>
      </Section>
      <Section labelledBy="privacy-security">
        <div className={siteStyles.editorialRow}>
          <h2 id="privacy-security" className={siteStyles.sectionTitle}>Security and updates.</h2>
          <div className={siteStyles.copy}>
            <p>Reasonable technical and organizational measures are used to protect personal information. No internet service can guarantee absolute security.</p>
            <p>This page may be updated as the website or applicable requirements change. The effective date above identifies the latest revision.</p>
          </div>
        </div>
      </Section>
    </PageTransition>
  );
}
