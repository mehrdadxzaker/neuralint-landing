import Link from "next/link";
import { getApp } from "../content/apps";
import { AppLegalPage, LegalSection } from "../components/AppLegalPage";
export const metadata = {
  title: "About NeuralInt — Apps & AI Agent Research",
  description: "Neural Intelligence Labs is the research lab and product studio led by Mehrdad Zaker, building focused apps and environments for reliable AI agents.",
  alternates: { canonical: "/about/" },
};
export default function Page() {
  return <AppLegalPage eyebrow="About NeuralInt" title="Useful systems, carefully built."
    lede="Neural Intelligence Labs brings AI agent research and focused everyday software under one roof. Mehrdad Zaker leads the lab and product studio."
    updated="December 21, 2026" sections={[{ id: "apps", label: "Our apps" }, { id: "business", label: "Business compliance" }, { id: "research", label: "Our research" }, { id: "people", label: "People and contact" }]}>
    <LegalSection id="apps" title="Software for everyday use"><p>Our app family includes Persian Ink for Apple Pencil handwriting, Persian Swipe for Farsi typing, Trailhead for focused work, Lady for family routines, and LinkedFull for fashion discovery. Each product has its own requirements, purchase terms, and privacy information. The <a href="/apps/">app directory</a> links to product details and verified installation destinations.{!getApp("persian-ink").available && " Persian Ink remains pending public App Store release."}</p></LegalSection>
    <LegalSection id="business" title="Business compliance">
      <p>We build <a href="/compliance/">NeuralInt Compliance</a> for U.S. businesses that need to track regulatory changes and decide what to review next. Try the <a href="/compliance/#free-checks">free calculators and checklists</a> or explore a sample action plan. Each check links to its source and explains its limits.</p>
    </LegalSection>
    <LegalSection id="research" title="Environments for agents that learn by doing"><p>Our research explores reinforcement learning environments, planning, verification, and recovery for agents working with software repositories, terminals, and web workflows. The <Link href="/#portfolio">maker portfolio</Link> distinguishes products, prototypes, and research builds rather than treating every experiment as a shipped service.</p></LegalSection>
    <LegalSection id="people" title="People and contact"><p>Read <a href="/people/mehrdad/">Mehrdad Zaker&apos;s profile</a> for the work behind the lab. For app support or research and product inquiries, use the <a href="/contact/">NeuralInt contact page</a>.</p></LegalSection>
  </AppLegalPage>;
}
