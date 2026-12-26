import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import apiClient from "@/lib/apiClient";

const initialState = {
  isLoading: false,
  searchResults: [],
};

export const getSearchResults = createAsyncThunk(
  "/search/getSearchResults",
  async (keyword) => {
    const response = await apiClient.get(
      `/api/search/${encodeURIComponent(keyword)}`
    );
    return response.data;
  }
);

const searchSlice = createSlice({
  name: "searchSlice",
  initialState,
  reducers: {
    resetSearchResults: () => {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSearchResults.pending, (state, action) => {
        state.query = action.meta.arg;
        state.requestId = action.meta.requestId;
        state.error = null;
        state.isLoading = true;
      })
      .addCase(getSearchResults.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.searchResults = action.payload.data;
        // console.log(state.searchResults, "state.searchResultsstate.searchResults");
      })
      .addCase(getSearchResults.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        if (!action.meta.aborted) state.error = "Search is unavailable. Please try again.";
        state.isLoading = false;
        state.searchResults = [];
      });
  },
});

export const { resetSearchResults } = searchSlice.actions;

export default searchSlice.reducer;