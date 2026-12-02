import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../features/auth/authSlice";

export default function LoginPage({ portalTitle = "Flipkart", subtitle = "Get access to your Orders, Wishlist and Recommendations" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { status, error } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(loginUser({ email, password }));
    if (res.meta.requestStatus === "fulfilled") {
      navigate("/");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F1F3F6", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, Roboto, sans-serif" }}>
      <div style={{ display: "flex", width: 760, minHeight: 460, background: "#fff", borderRadius: 4, boxShadow: "0 2px 8px rgba(0,0,0,0.12)", overflow: "hidden" }}>
        <div style={{ width: "40%", background: "#2874F0", color: "#fff", padding: 32, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 26, fontWeight: 600 }}>{portalTitle}</h2>
            <p style={{ marginTop: 14, fontSize: 15, lineHeight: 1.5, color: "#DBDBDB" }}>{subtitle}</p>
          </div>
          <div style={{ fontSize: 12, color: "#FFE500" }}>Powered by Unified DRF Architecture</div>
        </div>
        <form onSubmit={handleSubmit} style={{ width: "60%", padding: 36, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
          <h3 style={{ margin: 0, color: "#212121" }}>Sign In</h3>
          {error && <div style={{ color: "#D32F2F", fontSize: 13, background: "#FFEBEE", padding: 10, borderRadius: 4 }}>{String(error)}</div>}
          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: "12px 10px", border: "none", borderBottom: "1px solid #E0E0E0", outline: "none", fontSize: 15 }}
          />
          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ padding: "12px 10px", border: "none", borderBottom: "1px solid #E0E0E0", outline: "none", fontSize: 15 }}
          />
          <button
            type="submit"
            disabled={status === "loading"}
            style={{ marginTop: 10, padding: 14, background: "#FB641B", color: "#fff", border: "none", borderRadius: 2, fontSize: 15, fontWeight: 600, cursor: "pointer" }}
          >
            {status === "loading" ? "Signing in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
