// src/redux/authSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isAuthenticated: false,
  user: null, // We can store the logged-in user's details here
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.isAuthenticated = true;
      state.user = action.payload; // Saves the username/phone from SQLite
    },
    logout: state => {
      state.isAuthenticated = false;
      state.user = null;
    },
  },
});

// Export the actions to use in our screens
export const { loginSuccess, logout } = authSlice.actions;

// Export the reducer to use in our store
export default authSlice.reducer;
