import { ErrorNote, useAction } from "../ui/action";
import { setMember, useRows, type Me } from "./data";
import type { Member } from "./schemas";

export function Members({ me }: { me: Me }) {
  const { rows, error } = useRows<Member>("users", { field: "name" });
  const action = useAction();
  return (
    <>
      <h2>Members</h2>
      <ErrorNote message={error || action.error} />
      {!rows && !error && <p className="muted">Loading…</p>}
      <ul className="plain">
        {rows?.map((m) => (
          <li key={m.id}>
            <strong>{m.name}</strong> <span className="muted">{m.email} · {m.role} · {m.status}</span>
            {m.id !== me.uid && (
              <div className="row">
                {m.status !== "approved" && (
                  <button className="primary" onClick={() => action.run(() => setMember(m.id, { status: "approved" }))}>Approve</button>
                )}
                {m.status !== "disabled" && (
                  <button className="danger" onClick={() => confirm(`Turn off access for ${m.name}?`) && action.run(() => setMember(m.id, { status: "disabled" }))}>
                    Turn off access
                  </button>
                )}
                {m.status === "approved" && (
                  <button onClick={() => action.run(() => setMember(m.id, { role: m.role === "admin" ? "member" : "admin" }))}>
                    {m.role === "admin" ? "Make member" : "Make admin"}
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
