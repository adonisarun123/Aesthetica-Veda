import { getBranches } from "@/lib/data";
import { directionsUrl, displayPhone, oneLineAddress } from "@/lib/format";
import { QuickActions } from "./QuickActions";

/**
 * Mobile bottom action bar (PRD section 10): Call opens a clinic chooser,
 * WhatsApp goes to central reception only (labelled as such), Request opens
 * the form. Branch data is read on the server and passed down.
 */
export async function BottomActions() {
  const branches = await getBranches();
  const wa = branches.find((b) => b.whatsapp);
  return (
    <QuickActions
      branches={branches.map((b) => ({
        slug: b.slug,
        shortName: b.shortName,
        address: oneLineAddress(b),
        phone: b.phone,
        phoneDisplay: b.phone ? displayPhone(b.phone) : null,
        directions: directionsUrl(b),
      }))}
      whatsapp={
        wa?.whatsapp
          ? {
              href: `https://wa.me/${wa.whatsapp.replace("+", "")}`,
              label: wa.whatsappLabel ?? "Message central reception on WhatsApp",
            }
          : null
      }
    />
  );
}
