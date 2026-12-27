import Link from "next/link";
import Image from "next/image";
import ThemeToggle from "../components/ThemeToggle";
import { BrandMark, SiteMobileMenu } from "../components/SiteNavigation";
import { apps } from "../content/apps";
import PersianAppsBanner from "../components/PersianAppsBanner";
import PersianText from "../components/PersianText";
import DestinationIcon from "../components/DestinationIcon";

const modelFamilies = [
  {
    name: "Darab-2B",
    key: "darab",
    task: "Financial question answering",
    persianName: "داراب",
    description: "Answers Persian questions about financial tables and report excerpts supplied in the prompt.",
    dataset: { name: "Persian TAT-QA", url: "https://huggingface.co/datasets/mzakersh/Persian-TAT-QA" },
    training: "Full-weight supervised fine-tuning of Gemma 2 2B IT, first on FinQA and then for one epoch on 12,621 Persian TAT-QA training conversations. Questions are in Persian; much of the supporting financial evidence is in English.",
    intendedUse: "Supply the relevant financial table or report passage and ask a question in Persian. The model is intended to answer from the supplied evidence, not to look up current figures or replace financial review.",
    evaluation: {
      score: "18/40 vs. 5/40",
      metric: "Strict answers with required units and scale",
      context: "Original Darab checkpoint versus its immediate FinQA parent on 40 Persian development prompts used for validation. With context-supported units and acceptable paraphrases, the scores were 23/40 versus 15/40; arithmetic alone was 7/20 versus 6/20.",
    },
    quantizedEvaluation: "On a separate 96-question slice of the official TAT-QA test split, both versions scored 25/96 under strict scoring. On the reported Mac run, peak MLX allocation was 3.70 GB for 8-bit versus 5.97 GB for the full checkpoint.",
    quantizedAnchor: "held-out-evaluation",
    limitations: "The model can select the right numbers and still miscalculate. The evaluation was small and does not establish performance on independent financial documents. Verify calculations and units before relying on an answer.",
    variants: [
      { repo: "Darab-2B" },
      { repo: "Darab-2B-MLX-8bit" },
    ],
  },
  {
    name: "Genave-2B",
    key: "genave",
    task: "Persian copyediting",
    persianName: "گناوه",
    description: "Rewrites formal Persian into clearer, contemporary Farsi Sare while aiming to preserve meaning and tone.",
    dataset: { name: "Farsi-Sare", url: "https://huggingface.co/datasets/mzakersh/Farsi-Sare" },
    training: "Full-weight supervised fine-tuning of Gemma 2 2B IT for one epoch on 12,000 synthetic Farsi-Sare conversations. The released checkpoint was selected after 6,000 training updates.",
    intendedUse: "Supply a Persian passage for copyediting into contemporary Farsi Sare. The model aims to keep the original meaning and tone, and may leave suitable text unchanged.",
    evaluation: {
      score: "35/40 vs. 20/40",
      metric: "Meaning preserved",
      context: "Original Genave checkpoint versus unmodified Gemma 2 2B IT on 40 synthetic test passages, scored by model reviewers. Outputs met both the meaning and style criteria on 17/40 versus 4/40 passages.",
    },
    quantizedEvaluation: "On a separate panel of 80 synthetic Persian passages, model reviewers scored meaning preservation at 72/80 for 8-bit versus 73/80 for the full checkpoint. Outputs matched on 74/80 passages after trimming whitespace.",
    quantizedAnchor: "evaluation",
    limitations: "The model may miss needed edits or change the meaning, including conditions in procedural text. Performance on naturally occurring Persian writing is unmeasured. Review important edits against the original.",
    variants: [
      { repo: "Genave-2B" },
      { repo: "Genave-2B-MLX-8bit" },
    ],
  },
];

const programs = [
  {
    number: "01",
    title: "Executable environments",
    body: "Resettable, observable worlds for training and evaluating agents across repositories, terminals, and browser-based workflows.",
  },
  {
    number: "02",
    title: "Reward & verification",
    body: "Testable outcome contracts, partial-credit signals, and adversarial checks that distinguish task completion from reward hacking.",
  },
  {
    number: "03",
    title: "Curriculum & transfer",
    body: "Task generation and curricula that transfer skills from shell operations to software engineering and stateful web work.",
  },
];

