import type { Metadata } from "next";
import { persianScanRelease } from "../apps/persian-scan/release";
import { persianInkRelease } from "../apps/persian-ink/release";
import { mac, persianModel, type MacRelease } from "./mac";

export const siteOrigin = "https://neuralint.io";
export type AppSlug = "ava" | "persian-ink" | "persian-swipe" | "persian-scan" | "trailhead" | "lady" | "linkedfull" | "scrub";
export type AppInfo = {
  slug: AppSlug;
  name: string;
  listingName: string;
  accentLabel: string;
  description: string;
  category: string;
  operatingSystem: string;
  image: string;
  shareCard?: { url: string; width: number; height: number; alt: string };
  storeUrl: string;
  mac?: MacRelease;
  available: boolean;
  price: number;
  pricing: string;
  requirements: string;
  features: string[];
  steps: string[];
  questions: { question: string; answer: string }[];
  hasLocalPolicies: boolean;
  hasReviewGuide?: boolean;
  availabilityLabel?: string;
  availabilityStatus?: "testing";
  schemaType?: "SoftwareApplication";
};

// available, price and storeUrl refer to Apple's US listings. Each direct
// release has its own gate, independent of App Store review.
export const apps: AppInfo[] = [
  {
    slug: "ava", name: "Avā", listingName: "Avā",
    accentLabel: "Persian dictation, captions, and dubbing",
    description: mac.ava.preview ? "A preview of Avā for Mac, a workspace for Persian dictation, captions and English dubbing. This build is limited to existing projects."
      : "Turn speech into editable Persian text, make captions, or give a Persian video an English soundtrack. Dictation and captions run on your Mac after model setup.",
    category: "ProductivityApplication", operatingSystem: "macOS 26 or later on a Mac with Apple silicon",
    schemaType: "SoftwareApplication", image: "/apps/ava/app-icon.png", storeUrl: "",
    available: false, availabilityStatus: "testing", availabilityLabel: "App Store release in preparation", price: 0,
    mac: mac.ava, pricing: mac.ava.pricing,
    requirements: `A Mac with Apple silicon and macOS 26 or later. Speech recognition requires a separate ${persianModel.size} Persian model download from ${persianModel.host} in Setup & access. Available memory and storage can limit processing. Dictation recordings are limited to 29 seconds.`,
    features: [
      "Record Persian dictation, listen back, edit the transcription, and copy or export the reviewed text.",
      "Import audio or video, edit caption text and timing, and export a transcript, SRT, WebVTT, or captions on supported videos.",
      "Follow live captions from Google Chrome or another Mac app selected through the macOS picker.",
      "Dub a Persian video into English on your Mac. Optional cloud dubbing uses your own OpenAI project key.",
      "Save projects containing your media, text revisions, and captions to return to later.",
    ],
    steps: mac.ava.preview ? [
      "Check the system requirements and read the download warning. If macOS blocks the app, leave security protections enabled and contact support.",
      "Open an existing Avā project, edit it, then save or export your work.",
      "New speech processing requires a license. Purchases and activation are currently closed.",
    ] : [
      "Download Avā and make sure it opens on your Mac before checkout. If macOS blocks it, keep security protections enabled and contact support.",
      "Save your private license key before paying. After payment, enter the key in Avā while connected to the internet.",
      "Download the Persian speech model in Setup & access. The direct version gets the model from GitHub and the Mac App Store version gets it from Apple.",
      "Record dictation, import a file for captions, or listen to a Mac app. Review the result before saving or exporting.",
    ],
    questions: [
      { question: "Where is speech processed?", answer: "Dictation and captions run on your Mac. Optional cloud dubbing asks permission to send selected audio and related text to OpenAI. OpenAI bills your project separately." },
      { question: "Which audio is included in live captions?", answer: "Avā listens to the Mac app you select. Other audible tabs or windows in that app can contribute audio. The microphone stays off." },
    ], hasLocalPolicies: true, hasReviewGuide: false,
  },
  {
    slug: "persian-ink", name: "Persian Ink", listingName: "Persian Ink",
    accentLabel: "Your handwriting. Persian text.",
    description: "A Persian handwriting keyboard for iPad. Write with Apple Pencil, review the recognized text, and insert it into a supported app. Works offline after model setup.",
    category: "UtilitiesApplication", operatingSystem: "iPadOS 16.0 or later",
    image: "/apps/persian-ink/app-icon-calligraphy.jpg", storeUrl: persianInkRelease.appStoreUrl,
    available: persianInkRelease.publicDownloadAvailable, price: 1.99,
    pricing: persianInkRelease.publicDownloadAvailable ? "US$1.99, one-time purchase. No subscription. Local App Store prices may vary." : "US$1.99, one-time purchase. No subscription. Public download is pending App Store approval and release.",
    requirements: "An iPad, a compatible Apple Pencil, and a one-time online model download. Recognition then works offline with Allow Full Access off. Protected text fields and apps that disable third-party keyboards are not supported.",
    features: ["Apple Pencil handwriting in the keyboard panel", "On-device Persian handwriting recognition after model setup", "Review candidates before inserting text", "Persian and English character keys, numbers, and نیم‌فاصله"],
    steps: ["Install the app and enable its keyboard.", "Temporarily allow Full Access and download the Persian model online.", "Turn Full Access off, write in the keyboard panel, recognize, and select a candidate."],
    questions: [], hasLocalPolicies: true,
  },
  {
    slug: "persian-swipe", name: "Persian Swipe", listingName: "Persian Swipe",
    accentLabel: "Swipe to type Persian",
    description: "An offline Persian (Farsi) keyboard for iPhone and iPad, with swipe and tap typing, نیم‌فاصله, word suggestions, and learning from your corrections. No Full Access required.",
    category: "UtilitiesApplication", operatingSystem: "iOS 16.0 or later",
    image: "/apps/persian-swipe/app-icon-calligraphy.jpg",
    storeUrl: "https://apps.apple.com/us/app/persian-swipe/id6811263515",
    available: true, price: 1.99,
    pricing: "US$1.99, one-time purchase. No subscriptions or in-app purchases. Local App Store prices may vary.",
    requirements: "iOS 16 or later on a compatible iPhone or iPad. Available where iOS permits third-party keyboards; password fields and apps that disable them use Apple's keyboard.",
    features: ["Swipe or tap to write Persian", "Half-space, word suggestions, and a sliding spacebar cursor", "On-device learning from words and corrections", "Guided setup and a practice keyboard"],
    steps: ["Install Persian Swipe and follow its keyboard setup.", "Select Persian Swipe with the globe key in a supported text field.", "Trace a word and lift to insert it, or type with taps."],
    questions: [], hasLocalPolicies: true,
  },
  {
    slug: "persian-scan", name: "Persian Scan", listingName: "Persian Scan",
    accentLabel: "Printed Persian to editable text",
    description: "Copy Persian text from photos, screenshots and PDFs. Read a page, pick a few lines or make a searchable PDF, all on your iPhone or iPad.",
    category: "ProductivityApplication", operatingSystem: "iOS 17 or iPadOS 17 or later",
    image: "/apps/persian-scan/app-icon.jpg", storeUrl: persianScanRelease.appStoreUrl,
    shareCard: {
      url: "/apps/persian-scan/share.jpg", width: 1200, height: 630,
      alt: "Persian Scan for iPhone and iPad. Three lines highlighted on a Persian reading circle invitation, ready to copy.",
    },
    available: persianScanRelease.publicDownloadAvailable, price: persianScanRelease.priceUSD,
    availabilityLabel: persianScanRelease.pendingLabel, availabilityStatus: "testing",
    pricing: persianScanRelease.publicDownloadAvailable
      ? `US$${persianScanRelease.priceUSD} once. No subscription. Regional prices vary.`
      : `Planned price of US$${persianScanRelease.priceUSD} once. No subscription. Regional prices may vary.`,
    requirements: "An iPhone running iOS 17 or later, or an iPad running iPadOS 17 or later. The camera is optional. The app includes both recognition models.",
    features: [
      "Offline Persian (Farsi) OCR for printed pages, photos, screenshots and PDFs",
      "Right-to-left editing and line selection in the order you tap",
      "Local search, text files and searchable PDF export",
    ],
    steps: [
      "Scan a page or choose a screenshot, photo or PDF.",
      "Check the text against the original. Tap individual lines to copy a passage.",
      "Copy the text, save on this device or export a file.",
    ],
    questions: [], hasLocalPolicies: true, hasReviewGuide: false,
  },
  {
    slug: "trailhead", name: "Trailhead", listingName: "Trailhead: Deep Focus",
    accentLabel: "Focus with a destination",
    description: "A focus timer for iPhone that turns completed work sessions into a simulated national-park hike, with optional Screen Time distraction blocking, soundscapes, and Lock Screen Live Activities.",
    category: "ProductivityApplication", operatingSystem: "iOS 17.0 or later",
    image: "/apps/trailhead/app-icon.jpg",
    storeUrl: "https://apps.apple.com/us/app/trailhead-deep-focus/id6798798615",
    available: true, price: 0,
    pricing: "Repeat focus sessions on one starter trail for free and pick up where you left off. A US$14.99 one-time Trailhead Plus purchase in the U.S. App Store unlocks all current trails and soundscapes. The purchase does not renew.",
    requirements: "iOS 17 or later on a compatible device. Screen Time access is optional. An internet connection loads public trail data, which is cached for return visits. This is a simulated focus journey, not a navigation or trail-safety app.",
    features: ["A focus timer with progress saved across sessions", "National-park trails and a simulated hiking destination", "Optional shielding of distracting apps with Apple's Screen Time controls", "Soundscapes and Lock Screen Live Activities"],
    steps: ["Choose an intention, focus duration, national park, and trail.", "Optionally select distracting apps to shield and a soundscape.", "Begin a focus hike and build trail progress by completing work sessions."],
    questions: [
      { question: "Is Trailhead a hiking navigation app?", answer: "No. Trailhead represents your focused work as a simulated hike. Use official park guidance for real-world navigation and trail conditions." },
      { question: "Do I have to allow Screen Time access?", answer: "No. The focus timer can run without it. Screen Time access enables optional shielding of the distracting apps you choose." },
      { question: "What can I use for free?", answer: "You can browse parks and trails, preview soundscapes, and set up optional Screen Time blocking. Repeat sessions on your starter trail for free, with no session limit. Completed sessions save your trail progress." },
      { question: "What does Trailhead Plus unlock?", answer: "Plus unlocks all current trails and soundscapes. In the U.S. App Store, it costs US$14.99 once and does not renew. Existing verified paid Plus purchases retain access. Older subscriptions may still renew until canceled or discontinued." },
    ], hasLocalPolicies: true,
  },
  {
    slug: "lady", name: "Lady", listingName: "Lady: Family Routines",
    accentLabel: "Family, on cue",
    description: "A family routine and reminder app for parents. Write your own announcements, schedule iPhone reminders, and tap to play speech on a compatible Google, Nest, or Cast-enabled speaker.",
    category: "LifestyleApplication", operatingSystem: "iOS 17.0 or later",
    image: "/apps/lady/app-icon.jpg",
    storeUrl: "https://apps.apple.com/us/app/lady-family-routines/id6798800587",
    available: true, price: 0,
    pricing: "Create and reuse three complete routines for free. In the U.S. App Store, a one-time US$9.99 Lady Plus purchase unlocks unlimited routines.",
    requirements: "iOS 17 or later. Speaker playback requires a compatible Google, Nest, or Cast receiver on the same Wi-Fi and Local Network permission. Scheduled reminders prompt the parent to open Lady and tap Play; announcements do not start unattended while the app is closed.",
    features: ["Templates for mornings, homework, dinner, chores, and bedtime", "Your own message, weekdays, and reminder time", "One-tap announcements on a compatible Cast speaker", "Local routine storage with no microphone recording"],
    steps: ["Choose a routine template or write your own family message.", "Set the days and reminder time, then select a compatible speaker.", "When reminded, open Lady and tap Play This Announcement."],
    questions: [
      { question: "Will Lady announce a routine automatically while closed?", answer: "No. Lady sends the scheduled iPhone reminder. Open the app and tap Play This Announcement to start speaker playback." },
      { question: "Does Lady listen to my family?", answer: "No. Lady generates speech from the words the parent enters. It does not activate a microphone or record the household." },
      { question: "What can I use for free?", answer: "You can create, save, edit, and play up to three complete routines and use them as often as you like." },
      { question: "How do I restore Lady Plus?", answer: "Existing verified paid Plus purchases keep permanent access. Open Purchases and restore in Lady and tap Restore Purchases using the Apple Account you used to buy Plus." },
      { question: "Which speakers work?", answer: "A compatible Google, Nest, or other Cast-enabled receiver on the same Wi-Fi. Local Network access is needed to discover and play to the chosen receiver." },
    ], hasLocalPolicies: true,
  },
  {
    slug: "linkedfull", name: "LinkedFull", listingName: "LinkedFull",
    accentLabel: "From inspiration to style",
    description: "An AI fashion discovery app for iPhone. Search for clothing with a description or reference photo, explore products across stores, and preview styles with virtual try-on.",
    category: "ShoppingApplication", operatingSystem: "iOS 13.0 or later",
    image: "/apps/linkedfull/app-icon.jpg",
    storeUrl: "https://apps.apple.com/us/app/linkedfull/id6737245343",
    available: true, price: 0,
    pricing: "Free to download from the App Store. Check Apple's listing and the app for current availability and any purchase terms.",
    requirements: "iOS 13 or later on a compatible device. Search, product availability, and virtual try-on use online services. A virtual preview does not establish a garment's physical fit.",
    features: ["Fashion search from text or a reference photo", "Product discovery across multiple online stores", "Virtual try-on using a photo you provide", "Personalized fashion recommendations"],
    steps: ["Describe a style or choose a reference photo.", "Explore matching products across stores.", "Use virtual try-on where available and check the retailer's item and sizing details before buying."],
    questions: [
      { question: "Can I search with a photo?", answer: "Yes. LinkedFull accepts visual inspiration as well as a written description to help find clothing across online stores." },
      { question: "Does virtual try-on guarantee fit?", answer: "No. It is a visual preview. Check the retailer's measurements, size information, and return terms before purchasing." },
    ], hasLocalPolicies: true, hasReviewGuide: false,
  },
  {
    slug: "scrub", name: "Scrub", listingName: "Scrub for AI Agents",
    accentLabel: "Mac cleanup for AI projects",
    description: mac.scrub.preview
      ? "See how much space AI projects use on your Mac. Scrub shows large files, developer caches and system readings from the menu bar."
      : "Clean up caches left by AI tools, find large files in folders you choose, and check memory use and listening ports from your Mac menu bar.",
    category: "UtilitiesApplication", operatingSystem: "macOS 14 or later on Apple silicon or Intel",
    schemaType: "SoftwareApplication", image: "/apps/scrub/app-icon.png", storeUrl: "",
    available: false, price: 2.99, availabilityStatus: "testing",
    availabilityLabel: "Mac App Store release in preparation",
    mac: mac.scrub, pricing: mac.scrub.pricing,
    requirements: "macOS 14 or later on an Intel or Apple silicon Mac. You choose the folders Scrub can inspect. Available readings depend on system permissions.",
    features: [
      "Find large files in folders you choose",
      "Review supported caches and estimate archive savings before changing files",
      "See memory use and listening TCP ports from the menu bar",
      "Clean supported caches and queue files for removal with a license",
      "Use licensed tools to set cleanup rules for generated folders or replace original files with archives",
      "Restore eligible items from Recovery with or without a license",
    ],
    steps: [
      "Unzip the download and drag Scrub into Applications. Open it and click the brush in the menu bar.",
      "Click the gear, select Choose Cache Folders… and choose a folder to inspect.",
      "Open Storage → Large Files and select Allow Folder Access… to review project files. Scrub keeps the readings on your Mac.",
      ...(mac.scrub.ready ? ["Save your private license key before checkout. After payment, enter the key in Settings → License while connected to the internet."] : []),
    ],
    questions: [
      { question: "What requires a license?", answer: "Inspection and archive estimates are free. A license unlocks cleanup, the Removal Queue, rules for generated folders, early removal and replacing original files with archives." },
      { question: "Can I restore a cache after my license ends?", answer: "Yes. Open Cache Files, look under In recovery and choose Restore for an eligible item while the owning app is closed." },
      { question: "What leaves my Mac?", answer: "Folder names, cache contents and resource readings stay on your Mac. The direct version connects to NeuralInt to check your license." },
    ],
    hasLocalPolicies: true, hasReviewGuide: false,
  },
];

