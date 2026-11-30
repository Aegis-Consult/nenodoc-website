import React from "react";
import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";

interface Props {
  kind?: string;
  name?: string;
  institution?: string;
  role?: string;
  email?: string;
  interest?: string;
  message?: string;
}

const DemoRequest = ({
  kind = "Demo request",
  name = "",
  institution = "",
  role = "",
  email = "",
  interest = "",
  message = "",
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`${kind} from ${name || "the website"}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={eyebrow}>NENODOC · {kind.toUpperCase()}</Text>
        <Heading style={h1}>{name || "New request"}</Heading>
        <Text style={text}>
          {institution}
          {role ? ` · ${role}` : ""}
        </Text>
        <Text style={text}>Work email: {email}</Text>
        {interest && <Text style={text}>Focus: {interest}</Text>}
        <Hr style={hr} />
        <Text style={body}>{message || "No additional message."}</Text>
        <Hr style={hr} />
        <Text style={foot}>Sent from the Nenodoc website. Reply to the work address above.</Text>
      </Container>
    </Body>
  </Html>
);

export const template = {
  component: DemoRequest,
  subject: (d: Record<string, unknown>) =>
    `${String(d["kind"] ?? "Demo request")}: ${String(d["name"] ?? "")} · ${String(d["institution"] ?? "")}`,
  displayName: "Demo request (to team)",
  to: "demo@nenodoc.com",
  previewData: {
    kind: "Request information",
    name: "Jane Doe",
    institution: "Example Institution",
    email: "jane@example.org",
    message: "We would like to know how deployment works.",
  },
} satisfies TemplateEntry;

const main = { backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" };
const container = { padding: "24px 28px", maxWidth: "560px" };
const eyebrow = {
  fontFamily: "monospace",
  fontSize: "11px",
  color: "#025749",
  letterSpacing: "1px",
};
const h1 = { fontSize: "24px", color: "#1a1a1a", margin: "8px 0 12px" };
const text = { fontSize: "14px", color: "#333333", margin: "4px 0" };
const body = {
  fontSize: "15px",
  color: "#1a1a1a",
  lineHeight: "1.5",
  whiteSpace: "pre-wrap" as const,
};
const hr = { borderColor: "#d9e4e1", margin: "18px 0" };
const foot = { fontSize: "12px", color: "#777777" };
