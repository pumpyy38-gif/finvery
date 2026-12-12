import { articleEntries, contentEntries, toXml, xmlResponse } from "@/lib/sitemap-data";

export const dynamic = "force-dynamic";

export function GET() {
  return xmlResponse(toXml([...contentEntries(), ...articleEntries()]));
}
