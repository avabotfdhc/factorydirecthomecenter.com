import { receiveLead } from "@/lib/lead-intake";
import { allowPublicLeadSubmission } from "@/lib/lead-rate-limit";

export const maxDuration = 30;

export async function POST(request: Request) {
  if (!allowPublicLeadSubmission(request.headers)) {
    return Response.json(
      { error: "Too many submissions. Please call (260) 308-1457." },
      { status: 429, headers: { "Retry-After": "600" } },
    );
  }
  return receiveLead(request);
}