// The public app catalog is the source of truth for descriptions and availability.
const currentProjects = [
  {
    title: "NeuralInt Compliance", status: null,
    description: "Try 11 free U.S. business compliance checks. Estimate overtime pay, check a filing deadline, or turn a policy review into an action plan.",
    image: "/compliance/assets/mark.svg", alt: "NeuralInt Compliance",
    productUrl: "/compliance/", actionUrl: null, actionLabel: null, actionKind: null,
  },
  ...apps.map((app) => ({
    title: app.listingName,
    status: app.mac?.ready ? "Direct download" : app.mac?.preview ? "Limited Mac preview" : app.available ? null : "In development",
    description: app.description,
    image: app.image,
    alt: app.name + " app icon",
    productUrl: "/apps/" + app.slug + "/",
    actionUrl: app.available ? app.storeUrl : null,
    actionLabel: `View ${app.name} on the App Store`,
    actionKind: "store",
  })),
  {
    title: "Koto", status: "Alpha",
    description: "An alpha workspace for coordinating coding agents with isolated Git worktrees, reviewed integration, and saved sessions.",
    image: "/projects/koto-logo.webp", alt: "Koto wooden K logo",
    productUrl: null, actionUrl: "https://github.com/mehrdadxzaker/Koto", actionLabel: "View Koto on GitHub", actionKind: "github",
  },
  {
    title: "Open Radio", status: null,
    description: "RadioDesk is an open-source workspace for amateur-radio station control, signal analysis, RF tools, and local logging.",
    image: "/projects/open-radio-logo.svg", alt: "Open Radio waveform logo",
    productUrl: null, actionUrl: "https://github.com/mehrdadxzaker/radiodesk", actionLabel: "View Open Radio on GitHub", actionKind: "github",
  },
];

function Header() {
  return (
    <header className="topbar">
      <Link className="wordmark" href="/" aria-label="Neural Intelligence Labs home">
        <BrandMark />
        <span>Neural Intelligence Labs</span>
      </Link>
      <nav className="nav home-nav" aria-label="Primary navigation">
        <a href="#programs">Research</a>
        <a href="#portfolio">Portfolio</a>
        <a href="#models">Models</a>
        <a href="/apps/">Apps</a>
        <a className="business-link" href="/compliance/">Compliance</a>
        <a href="/persian-keyboards/">Persian keyboards</a>
        <a href="/people/mehrdad/">People</a>
        <ThemeToggle />
        <a className="nav-cta" href="#collaborate">
          Collaborate
        </a>
      </nav>
      <SiteMobileMenu extraLinks={[["Compliance", "/compliance/"]]} />
    </header>
  );
}

