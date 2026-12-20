import { LegalDocument } from "../components/legal/LegalDocument";
import { PRIVACY_SECTIONS } from "../content/legal";
import { en } from "../strings/en";

export default function PrivacyPage() {
  return <LegalDocument title={en.legal.privacyTitle} sections={PRIVACY_SECTIONS} />;
}
