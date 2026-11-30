/** Defaults preserve the published form until approved CMS copy is available. */
export const demoCopy = {
  intro: {
    eyebrow: "Demo · Your records",
    heading: "See it on your records.",
    body: "Thirty minutes. Real institutional patterns. No slide deck.",
    benefit_1: "Bring a record pattern that matters.",
    benefit_2: "See the source behind every answer.",
    benefit_3: "Discuss an in-country deployment.",
  },
  form: {
    name_label: "Name",
    institution_label: "Institution",
    role_label: "Role",
    email_label: "Work email",
    interest_label: "What you want to see",
    interest_placeholder: "Select a focus",
    focus_options:
      "Records intelligence\nCorrespondence\nCompliance and regulation\nCredit files\nKnowledge API\nIntelligence API\nDashboard\nReports\nPipeline",
    message_label: "Message",
    optional_label: "optional",
    message_placeholder: "Tell us about the records or workflow you want to test.",
    submit_label: "Request a demo",
    sending_label: "Sending…",
  },
  confirmation: {
    eyebrow: "Request received",
    heading: "Thank you. We will confirm a time.",
    body: "Your request has been saved for the Nenodoc team.",
    another_label: "Send another request",
  },
  validation: {
    required: "Required",
    email: "Enter a valid work email",
    send_error: "Unable to send your request. Please try again.",
    save_error: "Unable to save your request. Please try again.",
    rate_limit: "Please wait an hour before sending another inquiry.",
    invalid_focus: "Please select a current focus option.",
  },
};
export function parseFocusOptions(value: string) {
  return [
    ...new Set(
      value
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}
