import type { Metadata } from "next"

import AssignmentStatusClient from "./assignment-status-client"

export const metadata: Metadata = {
  title: "IGNOU Assignment Status Check",
  description: "Check whether IGNOU has received your assignment submissions by enrollment number.",
  alternates: { canonical: "/assignment-status" },
}

export default function AssignmentStatusPage() {
  return <AssignmentStatusClient />
}
