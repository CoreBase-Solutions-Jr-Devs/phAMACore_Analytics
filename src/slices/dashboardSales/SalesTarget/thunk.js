
import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  getSalesTarget as getSalesTargetApi,
} from "../../../helpers/fakebackend_helper.js";

export const getSalesTarget = createAsyncThunk(
  "powerbi/getSalesTarget",
  async (params, { rejectWithValue }) => {
    try {
      const response = await getSalesTargetApi(params);

      return response.data || response;
    } catch (error) {
      console.error("[API THUNK] Request failed", {
        params,
        error,
      });

      return rejectWithValue(error.message);
    }
  },
);