export default function ResearchPage() {
  return (
    <div className="site">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="shell">
        <Header />
      </div>
      <main id="main-content" tabIndex={-1}>
      <div className="shell">
        <PersianAppsBanner />
        <section className="hero">
          <h1>Reasoning models</h1>
          <div className="hero-copy">
            <p>We’re building AI models that learn from experience and improve their own reasoning.</p>
            <div className="button-row">
              <a className="button primary" href="#programs">
                Current focus
              </a>
              <a className="button secondary" href="#models">
                View published models
              </a>
            </div>
          </div>
          <div className="hero-orbit" aria-hidden="true" />
        </section>

        <section className="section" id="models" aria-labelledby="models-title">
          <div className="section-head">
            <span className="section-index">Hugging Face</span>
            <div>
              <h2 className="section-title" id="models-title">Published models</h2>
              <p className="lead">
                Persian-language models from Neural Intelligence Labs. Each card links to
                the original checkpoint and a quantized 8-bit MLX release for Apple silicon.
              </p>
            </div>
          </div>
          <div className="model-grid">
            {modelFamilies.map((family) => (
              <article className="model-card" data-model={family.key} key={family.key} aria-labelledby={`model-${family.key}`}>
                <div className="model-cover" aria-hidden="true">
                  <span className="model-cover-word" dir="rtl" lang="fa">{family.persianName}</span>
                  {family.key === "darab" ? (
                    <svg className="model-cover-art" width="260" height="140" viewBox="0 0 260 140" fill="none">
                      <path d="M76 16H248V124H76zM76 43h172M76 70h172M76 97h172M119 16v108M162 16v108M205 16v108" opacity=".24" />
                      <path d="M86 109l40-26 28 12 34-39 26 8 32-32" strokeWidth="2" />
                      <circle cx="246" cy="32" r="4" fill="currentColor" />
                      <path d="M236 32h10v10" opacity=".6" />
                    </svg>
                  ) : (
                    <svg className="model-cover-art" width="260" height="140" viewBox="0 0 260 140" fill="none">
                      <path d="M82 31h160M106 54h136M76 77h166M128 100h114M96 123h146" strokeWidth="2" strokeLinecap="round" opacity=".22" />
                      <path d="M125 77h74m-60 15h49m9-55 8 8 17-17" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M197 64v27m-5-27h10m-10 27h10" />
                    </svg>
                  )}
                </div>
                <div className="model-card-body">
                  <p className="model-task">{family.task}</p>
                  <h3 id={`model-${family.key}`}>{family.name}</h3>
                  <p className="model-description">{family.description}</p>
                  <ul className="model-specs" aria-label="Model details">
                    <li>Persian</li><li>Gemma 2</li><li>MLX</li>
                  </ul>
                  <ul className="model-downloads" aria-label={`${family.name} on Hugging Face`}>
                    {family.variants.map(({ repo }, index) => (
                      <li key={repo}>
                        <a href={`https://huggingface.co/mzakersh/${repo}`}>
                          <span>{index === 0 ? "Original checkpoint" : "8-bit MLX"}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                  <details className="model-details">
                    <summary>Read the model card<span className="sr-only"> for {family.name}</span></summary>
                    <div className="model-details-content">
                      <h4>Intended use</h4>
                      <p>{family.intendedUse}</p>
                      <h4>Base model &amp; training</h4>
                      <p>{family.training} <a href={family.dataset.url}>{family.dataset.name} dataset</a>.</p>
                      <h4>Evaluation</h4>
                      <p><strong>{family.evaluation.score}</strong> · {family.evaluation.metric}</p>
                      <p>{family.evaluation.context} <a href={`https://huggingface.co/mzakersh/${family.variants[0].repo}#evaluation`}>Original-checkpoint methodology</a>.</p>
                      <h4>8-bit MLX release</h4>
                      <p>Affine 8-bit quantization (group size 64) reduces the weight file from 5.23 GB to 2.78 GB. {family.quantizedEvaluation} <a href={`https://huggingface.co/mzakersh/${family.variants[1].repo}#${family.quantizedAnchor}`}>8-bit evaluation methodology</a>.</p>
                      <h4>Limitations</h4>
                      <p>{family.limitations}</p>
                      <h4>Run locally &amp; license</h4>
                      <p>With MLX-LM installed on Apple silicon, try the 8-bit release:</p>
                      <pre><code>{`mlx_lm.chat --model mzakersh/${family.variants[1].repo}`}</code></pre>
                      <p>The weights are distributed under the <a href="https://gemma.ai/resources/terms/">Gemma Terms of Use</a>.</p>
                    </div>
                  </details>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section portfolio-section" id="portfolio">
          <div className="section-head">
            <span className="section-index">01 / Maker&apos;s portfolio</span>
            <div>
              <h2 className="section-title">Apps, tools, and books.</h2>
              <p className="lead">
                Explore business compliance tools, apps for Persian writing, focus and family routines,
                fashion search, open source projects and our upcoming book.
              </p>
            </div>
          </div>
          <div className="current-project-grid" aria-label="Current projects">
            {currentProjects.map((project) => (
              <article className="current-project-card" key={project.title}>
                <div className="current-project-header">
                  <div className="current-project-mark">
                    <Image src={project.image} alt={project.alt} width={192} height={192} unoptimized loading="lazy" />
                  </div>
                  {project.actionUrl && <a className="current-project-action" data-destination={project.actionKind} href={project.actionUrl} aria-label={project.actionLabel} title={project.actionLabel}>
                    <DestinationIcon kind={project.actionKind === "store" ? "store" : "github"} />
                  </a>}
                </div>
                <div className="current-project-body">
                  <h3>{project.productUrl ? <a href={project.productUrl}>{project.title}</a> : project.title}</h3>
                  {project.status && <span className="current-project-status">{project.status}</span>}
                  <p><PersianText text={project.description} /></p>
                </div>
              </article>
            ))}
          </div>
          <article className="current-project-card portfolio-book">
            <Image
              className="portfolio-book-cover"
              src="/projects/architecting-multi-agent-systems.webp"
              alt=""
              width={244}
              height={300}
              unoptimized
              loading="lazy"
            />
            <div className="current-project-body">
              <h3>Architecting Multi-Agent Systems</h3>
              <p>Design Patterns, Evaluation, and Production Practices for Enterprise Agentic Workflows</p>
              <p>By Samira Ghodratnama and Mehrdad Zakershahrak</p>
              <ul className="portfolio-book-editions">
                <li>
                  <a href="https://www.packtpub.com/en-us/product/architecting-multi-agent-systems-9781808089329">Packt ebook</a>
                  {" · "}<time dateTime="2027-02-18">February 18, 2027</time>
                </li>
                <li>
                  <a href="https://www.amazon.com/dp/1808089332/">Amazon paperback</a>
                  {" · "}<time dateTime="2027-03-09">March 9, 2027</time>
                </li>
              </ul>
            </div>
          </article>
        </section>


        <section className="section" id="programs">
          <div className="section-head" id="focus">
            <span className="section-index">02 / Research program</span>
            <div>
              <h2 className="section-title">
                The environment is part of the intelligence.
              </h2>
              <p className="lead">
                Better agents require more than better policies. They need worlds
                with legible state, meaningful consequences, trustworthy feedback,
                and enough variation to learn skills that transfer.
              </p>
            </div>
          </div>
          <div className="program-grid">
            {programs.map((program) => (
              <article className="program" key={program.number}>
                <span className="program-num">{program.number}</span>
                <h3>{program.title}</h3>
                <p>{program.body}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="shell">
        <section className="section" id="people">
          <div className="profile-card">
            <Image
              className="profile-portrait"
              src="/mehrdad-zaker-portrait-840.webp"
              alt="Mehrdad Zaker"
              width={840}
              height={1050}
              unoptimized
              loading="lazy"
              decoding="async"
            />
            <div className="profile-copy">
              <p className="eyebrow">Founder & researcher</p>
              <h2>Mehrdad Zaker, Ph.D.</h2>
              <p className="profile-role">
                Reinforcement learning · Planning · Agent systems
              </p>
              <p className="profile-bio">
                Mehrdad is a computer scientist and founder of Neural Intelligence
                Labs. His work connects reinforcement learning, planning, and
                human-centered agent systems with the systems problems that make
                long-running AI work reliable in practice.
              </p>
              <div className="profile-links">
                <a href="/people/mehrdad/">Lab profile</a>
                <a href="https://www.mehrdadzaker.com">Personal site & writing</a>
                <a href="https://www.linkedin.com/in/mehrdadzaker">LinkedIn</a>
                <a href="https://huggingface.co/mzakersh">Hugging Face</a>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="collaborate">
          <div className="collab">
            <h2>Build a better world for agents to learn in.</h2>
            <div>
              <p>
                Open to research collaborations, benchmark partnerships, visiting
                talks, and working sessions in San Francisco + Chicago around agent
                environments and reliable AI systems.
              </p>
              <a
                className="button primary"
                href="https://www.linkedin.com/in/mehrdadzaker"
              >
                Start a conversation
              </a>
            </div>
          </div>
        </section>

      </div>
      </main>
      <div className="shell">
        <footer className="footer">
          <span>© 2026 Neural Intelligence Labs</span>
          <span>San Francisco + Chicago</span>
          <a href="/apps/">Apps</a>
          <a href="/about/">About</a>
          <a href="/contact/">Contact</a>
          <a href="/privacy/">Privacy</a>
        </footer>
      </div>
    </div>
  );
}
