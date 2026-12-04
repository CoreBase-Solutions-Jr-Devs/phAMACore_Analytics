
import { createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";

import {
  getKPIOverdueAccounts as getKPIOverdueAccountsApi,
} from "../../../helpers/fakebackend_helper.js";

export const getKPIOverdueAccounts = createAsyncThunk(
  "powerbi/getKPIOverdueAccounts",
  async (params, { rejectWithValue }) => {
    try {
      const response = await getKPIOverdueAccountsApi(params);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);
