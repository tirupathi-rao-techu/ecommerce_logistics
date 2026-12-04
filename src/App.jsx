import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "./features/auth/authSlice";
import { fetchManifests, fetchPickups, inscanShipment, receiveManifest } from "./features/logistics/logisticsSlice";
import api from "./services/api";
import RequireAuth from "./routes/RequireAuth";
import LoginPage from "./pages/LoginPage";

function LogisticsShell() {
  const { user } = useSelector((state) => state.auth);
  const { pickups, manifests } = useSelector((state) => state.logistics);
  const dispatch = useDispatch();
  const [tab, setTab] = useState("dashboard");
  const [analytics, setAnalytics] = useState(null);
  const [hubs, setHubs] = useState([]);
  const [hubName, setHubName] = useState("");
  const [hubCity, setHubCity] = useState("");
  const [riders, setRiders] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [shipmentId, setShipmentId] = useState("");
  const [riderId, setRiderId] = useState("");
  const [assignMsg, setAssignMsg] = useState("");

  useEffect(() => {
    dispatch(fetchPickups());
    dispatch(fetchManifests());
    api.get("/analytics/logistics/").then((r) => setAnalytics(r.data)).catch(() => {});
    api.get("/logistics/hubs/").then((r) => setHubs(r.data)).catch(() => {});
    api.get("/logistics/riders/").then((r) => setRiders(r.data)).catch(() => {});
    api.get("/logistics/shipments/").then((r) => setShipments(r.data)).catch(() => {});
  }, [dispatch]);

  return (
    <div style={{ minHeight: "100vh", background: "#F1F3F6", fontFamily: "Inter, Roboto, sans-serif" }}>
      <header style={{ background: "#2874F0", color: "#fff", padding: "12px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 20, fontWeight: 700 }}>Ekart Logistics Hub</div>
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={() => setTab("dashboard")} style={{ background: tab === "dashboard" ? "#172337" : "transparent", color: "#fff", border: "1px solid #fff", padding: "6px 14px", cursor: "pointer" }}>Dashboard</button>
          <button onClick={() => setTab("pickups")} style={{ background: tab === "pickups" ? "#172337" : "transparent", color: "#fff", border: "1px solid #fff", padding: "6px 14px", cursor: "pointer" }}>Pickups ({pickups.length})</button>
          <button onClick={() => setTab("manifests")} style={{ background: tab === "manifests" ? "#172337" : "transparent", color: "#fff", border: "1px solid #fff", padding: "6px 14px", cursor: "pointer" }}>Manifests ({manifests.length})</button>
          <button onClick={() => setTab("hubs")} style={{ background: tab === "hubs" ? "#172337" : "transparent", color: "#fff", border: "1px solid #fff", padding: "6px 14px", cursor: "pointer" }}>Hubs ({hubs.length})</button>
          <button onClick={() => setTab("riders")} style={{ background: tab === "riders" ? "#172337" : "transparent", color: "#fff", border: "1px solid #fff", padding: "6px 14px", cursor: "pointer" }}>Assign Rider ({riders.length})</button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span>{user?.full_name}</span>
          <button onClick={() => dispatch(logout())} style={{ background: "#fff", color: "#2874F0", border: "none", padding: "6px 16px", fontWeight: 600, borderRadius: 2, cursor: "pointer" }}>Logout</button>
        </div>
      </header>
      <main style={{ maxWidth: 1100, margin: "24px auto", padding: 24, background: "#fff", borderRadius: 4, boxShadow: "0 1px 2px rgba(0,0,0,0.1)" }}>
        {tab === "pickups" && (
          <>
            <h2 style={{ marginTop: 0 }}>Seller Pickup & Hub Inscan Queue</h2>
            {pickups.length === 0 ? <p style={{ color: "#878787" }}>No pickups pending.</p> : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ background: "#F5F7FA", textAlign: "left" }}><th style={{ padding: 10 }}>SubOrder</th><th style={{ padding: 10 }}>Seller</th><th style={{ padding: 10 }}>Subtotal</th><th style={{ padding: 10 }}>Action</th></tr>
                </thead>
                <tbody>
                  {pickups.map((p) => (
                    <tr key={p.id} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: 10, fontWeight: 600 }}>{p.sub_order_number}</td>
                      <td style={{ padding: 10 }}>{p.seller_name}</td>
                      <td style={{ padding: 10 }}>₹{p.subtotal}</td>
                      <td style={{ padding: 10 }}>
                        <button onClick={() => dispatch(inscanShipment({ subOrderId: p.id }))} style={{ background: "#388E3C", color: "#fff", border: "none", padding: "6px 12px", cursor: "pointer" }}>Mark Picked Up & Inscan</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
        {tab === "dashboard" && (
          <>
            <h2 style={{ marginTop: 0 }}>Logistics Dashboard</h2>
            {!analytics ? (
              <p>Loading metrics...</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                {Object.entries(analytics).map(([k, v]) => (
                  <div key={k} style={{ padding: 16, border: "1px solid #E0E0E0", borderRadius: 4, background: "#FAFAFA" }}>
                    <div style={{ fontSize: 12, color: "#878787", textTransform: "uppercase" }}>{k.replaceAll("_", " ")}</div>
                    <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>{String(v)}</div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
        {tab === "hubs" && (
          <>
            <h2 style={{ marginTop: 0 }}>Hub Management</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!hubName || !hubCity) return;
                const { data } = await api.post("/logistics/hubs/", { name: hubName, city: hubCity });
                setHubs((prev) => [data, ...prev]);
                setHubName("");
                setHubCity("");
              }}
              style={{ display: "flex", gap: 8, marginBottom: 16 }}
            >
              <input placeholder="Hub Name" value={hubName} onChange={(e) => setHubName(e.target.value)} style={{ padding: 8, border: "1px solid #ccc" }} />
              <input placeholder="City" value={hubCity} onChange={(e) => setHubCity(e.target.value)} style={{ padding: 8, border: "1px solid #ccc" }} />
              <button type="submit" style={{ background: "#2874F0", color: "#fff", border: "none", padding: "8px 16px", cursor: "pointer" }}>Add Hub</button>
            </form>
            {hubs.map((h) => (
              <div key={h.id} style={{ padding: "10px 0", borderBottom: "1px solid #F0F0F0" }}>
                <b>{h.name}</b> — {h.city}
              </div>
            ))}
          </>
        )}
        {tab === "riders" && (
          <>
            <h2 style={{ marginTop: 0 }}>Assign Delivery Partner</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!shipmentId || !riderId) return;
                try {
                  await api.post("/logistics/assign-rider/", { shipment_id: shipmentId, partner_id: riderId });
                  setAssignMsg("Rider assigned successfully.");
                  setShipmentId("");
                } catch (err) {
                  setAssignMsg(err.response?.data?.detail || "Assignment failed.");
                }
              }}
              style={{ display: "flex", gap: 8, marginBottom: 16 }}
            >
              <select value={shipmentId} onChange={(e) => setShipmentId(e.target.value)} style={{ flex: 1, padding: 8, border: "1px solid #ccc" }}>
                <option value="">Select Shipment</option>
                {shipments.map((s) => (
                  <option key={s.id} value={s.id}>{s.sub_order_number} — {s.products || "Product"} ({s.status})</option>
                ))}
              </select>
              <select value={riderId} onChange={(e) => setRiderId(e.target.value)} style={{ padding: 8, border: "1px solid #ccc" }}>
                <option value="">Select Online Rider</option>
                {riders.map((r) => (
                  <option key={r.id} value={r.id}>{r.user_name || r.id} ({r.is_available ? "Online" : "Offline"})</option>
                ))}
              </select>
              <button type="submit" style={{ background: "#388E3C", color: "#fff", border: "none", padding: "8px 16px", cursor: "pointer" }}>Assign</button>
            </form>
            {assignMsg && <p style={{ fontWeight: 600 }}>{assignMsg}</p>}
          </>
        )}
        {tab === "manifests" && (
          <>
            <h2 style={{ marginTop: 0 }}>Line-Haul Manifests</h2>
            {manifests.map((m) => (
              <div key={m.id} style={{ display: "flex", justifyContent: "space-between", padding: 12, borderBottom: "1px solid #eee" }}>
                <div><strong>{m.manifest_code}</strong> — Vehicle: {m.vehicle_number} ({m.status})</div>
                {m.status !== "RECEIVED" && (
                  <button onClick={() => dispatch(receiveManifest(m.id))} style={{ background: "#2874F0", color: "#fff", border: "none", padding: "6px 12px", cursor: "pointer" }}>Receive Manifest</button>
                )}
              </div>
            ))}
          </>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage portalTitle="Ekart Logistics" subtitle="Hub sorting, line-haul manifests, and shipment tracking" />} />
        <Route path="/" element={<RequireAuth allowedRole="LOGISTICS_MANAGER"><LogisticsShell /></RequireAuth>} />
      </Routes>
    </BrowserRouter>
  );
}
