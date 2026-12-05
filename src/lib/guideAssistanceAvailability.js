/**
 * "I'm available" for tourists looking for a guide, and the fair guide order the admin sees.
 * Guides only ever see the request itself (never the tourist's name or contact) and their own answer.
 */

/** Requests no guide holds yet, so guides can say they are available. */
export const OPEN_GUIDE_REQUEST_STATUSES = ["Pending", "Declined"];

/** True when the availability table is not set up yet (migration 058 not applied). */
export function isMissingAvailabilityTable(error) {
  const text = `${error?.code || ""} ${error?.message || ""}`;
  return /42P01|PGRST205|does not exist|schema cache/i.test(text);
}

/** What a guide may see of an open request: no tourist name, email or phone. */
export function toOpenGuideRequest(row, availableRequestIds = new Set()) {
  return {
    id: row.id,
    assistance_type: row.assistance_type,
    location: row.location,
    preferred_at: row.preferred_at || null,
    tourist_count: row.tourist_count,
    details: row.details || null,
    created_at: row.created_at,
    iAmAvailable: availableRequestIds.has(row.id),
  };
}

/**
 * Fair order for picking a guide: guides who said "I'm available" for this request first,
 * then guides who are free now (not on a tour), then whoever had the fewest help requests
 * in the last 30 days, then by name.
 */
export function rankGuidesForAssignment(guides = [], availableGuideIds = []) {
  const available = new Set(availableGuideIds);
  return [...guides].sort((a, b) => {
    const aAvail = available.has(a.id), bAvail = available.has(b.id);
    if (aAvail !== bAvail) return aAvail ? -1 : 1;
    if (Boolean(a.onDuty) !== Boolean(b.onDuty)) return a.onDuty ? 1 : -1;
    const aCount = a.helpRequests30d || 0, bCount = b.helpRequests30d || 0;
    if (aCount !== bCount) return aCount - bCount;
    return String(a.full_name || "").localeCompare(String(b.full_name || ""));
  });
}

/** Text of the notice every active guide gets when a tourist is looking for a guide. No tourist contact details. */
export function openGuideRequestNotice(request) {
  const count = Number(request?.tourist_count) || 1;
  return {
    title: "A tourist is looking for a guide",
    message: `"${request?.assistance_type || "Guide help"}" at ${request?.location || "Daet"} (${count} tourist${count === 1 ? "" : "s"}). If you can help, tap I'm available in Help requests. The Tourism Office will choose the guide.`,
  };
}
