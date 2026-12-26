import Link from "next/link";
import { CreditCard, MapPin, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "./status-badge";
import type { Document } from "@/types";

const docTypeLabels: Record<string, string> = {
  NATIONAL_ID: "National ID",
  PASSPORT: "Passport",
  BIRTH_CERTIFICATE: "Birth Certificate",
  EDUCATION_CERTIFICATE: "Education Certificate",
  HEALTH_CARD: "Health Card",
  OTHER: "Other",
};

function maskDocNo(no: string) {
  if (no.length <= 4) return no;
  return no.slice(0, 2) + "****" + no.slice(-3);
}

export function DocumentCard({ doc }: { doc: Document }) {
  return (
    <Link href={`/documents/${doc.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#16a34a]/10 shrink-0">
              <CreditCard className="h-5 w-5 text-[#16a34a]" />
            </div>
            <div>
              <p className="font-semibold text-sm">{docTypeLabels[doc.docType] ?? doc.docType}</p>
              <p className="text-[#71717a] text-xs font-mono mt-0.5">{maskDocNo(doc.documentNo)}</p>
              <div className="flex items-center gap-2 mt-2">
                {doc.hasContact && (
                  <span className="flex items-center gap-1 text-xs text-[#71717a]">
                    <Phone className="h-3 w-3" /> Contact
                  </span>
                )}
                {doc.hasLocation && (
                  <span className="flex items-center gap-1 text-xs text-[#71717a]">
                    <MapPin className="h-3 w-3" /> Location
                  </span>
                )}
              </div>
            </div>
          </div>
          <StatusBadge status={doc.status} />
        </CardContent>
      </Card>
    </Link>
  );
}
