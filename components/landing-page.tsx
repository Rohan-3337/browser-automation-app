"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight, Check, ChevronDown, FileSpreadsheet, Menu, Play, Plus, Workflow, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { nodeRegistry, type NodeType } from "@/features/workflows/nodes/node-registry"
import { useProUpgrade } from "@/features/workflows/hooks/use-pro-upgrade"
import styles from "./landing-page.module.css"

const previewNodes: { type: NodeType; field?: string; value?: string }[] = [
  { type: "start" },
  { type: "open-url", field: "URL", value: "https://quotes.toscrape.com" },
  { type: "extract", field: "Instruction", value: "Extract quote text and author" },
  { type: "csv-export", field: "Extracted data", value: "{{ extract.result }}" },
]

function Brand() {
  return <span className={styles.brand}><Workflow size={19} aria-hidden="true" />Browser Automation</span>
}

function EditorPreview() {
  return (
    <div className={styles.preview}>
      <div className={styles.previewHeader}><span><Workflow size={15} aria-hidden="true" /> Quote research</span><span className={styles.muted}>Illustrative workflow · not a live run</span></div>
      <div className={styles.editor}>
        <div className={styles.workspace}>
          <div className={styles.canvas}>
            <div className={styles.nodes}>
              {previewNodes.map(({ type, field, value }) => {
                const definition = nodeRegistry[type]
                const Icon = definition.icon
                return <div key={type} className={styles.node}>
                  <div className={styles.nodeTitle}><span className={`flex size-7 shrink-0 items-center justify-center rounded-md ${definition.accent}`}><Icon className="size-4" aria-hidden="true" /></span>{definition.label} 1</div>
                  {field && <div className={styles.nodeField}><span>{field}</span><strong>{value}</strong></div>}
                </div>
              })}
            </div>
            <div className={styles.canvasControls} aria-hidden="true"><Plus size={15} /><span>−</span><span>100%</span></div>
          </div>
          <div className={styles.console}><div className={styles.consoleHeader}>Runs <span>Example output</span></div><div className={styles.consoleRow}><Check size={14} /><span>CSV Export 1</span><span>Done</span></div><div className={styles.consoleOutput}><FileSpreadsheet size={15} /><span>extracted-data.csv</span><code>quote, author</code></div></div>
        </div>
        <aside className={styles.editorSidebar} aria-label="Illustration of the workflow editor">
          <div className={styles.editorActions}><span>•••</span><span><Play size={12} /> Run</span></div>
          <div className={styles.tabs}><span>Toolbar</span><strong>Editor</strong></div>
          <div className={styles.editorHeading}>Extract 1</div>
          <div className={styles.editorFields}><span>Instruction <b>*</b></span><div className={styles.input}>Extract the quote text and author from this page.</div><span className={styles.connections}>Connections</span><div className={styles.chip}>Open URL · URL</div><div className={styles.chip}>Open URL · Title</div></div>
        </aside>
      </div>
    </div>
  )
}

