import AppProductPage from "../../components/AppProductPage";
import { appMetadata, getApp } from "../../content/apps";

const app = getApp("scrub");
export const metadata = appMetadata(app);

export default function ScrubPage() {
  return <AppProductPage app={app} updated="December 27, 2026" />;
}
