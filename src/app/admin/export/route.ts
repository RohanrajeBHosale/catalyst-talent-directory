import { NextResponse, type NextRequest } from "next/server";
import { getAllProfilesForAdmin, getIsAdmin } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { profilesToCsv } from "@/lib/csv";

/** CSV export of member data for admins. Optional ?status=approved|pending|hidden|rejected */
export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured || !(await getIsAdmin())) {
    return NextResponse.json({ error: "Admins only" }, { status: 403 });
  }
  const status = request.nextUrl.searchParams.get("status");
  const profiles = (await getAllProfilesForAdmin()).filter((p) => !status || p.profile_status === status);
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(profilesToCsv(profiles), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="catalyst-talent-${status ?? "all"}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
