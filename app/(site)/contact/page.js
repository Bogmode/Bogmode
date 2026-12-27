import { pageMeta } from "@/lib/meta";
import Crosshair from "@/components/Crosshair";
import Rise from "@/components/Rise";
import ContactForm from "@/components/ContactForm";
import { getSite } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({ title: "Contact", description: "Write to Bogdan about the Agent Setup Sprint, the Agents app or Drone Shepherd. I reply to everything.", path: "/contact" });

export default async function ContactPage({ searchParams }) {
  const [site, params] = await Promise.all([getSite(), searchParams]);
  const brief = typeof params?.brief === "string" ? params.brief.slice(0, 2000) : "";
  return (
    <section>
      <Rise mode="mount">
        <div className="sec-head">
          <span className="xh"><Crosshair size={16} /></span>
          <h1 className="page-title">Contact</h1>
          <span className="tag">CHANNEL — OPEN</span>
        </div>
      </Rise>
      <div className="contact-grid">
        <Rise mode="mount" delay={80}>
          <p className="lede">{site.contact.formIntro}</p>
          <div className="telemetry contact-tel">
            <div><span className="k">EMAIL</span> — <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></div>
            <div><span className="k">BASE</span> — Winnipeg, MB · Central Time</div>
            <div><span className="k">LANG</span> — EN · UK · RU</div>
          </div>
        </Rise>
        <Rise mode="mount" delay={160}>
          <ContactForm toEmail={site.contact.email} deliveryAvailable={Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO && process.env.CONTACT_FROM)} defaultMessage={brief} />
        </Rise>
      </div>
    </section>
  );
}
