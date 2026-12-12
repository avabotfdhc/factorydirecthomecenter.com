import { generateMetadata as genMeta } from "@/lib/seo";
import { StateServicePage } from "../StateServicePage";

// Kyle, 2026-12-12: we deliver to every Ohio county within about 100 miles of
// the Auburn showroom. Counties: those whose county seat is within about 100
// miles in a straight line (computed from each seat's coordinates; no
// per-county mileage is published, because none is vetted).
//
// Facts checked against public sources on 2026-12-12:
// - Ohio Department of Commerce, Building Standards / Industrial Compliance
//   joint advisory, March 2020 (dam.assets.ohio.gov … ManufacturedHomeRegulationMarch2020.pdf):
//   the Ohio Manufactured Homes Commission was abolished and its duties moved to
//   the Division of Industrial Compliance on January 21, 2018.
// - Ohio Revised Code 4781.04: the division's exclusive authority over
//   installers, installation, and foundations and support systems.
// - Ohio Administrative Code 4781-8-01 (installer license; training course and
//   exam; two-year term), 4781-7-01 (inspections by certified inspectors; the
//   inspection seal is not affixed until the home meets Ohio's installation
//   standards), chapter 4781-6 (installation standards).
// - The division's Manufactured Homes Program Seal Report (mhpsealreport.com.ohio.gov)
//   and its published contact address.
// Zoning stays with the township, village, city or county; nothing here says
// what any of them allows.

const description =
  "We deliver Champion homes to northwest Ohio counties from Bryan and Defiance to Toledo and Lima. Who licenses Ohio installers, who inspects, and what we handle.";

export const metadata = genMeta({
  title: "Manufactured Homes Delivered to Northwest Ohio",
  description,
  keywords: [
    "manufactured homes northwest ohio",
    "mobile homes for sale ohio",
    "champion homes ohio",
    "manufactured homes defiance ohio",
    "mobile homes bryan ohio",
  ],
  url: "/locations/ohio",
});

export default function OhioPage() {
  return (
    <StateServicePage
      state="Ohio"
      stateAbbr="OH"
      url="/locations/ohio"
      description={description}
      intro="Our Auburn showroom is in DeKalb County, which borders Ohio, and we deliver Champion homes to the northwest Ohio counties listed below. Ohio runs its own installation program, so the installer and the inspection work differently from Indiana. Here is who answers for each part."
      facts={[
        { label: "Installers licensed by", value: "Ohio Dept. of Commerce, Division of Industrial Compliance" },
        { label: "Installation inspected by", value: "A state-certified inspector, then a state seal" },
        { label: "Installation standards", value: "Ohio Administrative Code chapter 4781-6" },
        { label: "Zoning", value: "Your township, village, city or county" },
      ]}
      sections={[
        {
          heading: "Ohio licenses the installer and inspects the set-up",
          paragraphs: [
            "Since January 21, 2018, the Ohio Department of Commerce's Division of Industrial Compliance has run the state's manufactured homes program. Ohio law gives it exclusive authority over manufactured home installers, the installation itself, and the foundation and support system under the home. Before that, a separate Ohio Manufactured Homes Commission did the job, and older guides still use that name.",
            "The person who sets your home must hold an Ohio installer license, which the division issues after a training course and an exam and which runs for two years. Ask any installer you are considering for their Ohio license number before you sign with them.",
          ],
        },
        {
          heading: "The inspection and the seal",
          paragraphs: [
            "Every installation in Ohio is inspected by an inspector the state has certified, working from the state's checklist. When the home passes, it gets an Ohio inspection seal carrying the installer's name and license number and the home's serial number, and the seal goes on only once the home meets Ohio's installation standards. The division publishes a seal report you can search.",
            "That inspection is about the set-up. Zoning, sewage and well permits, driveways and the building permits for anything you add, such as a garage or deck, still come from your local offices.",
          ],
        },
        {
          heading: "What we handle and what you arrange",
          paragraphs: [
            "We sell the home, quote it line by line and arrange delivery to your Ohio address. You hire the Ohio-licensed installer and the contractors for site work and the foundation, and you choose your own lender. The homes are built at Champion's Indiana plants: Topeka for Aspire and Redman, Decatur for Prime.",
            "Each section of a home travels as an oversize load, and oversize permits are issued state by state, so the route matters on both sides of the line. Tell us about tight turns, low wires or a soft lane at your site when we quote freight.",
          ],
        },
      ]}
      counties={[
        { name: "Williams", seat: "Bryan" },
        { name: "Paulding", seat: "Paulding" },
        { name: "Defiance", seat: "Defiance" },
        { name: "Van Wert", seat: "Van Wert" },
        { name: "Henry", seat: "Napoleon" },
        { name: "Fulton", seat: "Wauseon" },
        { name: "Putnam", seat: "Ottawa" },
        { name: "Mercer", seat: "Celina" },
        { name: "Allen", seat: "Lima" },
        { name: "Auglaize", seat: "Wapakoneta" },
        { name: "Wood", seat: "Bowling Green" },
        { name: "Hancock", seat: "Findlay" },
        { name: "Lucas", seat: "Toledo" },
        { name: "Shelby", seat: "Sidney" },
        { name: "Hardin", seat: "Kenton" },
        { name: "Darke", seat: "Greenville" },
        { name: "Logan", seat: "Bellefontaine" },
        { name: "Seneca", seat: "Tiffin" },
      ]}
      contacts={[
        {
          name: "Ohio Division of Industrial Compliance, Manufactured Homes",
          role: "Installer licenses and the state installation program. ohiomanufacturedhomes@com.ohio.gov.",
          href: "mailto:ohiomanufacturedhomes@com.ohio.gov",
        },
        {
          name: "Manufactured Homes Program Seal Report",
          role: "Look up the inspection seal on an Ohio installation.",
          href: "https://mhpsealreport.com.ohio.gov/",
        },
        {
          name: "Ohio installation standards (OAC 4781-6)",
          role: "The standards an Ohio installation is inspected against.",
          href: "https://codes.ohio.gov/ohio-administrative-code/chapter-4781-6",
        },
      ]}
      cityPages={[{ href: "/locations/toledo", label: "Toledo" }]}
      faqs={[
        {
          question: "Do you deliver manufactured homes to Ohio?",
          answer: "Yes. We deliver to every Ohio county whose county seat is within about 100 miles of our Auburn showroom, from Williams and Defiance to Lucas, Allen and Hancock. Freight is quoted per route as its own line on your quote.",
        },
        {
          question: "Who can install a manufactured home in Ohio?",
          answer: "An installer licensed by the Ohio Department of Commerce's Division of Industrial Compliance. Ask for the installer's Ohio license number before you hire them.",
        },
        {
          question: "Is a manufactured home installation inspected in Ohio?",
          answer: "Yes. A state-certified inspector checks the installation, and the home gets an Ohio inspection seal only once it meets the state's installation standards.",
        },
        {
          question: "Who decides whether a manufactured home is allowed on my Ohio land?",
          answer: "Your township, village, city or county zoning office. Ask them what applies to your parcel before you buy land or order a home.",
        },
      ]}
    />
  );
}
