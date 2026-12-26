import apiClient from "@/lib/apiClient";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";


const initialState = {
    isLoading : false,
    productList : [],
    productDetails: null,
}

export const fetchAllFilteredProducts = createAsyncThunk(
    'shopProducts/fetchAllFilteredProducts',
    async ({filterParams, sortParams}) => {
        // console.log(fetchAllFilteredProducts, "Thunk called");
        const query = new URLSearchParams({ sortBy: sortParams });
        for (const [name, values] of Object.entries(filterParams)) {
            if (values?.length) query.set(name, String(values));
        }
        const url = "/api/shop/get-products?" + query;
        try {
            const response = await apiClient.get(url);
            return response.data;
        } catch (error) {
            if (error.response?.status !== 503) throw error;
            await new Promise(resolve => setTimeout(resolve, 5000));
            const response = await apiClient.get(url);
            return response.data;
        }
    }
);

export const fetchProductsDetails = createAsyncThunk(
    'shopProducts/fetchProductsDetails',
    async (id) => {
        // console.log(fetchAllFilteredProducts, "Thunk called");
        const response = await apiClient(`/api/shop/get-products/${id}`, {
            withCredentials: true,
        });

        return response.data;
    }
);




export const shopProductSlice = createSlice({
    name: 'shopProducts',
    initialState,
    reducers: {
        setProductDetails: (state) => {
            state.productDetails = null;
        }
    },
    extraReducers: (builder) => {
        builder
        .addCase(fetchAllFilteredProducts.pending, (state, action) => {
            state.requestId = action.meta.requestId;
            state.error = null;
            state.productList = [];
            state.isLoading = true;
        })
        .addCase(fetchAllFilteredProducts.fulfilled, (state, action) => {
            if (action.meta.requestId !== state.requestId) return;
            //  console.log("Fetched Products:", action.payload);
            state.isLoading = false;
            const list = action.payload?.data ?? action.payload;
            state.productList = Array.isArray(list) ? list : [];
        })
        .addCase(fetchAllFilteredProducts.rejected, (state, action) => {
            if (action.meta.requestId !== state.requestId) return;
            state.error = "Could not load products. Please try again.";
            state.isLoading = false;
            state.productList = [];
        });
        builder
        .addCase(fetchProductsDetails.pending, (state) => {
            state.detailsLoading = true;
        })
        .addCase(fetchProductsDetails.fulfilled, (state, action) => {
            //  console.log("Fetched Products:", action.payload);
            state.detailsLoading = false;
            state.productDetails = action.payload;
        })
        .addCase(fetchProductsDetails.rejected, (state) => {
            state.detailsLoading = false;
            state.productDetails = null;
        });
    }   
});

export const { setProductDetails } = shopProductSlice.actions;
export default shopProductSlice.reducer;