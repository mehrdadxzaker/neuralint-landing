import { getApp } from "../../content/apps";

const app = getApp("persian-scan");

export default function ScanAvailability() {
  return (
    <div className="scan-availability">
      {app.available
        ? <a className="button primary" href={app.storeUrl}>Download on the App Store <span aria-hidden="true">↗</span></a>
        : <strong>{app.availabilityLabel}</strong>}
      <p>{app.pricing}</p>
    </div>
  );
}
