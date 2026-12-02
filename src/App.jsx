import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "./features/auth/authSlice";
import { fetchManifests, fetchPickups, inscanShipment, receiveManifest } from "./features/logistics/logisticsSlice";
import RequireAuth from "./routes/RequireAuth";
import LoginPage from "./pages/LoginPage";

function LogisticsShell() {
  const { user } = useSelector((state) => state.auth);
  const { pickups, manifests } = useSelector((state) => state.logistics);
  const dispatch = useDispatch();
  const [tab, setTab] = useState("pickups");

  useEffect(() => {
    dispatch(fetchPickups());
    dispatch(fetchManifests());
  }, [dispatch]);

  return (
    <div style={{ minHeight: "100vh", background: "#F1F3F6", fontFamily: "Inter, Roboto, sans-serif" }}>
      <header style={{ background: "#2874F0", color: "#fff", padding: "12px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 20, fontWeight: 700 }}>Ekart Logistics Hub</div>
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={() => setTab("pickups")} style={{ background: tab === "pickups" ? "#172337" : "transparent", color: "#fff", border: "1px solid #fff", padding: "6px 14px", cursor: "pointer" }}>Pickups ({pickups.length})</button>
          <button onClick={() => setTab("manifests")} style={{ background: tab === "manifests" ? "#172337" : "transparent", color: "#fff", border: "1px solid #fff", padding: "6px 14px", cursor: "pointer" }}>Manifests ({manifests.length})</button>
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
