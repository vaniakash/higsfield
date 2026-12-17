import { permanentRedirect } from "next/navigation";

export default function LegacyPage() {
  permanentRedirect("/content-guidelines");
}