export function LandingPage({ dashboardHref }: { dashboardHref: string }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { isLoaded, hasOrganization } = useProUpgrade()
  const href = isLoaded && hasOrganization ? dashboardHref : "/sign-up"
  const label = isLoaded && hasOrganization ? "Open dashboard" : "Start building"
  return <div className={styles.page}>
    <header className={styles.header}><div className={styles.nav}><Link href="/" aria-label="Browser Automation home"><Brand /></Link><nav className={styles.desktopNav} aria-label="Main navigation"><a href="#product">Product</a><a href="#how-it-works">How it works</a><a href="#faq">FAQ</a></nav><div className={styles.desktopActions}><Button asChild variant="ghost" size="sm"><Link href="/sign-in">Sign in</Link></Button><Button asChild size="sm"><Link href={href}>{label}<ArrowRight className="size-4" /></Link></Button></div><div className={styles.themeAction}><ThemeToggle /></div><button className={styles.menuButton} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="landing-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button></div>{menuOpen && <nav id="landing-navigation" className={styles.mobileNav} aria-label="Mobile navigation">{[["Product", "#product"], ["How it works", "#how-it-works"], ["FAQ", "#faq"], ["Sign in", "/sign-in"], [label, href]].map(([text, target]) => <Link key={text} href={target} onClick={() => setMenuOpen(false)}>{text}</Link>)}</nav>}</header>
    <main>
      <section className={`${styles.container} ${styles.hero}`}><span className={styles.eyebrow}><Workflow size={14} /> VISUAL BROWSER AUTOMATION</span><h1>Connect the steps.<br /><span>Let the browser do the work.</span></h1><p>Build browser workflows on a visual canvas. Open pages, extract the details you need, and turn the results into CSV files or email drafts.</p><div className={styles.actions}><Button asChild size="lg"><Link href={href}>{label}<ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline" size="lg"><a href="#product">See the workflow editor</a></Button></div><div className={styles.heroNote}>Your instructions. Connected outputs. Inspectable runs.</div></section>
      <section id="product" className={`${styles.container} ${styles.product}`}><EditorPreview /><p className={styles.caption}>A compact illustration of the existing canvas, node cards, Editor panel, and run console. Sample configuration and output shown.</p></section>
      <section className={`${styles.container} ${styles.features}`}><div className={styles.sectionHeading}><span className={styles.eyebrow}>THE TOOLS ALREADY IN YOUR WORKFLOW</span><h2>One canvas.<br />From first step to final output.</h2></div><div className={styles.featureList}>{([
        ["act", "Work with the page", "Open a URL, click a button, or describe a browser action in plain language."],
        ["agent", "Give multi-step work to an agent", "Describe the task and set a step limit. Use the agent for navigation and longer browser tasks."],
        ["extract", "Pass real data between steps", "Tell Extract what to collect, then insert its output into a downstream node using the Connections chips."],
        ["csv-export", "Finish with something useful", "Export records to CSV or connect Email Draft to prepare a message. Review results in the run inspector."],
      ] as const).map(([type, title, description]) => { const def = nodeRegistry[type]; const Icon = def.icon; return <article key={type}><span className={`flex size-9 shrink-0 items-center justify-center rounded-md ${def.accent}`}><Icon className="size-4" /></span><div><h3>{title}</h3><p>{description}</p></div></article> })}</div></section>
      <section id="how-it-works" className={styles.process}><div className={styles.container}><span className={styles.eyebrow}>A READABLE PROCESS, NOT A HIDDEN SCRIPT</span><h2>Build it one step at a time.</h2><div className={styles.steps}>{[["01", "Add your nodes", "Choose browser actions and output nodes from the Toolbar. Place them on the canvas."], ["02", "Connect and configure", "Draw connections to set the order. Use the Editor to add instructions and reference earlier outputs."], ["03", "Run and inspect", "Start the workflow, follow its progress, and inspect each step’s results in the console."]].map(([number, title, body]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{body}</p></article>)}</div></div></section>
      <section className={`${styles.container} ${styles.patterns}`}><div><span className={styles.eyebrow}>START WITH A TASK YOU ALREADY DO</span><h2>Less copying.<br />More connected work.</h2></div><div>{[["Catalog research", "Open URL → Extract → CSV Export"], ["Research for an email", "Open URL → Extract → Email Draft"], ["Multi-page collection", "Agent → CSV Export"]].map(([title, flow]) => <article key={title}><h3>{title}</h3><p>{flow}</p></article>)}</div></section>
      <section id="faq" className={`${styles.container} ${styles.faq}`}><div><span className={styles.eyebrow}>BEFORE YOU BUILD</span><h2>A few useful answers.</h2></div><div>{[["Do connected nodes share data automatically?", "Edges set the execution order. To pass a value, select the destination field in the Editor and insert the upstream output from Connections."], ["Can I collect data across multiple pages?", "Use an Agent with clear navigation and extraction instructions, then connect its Extracted data output to CSV Export. A separate Extract node reads the currently open page."], ["Does Email Draft send the message?", "No. Email Draft produces a subject and body. Sending requires a separate Send Email node that you explicitly connect and run."], ["Is this preview a live workflow?", "No. The preview illustrates the existing editor using sample configuration and output. Sign in to create and run your own workflows."]].map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={16} /></summary><p>{answer}</p></details>)}</div></section>
      <section className={`${styles.container} ${styles.cta}`}><Workflow size={28} /><h2>Your next repetitive task<br />could be a workflow.</h2><Button asChild size="lg"><Link href={href}>{label}<ArrowRight className="size-4" /></Link></Button></section>
    </main><footer className={`${styles.container} ${styles.footer}`}><Brand /><span>Visual workflows for browser work.</span><Link href="/sign-in">Sign in</Link><a href="#product">Product</a></footer>
  </div>
}
