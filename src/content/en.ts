// Textos e preços da página em inglês (/en/), para clientes de fora do Brasil.
// Exceção à regra "textos em pt-BR": esta página é para quem lê inglês. Preços em dólar americano (USD), editáveis aqui.
// Nada de prazo, métrica ou depoimento inventado (ver CLAUDE.md, "Honestidade").

import { site } from "./site";

export const en = {
  lang: "en",
  title: "CylDev | Spreadsheet cleanup, website fixes and small automations",
  description:
    "I clean up messy spreadsheets, fix website problems and connect forms to sheets, for small businesses. Fixed price, agreed in writing before you pay.",

  /** E-mail que recebe os pedidos. Troque aqui se um endereço dedicado for criado. */
  email: site.email,

  nav: {
    brand: site.nome,
    offers: { href: "#offers", label: "Offers" },
    how: { href: "#how", label: "How it works" },
    faq: { href: "#faq", label: "FAQ" },
    contact: { href: "#contact", label: "Contact" },
    portuguese: { href: "/", label: "Português" },
    portugueseLabel: "Ver este site em português",
  },

  hero: {
    kicker: "Web developer · remote from Brazil",
    title: "I do the boring online tasks, so you do not have to.",
    subtitle:
      "Messy spreadsheets, a form that does not send, a website problem you keep putting off. Fixed price, agreed in writing before you pay.",
    cta: "Tell me the task",
    ctaSecondary: "See offers",
  },

  offers: {
    title: "What I can do for you",
    intro: "Small, clear jobs, so you do not have to do the boring part yourself. Prices are in US dollars and are starting prices; the exact price is confirmed in writing before any payment.",
    from: "from",
    items: [
      {
        id: "cleanup",
        tag: "Quick task",
        name: "Clean up my spreadsheet",
        priceUsd: 39,
        text: "Send me a messy Excel or Google Sheets file. I remove duplicates, fix dates and text, merge tabs, and can turn a PDF table into a sheet.",
        bullets: ["Consistent, clean data", "You tell me the rules, I apply them", "Original file kept untouched"],
      },
      {
        id: "fixone",
        tag: "Quick task",
        name: "Fix one website problem",
        priceUsd: 29,
        text: "One thing is broken and you do not have time for it: a form that does not send, a button that does nothing, a page that breaks on a phone.",
        bullets: ["One problem, one fixed price", "WordPress, Wix, Shopify or plain HTML", "A short note on what I changed"],
      },
      {
        id: "connect",
        tag: "Quick task",
        name: "Connect my form to a sheet",
        priceUsd: 49,
        text: "Stop copying and pasting. I make form answers land in a sheet, and can send you an email or a message when a new one arrives.",
        bullets: ["Google Forms, website forms and similar", "Google Sheets and email", "Tested with a sample entry before delivery"],
      },
      {
        id: "extract",
        tag: "Quick task",
        name: "Pull data from PDFs or emails into a sheet",
        priceUsd: 49,
        text: "Invoices, orders or messages piling up? I read them with AI help and put the fields you care about into one sheet, and I check the result by hand.",
        bullets: ["You choose the fields", "I review every row before delivery", "Your files are used only for your job"],
      },
      {
        id: "fix",
        tag: "Bigger job",
        name: "Website Health Fix",
        priceUsd: 79,
        text: "I check your site on a phone and on a desktop, then fix what hurts you most: slow loading, a layout that breaks on mobile, broken links, a contact form that does not send.",
        bullets: ["Speed and mobile layout", "Broken links and forms", "A short written list of what I changed"],
      },
      {
        id: "page",
        tag: "Bigger job",
        name: "One-page website",
        priceUsd: 149,
        text: "A clean single page for your business: what you do, who you are, and how to reach you. Built to be fast and to read well on a phone.",
        bullets: ["Mobile-first layout", "Your text and photos, set up properly", "Contact button or form"],
      },
      {
        id: "sheet",
        tag: "Bigger job",
        name: "Spreadsheet dashboard",
        priceUsd: 99,
        text: "I turn your numbers into one clear view: what sells, what does not, what is running out. Built on your own Google Sheets or Excel file.",
        bullets: ["Clean data first", "Formulas that you can read", "A summary view of your numbers"],
      },
    ],
    note: "Not sure which one you need? Send me the link and a sentence about the problem, and I will tell you honestly what I would do.",
  },

  how: {
    title: "How it works",
    steps: [
      { title: "You write to me", text: "Send the link to your site (or the file) and what bothers you." },
      { title: "I answer with a fixed price", text: "Scope, price, and delivery time, in writing. If it is not something I can do well, I say so and you pay nothing." },
      { title: "50% to start", text: "You pay half by a secure payment link. I start only after that." },
      { title: "You approve, then pay the rest", text: "I deliver, you check it, and you pay the remaining half when you are happy with it." },
    ],
  },

  about: {
    title: "Who you are working with",
    text: "I am Marcelo, a developer in Brasília, Brazil (UTC−3). I work remotely and write in English. You talk directly to me, not to an agency.",
    honest: "I have no fake reviews here. If you want to see how I work, ask me for a sample and I will send one.",
  },

  faq: {
    title: "Questions",
    items: [
      {
        q: "Which platforms do you work with?",
        a: "Plain HTML sites, and common site builders. Tell me which one you use. If it is outside what I can do well, I will tell you before you pay.",
      },
      {
        q: "How do I pay, and in what currency?",
        a: "In US dollars, by a secure payment link. Half to start, half when you approve the work.",
      },
      {
        q: "What if I do not like the result?",
        a: "We agree on what will be delivered before you pay. If something does not match what we agreed, I fix it.",
      },
      {
        q: "How long does it take?",
        a: "It depends on the job. I give you the delivery time in writing, before you pay anything.",
      },
    ],
  },

  contact: {
    title: "Tell me about your site",
    intro: "Send an email with the link and a sentence about what is wrong. I will answer with a fixed price.",
    button: "Email me",
    subject: "Website question",
    body: "Hi Marcelo,\n\nMy website: \nWhat bothers me about it: \n\nThanks!",
    note: "I will only use your email to answer you.",
  },

  footer: {
    who: `${site.nomeCompleto} · ${site.prestador.cidadeUf?.replace("/DF", ", Brazil") ?? "Brazil"}`,
    note: "Prices in USD. Services provided from Brazil.",
  },
} as const;

/** Link `mailto:` com assunto e corpo já preenchidos. */
export function linkEmailEn(): string {
  const params = new URLSearchParams({ subject: en.contact.subject, body: en.contact.body });
  return `mailto:${en.email}?${params.toString().replace(/\+/g, "%20")}`;
}
