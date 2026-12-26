import apiClient from "@/lib/apiClient"
import { createSlice, createAsyncThunk} from "@reduxjs/toolkit"




const initialState = {
    cartItems : [],
    isLoading : false
}

export const addToCart = createAsyncThunk(
    'cart/addCartItem',
    async({ userId, productId, quantity }, { rejectWithValue })=>{
       try {
        //  console.log({ userId, productId, quantity });
         const response = await apiClient.post('/api/cart/add', {
            userId,
            productId,
            quantity
         });
         return response.data;
       } catch (error) {
         return rejectWithValue({
           status: error.response?.status,
           message: error.response?.data?.message || "Could not add item to cart",
         });
       }
    }
)

export const fetchCartItem = createAsyncThunk(
    'cart/getCartItems',
    async(userId)=>{
         // API call to add item to cart
         const response = await apiClient.get(`/api/cart/get/${userId}`, {
         });
         return response.data;
    }
)

export const updateCartQuantity = createAsyncThunk(
  'cart/updateCartQuantity',
  async ({ userId, productId, quantity }) => {
        const response = await apiClient.put(
            '/api/cart/update-cart',
      { userId, productId, quantity }
    );
    return response.data;
  }
);


export const deleteCartItem = createAsyncThunk(
    'cart/deleteCartItem',
    async({ userId, productId })=>{
         const response = await apiClient.delete(`/api/cart/${userId}/${productId}`);
         return response.data;
    }
)

const cartSlice = createSlice({
    name : 'Shoppingcart',
    initialState : initialState,
    reducers: {},
    extraReducers: (builder) =>{
        builder
        .addCase("auth/sessionEnded", () => initialState)
        .addCase("auth/logout/pending", () => initialState)
        .addCase(addToCart.pending, (state) =>{
            state.isLoading = true;
        })
        .addCase(addToCart.fulfilled, (state, action) =>{
            state.isLoading = false;
            // The add response contains IDs only. Keep the populated cart until refresh.
            // console.log("Add to Cart Success:", action.payload);
        })
        .addCase(addToCart.rejected, (state, action) =>{
            if (action.payload?.status === 401) return initialState;
            state.isLoading = false;
        })
        .addCase(fetchCartItem.pending, (state, action) =>{
            state.requestId = action.meta.requestId;
            state.isLoading = true;
        }
        )
        .addCase(fetchCartItem.fulfilled, (state, action) =>{
            if (state.requestId !== action.meta.requestId) return;
            state.isLoading = false;
            state.cartItems = action.payload.data ?? { items: [] };
        })
        .addCase(fetchCartItem.rejected, (state, action) =>{
            if (state.requestId !== action.meta.requestId) return;
            state.isLoading = false;
            state.cartItems = [];
        } )
        .addCase(updateCartQuantity.pending, (state) =>{
            state.isLoading = true;
        })
        .addCase(updateCartQuantity.fulfilled, (state, action) =>{
            state.isLoading = false;
            state.cartItems = action.payload.data;
        })
        .addCase(updateCartQuantity.rejected, (state) =>{
            state.isLoading = false;
        })
        .addCase(deleteCartItem.pending, (state) =>{
            state.isLoading = true;
        })
        .addCase(deleteCartItem.fulfilled, (state, action) =>{
            state.isLoading = false;
            state.cartItems = action.payload.data;
        })
        .addCase(deleteCartItem.rejected, (state) =>{
            state.isLoading = false;
        })
    }
})


export default cartSlice.reducer;