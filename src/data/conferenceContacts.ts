export const conferenceVenue = "Creativa Damanhour, Egypt";

const contactEmail = "amrabohany@cis.dmu.edu.eg";
const contactPhone = "+20 101 643 0400";
type ConferenceContact = {
  icon: "email" | "phone" | "location";
  text: string;
  href?: string;
};

export const conferenceContacts: readonly ConferenceContact[] = [
  {
    icon: "email",
    text: contactEmail,
    href: `mailto:${contactEmail}`,
  },
  {
    icon: "phone",
    text: contactPhone,
    href: `tel:${contactPhone.replaceAll(" ", "")}`,
  },
  {
    icon: "location",
    text: "Creativa & Faculty of Medicine, Damanhour, Beheira, Egypt",
  },
];
