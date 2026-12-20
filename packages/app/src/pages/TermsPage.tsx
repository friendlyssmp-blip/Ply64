import { LegalDocument } from "../components/legal/LegalDocument";
import { TERMS_SECTIONS } from "../content/legal";
import { en } from "../strings/en";

export default function TermsPage() {
  return <LegalDocument title={en.legal.termsTitle} sections={TERMS_SECTIONS} />;
}
