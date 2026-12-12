import { generateMetadata as genMeta } from "@/lib/seo";
import { StateServicePage } from "../StateServicePage";

// Kyle, 2026-12-12: we deliver to every Michigan county within about 100 miles
// of the Auburn showroom. Counties: those whose county seat is within about
// 100 miles in a straight line (computed from each seat's coordinates; no
// per-county mileage is published, because none is vetted).
//
// Facts checked against public sources on 2026-12-12:
// - Michigan LARA, Bureau of Construction Codes, Mobile Home Section page
//   (michigan.gov/lara/bureau-list/bcc/sections/mobile-home-section): the
//   section administers the Mobile Home Commission Act (PA 96 of 1987) and the
//   Manufactured Housing rules, licenses installers and repairers for
//   previously occupied homes, and points to HUD for new-home installer
//   licensing and complaints.
// - LARA installer memos (Installer_memo_002; HUD_install_memo_10-30-17):
//   HUD brought Michigan into its HUD-Administered Manufactured Home
//   Installation Program on May 15, 2017; the installer obtains the electrical,
//   mechanical, plumbing and building permits as before; the state does not get
//   involved in zoning, and local zoning requirements still apply.
// - HUD Office of Manufactured Housing Programs (hud.gov/hud-partners/manufactured-home).

const description =
  "We deliver Champion homes to southern Michigan counties from Coldwater and Hillsdale to Kalamazoo and Jackson. Who licenses the installer, who permits, and what we handle.";

export const metadata = genMeta({
  title: "Manufactured Homes Delivered to Southern Michigan",
  description,
  keywords: [
    "manufactured homes southern michigan",
    "mobile homes for sale michigan",
    "champion homes michigan",
    "manufactured homes coldwater mi",
    "mobile homes hillsdale michigan",
  ],
  url: "/locations/michigan",
});

export default function MichiganPage() {
  return (
    <StateServicePage
      state="Michigan"
      stateAbbr="MI"
      url="/locations/michigan"
      description={description}
      intro="Our Auburn showroom is in the northeast corner of Indiana, and we deliver Champion homes to the southern Michigan counties listed below. In Michigan a new HUD-code home is installed under HUD's own installation program, with permits from your local building department. Here is who answers for each part."
      facts={[
        { label: "New-home installers licensed by", value: "HUD (HUD-Administered Installation Program)" },
        { label: "State office", value: "LARA Bureau of Construction Codes, Mobile Home Section" },
        { label: "Building, electrical, plumbing, mechanical permits", value: "Your local building department" },
        { label: "Zoning", value: "Your township, city, village or county" },
      ]}
      sections={[
        {
          heading: "HUD licenses the installer of a new home",
          paragraphs: [
            "Since May 15, 2017, Michigan has been part of HUD's HUD-Administered Manufactured Home Installation Program. For a new HUD-code home like the ones we sell, the person who sets it must hold a HUD installation license. Ask any installer you are considering for that license before you sign with them.",
            "The state's own Mobile Home Section, in the Bureau of Construction Codes at LARA, administers Michigan's Mobile Home Commission Act and licenses installers and repairers for previously occupied homes. Its page points buyers of new homes to HUD for installer licensing and for complaints about installers and manufacturers.",
          ],
        },
        {
          heading: "Permits come from your local building department",
          paragraphs: [
            "LARA's guidance to installers is that they still obtain the electrical, mechanical, plumbing and building permits a home needs, as they always have. Those come from the building department that covers your township, city or village, so call it early to learn what it asks for.",
            "The state does not decide zoning. Whether a manufactured home is allowed on a parcel, and on what terms, is up to the local zoning office, and Michigan townships differ from one another more than many buyers expect.",
          ],
        },
        {
          heading: "What we handle and what you arrange",
          paragraphs: [
            "We sell the home, quote it line by line and arrange delivery to your Michigan address. You hire the licensed installer and the contractors for site work and the foundation, and you choose your own lender. The homes are built at Champion's Indiana plants: Topeka for Aspire and Redman, Decatur for Prime.",
            "Each section of a home travels as an oversize load, and oversize permits are issued state by state, so the route matters on both sides of the line. Tell us about tight turns, low wires or a soft lane at your site when we quote freight.",
          ],
        },
      ]}
      counties={[
        { name: "Branch", seat: "Coldwater" },
        { name: "Hillsdale", seat: "Hillsdale" },
        { name: "St. Joseph", seat: "Centreville" },
        { name: "Cass", seat: "Cassopolis" },
        { name: "Calhoun", seat: "Marshall" },
        { name: "Lenawee", seat: "Adrian" },
        { name: "Kalamazoo", seat: "Kalamazoo" },
        { name: "Jackson", seat: "Jackson" },
        { name: "Van Buren", seat: "Paw Paw" },
        { name: "Eaton", seat: "Charlotte" },
        { name: "Berrien", seat: "St. Joseph" },
        { name: "Barry", seat: "Hastings" },
        { name: "Ingham", seat: "Mason" },
        { name: "Allegan", seat: "Allegan" },
        { name: "Washtenaw", seat: "Ann Arbor" },
        { name: "Monroe", seat: "Monroe" },
      ]}
      contacts={[
        {
          name: "LARA Bureau of Construction Codes, Mobile Home Section",
          role: "Michigan's Mobile Home Commission Act and the state's manufactured housing rules.",
          href: "https://www.michigan.gov/lara/bureau-list/bcc/sections/mobile-home-section",
        },
        {
          name: "HUD Office of Manufactured Housing Programs",
          role: "Installer licensing for new homes in Michigan, and complaints about installers and manufacturers.",
          href: "https://hud.gov/hud-partners/manufactured-home",
        },
      ]}
      cityPages={[{ href: "/locations/kalamazoo", label: "Kalamazoo" }]}
      faqs={[
        {
          question: "Do you deliver manufactured homes to Michigan?",
          answer: "Yes. We deliver to every Michigan county whose county seat is within about 100 miles of our Auburn showroom, from Branch, Hillsdale and St. Joseph to Kalamazoo, Jackson and Washtenaw. Freight is quoted per route as its own line on your quote.",
        },
        {
          question: "Who can install a new manufactured home in Michigan?",
          answer: "An installer licensed under HUD's HUD-Administered Manufactured Home Installation Program, which has covered Michigan since May 15, 2017. Ask for the installer's HUD license before you hire them.",
        },
        {
          question: "Do I need permits to place a manufactured home in Michigan?",
          answer: "Yes. The installer obtains the building, electrical, plumbing and mechanical permits from your local building department.",
        },
        {
          question: "Who decides whether a manufactured home is allowed on my Michigan land?",
          answer: "Your township, city, village or county zoning office. Ask them what applies to your parcel before you buy land or order a home.",
        },
      ]}
    />
  );
}
