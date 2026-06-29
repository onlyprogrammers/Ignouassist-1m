import type { Metadata } from "next"

import ImportantQuestionsClient from "./important-questions-client"

export const metadata: Metadata = {
  title: "IGNOU Important Questions – Repeated & Revision Questions",
  description:
    "Frequently repeated IGNOU exam questions, last-minute revision PDFs, and guess papers for exam preparation.",
  alternates: { canonical: "/important-questions" },
}

export default function ImportantQuestionsPage() {
  return <ImportantQuestionsClient />
}
