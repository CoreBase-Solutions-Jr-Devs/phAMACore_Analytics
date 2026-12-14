import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  getKPISalesTransactions as getKPISalesTransactionsApi,
} from "../../../helpers/fakebackend_helper.js";

export const getKPISalesTransactions = createAsyncThunk(
  "powerbi/getKPISalesTransactions",
  async (params, { rejectWithValue }) => {
    try {
      const response = await getKPISalesTransactionsApi(params);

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











