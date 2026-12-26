export const instant = false;

import { DocumentDetail } from "./document-detail";

export default function DocumentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <DocumentDetail params={params} />;
}
