import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchPickups = createAsyncThunk("logistics/pickups", async () => {
  const { data } = await api.get("/logistics/pickups/");
  return data;
});

export const inscanShipment = createAsyncThunk("logistics/inscan", async ({ subOrderId, hubId }) => {
  const { data } = await api.post(`/logistics/shipments/${subOrderId}/inscan/`, { hub_id: hubId });
  return { subOrderId, shipment: data };
});

export const fetchManifests = createAsyncThunk("logistics/manifests", async () => {
  const { data } = await api.get("/logistics/manifests/");
  return data;
});

export const receiveManifest = createAsyncThunk("logistics/receiveManifest", async (id) => {
  const { data } = await api.post(`/logistics/manifests/${id}/receive/`);
  return data;
});

const logisticsSlice = createSlice({
  name: "logistics",
  initialState: { pickups: [], manifests: [] },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPickups.fulfilled, (state, action) => { state.pickups = action.payload; })
      .addCase(inscanShipment.fulfilled, (state, action) => {
        state.pickups = state.pickups.filter((p) => p.id !== action.payload.subOrderId);
      })
      .addCase(fetchManifests.fulfilled, (state, action) => { state.manifests = action.payload; })
      .addCase(receiveManifest.fulfilled, (state, action) => {
        const idx = state.manifests.findIndex((m) => m.id === action.payload.id);
        if (idx !== -1) state.manifests[idx] = action.payload;
      });
  },
});

export default logisticsSlice.reducer;
