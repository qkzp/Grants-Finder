import { getAuth, readSession } from "@/lib/auth";
import { isSessionDataRoute } from "@/lib/session";

const handler = async (request: Request) => {
  // Session-returning routes go through the same 90-day check as readSession, which also deletes
  // expired sessions. Refused requests get no session data.
  if (request.method === "GET" && isSessionDataRoute(new URL(request.url).pathname)) {
    if (!(await readSession(request.headers))) {
      const path = new URL(request.url).pathname;
      return path.endsWith("/get-session")
        ? Response.json(null)
        : Response.json({ message: "Unauthorized" }, { status: 401 });
    }
  }
  return getAuth().handler(request);
};

export { handler as GET, handler as POST };