export function getApp(slug: AppSlug): AppInfo {
  return apps.find(app => app.slug === slug)!;
}

export function appUrl(app: AppInfo) {
  return siteOrigin + "/apps/" + app.slug + "/";
}

export function appMetadata(app: AppInfo): Metadata {
  const titles: Record<AppSlug, string> = {
    ava: "Avā — Persian Dictation and Captions for Mac",
    "persian-ink": "Persian Ink — Offline Persian Handwriting Keyboard",
    "persian-swipe": "Persian Swipe — Offline Farsi Keyboard for iPhone & iPad",
    "persian-scan": "Persian Scan — Offline Farsi OCR for iPhone & iPad",
    trailhead: "Trailhead — Focus Timer & Screen Time App Blocker",
    lady: "Lady — Family Routine Reminders & Speaker Announcements",
    linkedfull: "LinkedFull — AI Fashion Search & Virtual Try-On",
    scrub: "Scrub for AI Agents — Local Mac Cleanup",
  };
  const title = titles[app.slug];
  const searchDescriptions: Partial<Record<AppSlug, string>> = {
    "persian-swipe": "Swipe or tap to type Persian on iPhone and iPad. Offline Farsi keyboard with نیم‌فاصله, suggestions and local learning. US$1.99 once. No Full Access required.",
    "persian-scan": "Scan printed Persian with offline OCR on iPhone and iPad. Copy Farsi text from screenshots, photos and PDFs or save a searchable PDF.",
    "persian-ink": "Write Persian with Apple Pencil on iPad. Review handwriting recognition and insert text in supported apps. Offline after setup. US$1.99 once, no subscription.",
  };
  const description = searchDescriptions[app.slug] ?? app.description;
  const image = app.shareCard ?? { url: app.image, alt: app.name + " app icon" };
  return {
    title: { absolute: title + " | NeuralInt" }, description, alternates: { canonical: appUrl(app) },
    openGraph: { title, description, url: appUrl(app), type: "website", images: [image] },
    twitter: {
      card: app.shareCard ? "summary_large_image" : "summary", title, description,
      images: app.shareCard ? [app.shareCard] : [app.image],
    },
  };
}

