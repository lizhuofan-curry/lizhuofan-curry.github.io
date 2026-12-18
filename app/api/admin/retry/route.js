import { route } from "../../../../lib/site-api";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
function handle(request) {
  return route(request, true);
}
export { handle as GET, handle as POST };