export function productStructuredData(app: AppInfo) {
  const url = appUrl(app);
  const direct = app.mac?.ready ? app.mac : null;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": app.schemaType ?? "MobileApplication", "@id": url + "#app", name: app.listingName,
        url, description: app.description, applicationCategory: app.category,
        operatingSystem: app.operatingSystem, image: siteOrigin + app.image,
        featureList: app.mac?.preview ? [app.mac.preview.access] : app.features, publisher: { "@id": siteOrigin + "/#organization" },
        ...(direct ? {
          installUrl: direct.downloadUrl,
          offers: direct.plans.map(plan => ({
            "@type": "Offer", name: plan.label, price: plan.priceUSD, priceCurrency: "USD", url: plan.url,
            ...(plan.term === "monthly" ? { priceSpecification: {
              "@type": "UnitPriceSpecification", price: plan.priceUSD, priceCurrency: "USD", billingDuration: "P1M",
            } } : {}),
          })),
        } : app.available ? { installUrl: app.storeUrl, offers: { "@type": "Offer", price: app.price, priceCurrency: "USD", url: app.storeUrl } } : {}),
      },
      {
        "@type": "BreadcrumbList", "@id": url + "#breadcrumbs",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "NeuralInt", item: siteOrigin + "/" },
          { "@type": "ListItem", position: 2, name: "Apps", item: siteOrigin + "/apps/" },
          { "@type": "ListItem", position: 3, name: app.name, item: url },
        ],
      },
    ],
  };
}
