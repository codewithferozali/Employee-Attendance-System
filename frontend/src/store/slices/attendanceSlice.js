import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import attendanceService from '../../services/attendanceService'

const initialState = {
  todayStatus: null,
  myHistory: [],
  monthlySummary: null,
  allAttendance: [],
  teamSummary: null,
  isLoading: false,
  isError: false,
  message: '',
}

// Check in
export const checkIn = createAsyncThunk(
  'attendance/checkIn',
  async (_, thunkAPI) => {
    try {
      return await attendanceService.checkIn()
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Check out
export const checkOut = createAsyncThunk(
  'attendance/checkOut',
  async (_, thunkAPI) => {
    try {
      return await attendanceService.checkOut()
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get today's status
export const getTodayStatus = createAsyncThunk(
  'attendance/getTodayStatus',
  async (_, thunkAPI) => {
    try {
      return await attendanceService.getTodayStatus()
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get my history
export const getMyHistory = createAsyncThunk(
  'attendance/getMyHistory',
  async (filters, thunkAPI) => {
    try {
      return await attendanceService.getMyHistory(filters)
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get monthly summary
export const getMonthlySummary = createAsyncThunk(
  'attendance/getMonthlySummary',
  async (filters, thunkAPI) => {
    try {
      return await attendanceService.getMonthlySummary(filters)
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get all attendance (Manager)
export const getAllAttendance = createAsyncThunk(
  'attendance/getAllAttendance',
  async (filters, thunkAPI) => {
    try {
      return await attendanceService.getAllAttendance(filters)
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get team summary (Manager)
export const getTeamSummary = createAsyncThunk(
  'attendance/getTeamSummary',
  async (filters, thunkAPI) => {
    try {
      return await attendanceService.getTeamSummary(filters)
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString()
      return thunkAPI.rejectWithValue(message)
    }
  }
)

export const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false
      state.isError = false
      state.message = ''
    },
    clearAttendance: (state) => {
      state.todayStatus = null
      state.myHistory = []
      state.monthlySummary = null
      state.allAttendance = []
      state.teamSummary = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkIn.pending, (state) => {
        state.isLoading = true
      })
      .addCase(checkIn.fulfilled, (state, action) => {
        state.isLoading = false
        state.todayStatus = action.payload
      })
      .addCase(checkIn.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(checkOut.pending, (state) => {
        state.isLoading = true
      })
      .addCase(checkOut.fulfilled, (state, action) => {
        state.isLoading = false
        state.todayStatus = action.payload
      })
      .addCase(checkOut.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      .addCase(getTodayStatus.fulfilled, (state, action) => {
        state.todayStatus = action.payload
      })
      .addCase(getMyHistory.fulfilled, (state, action) => {
        state.myHistory = action.payload
      })
      .addCase(getMonthlySummary.fulfilled, (state, action) => {
        state.monthlySummary = action.payload
      })
      .addCase(getAllAttendance.fulfilled, (state, action) => {
        state.allAttendance = action.payload
      })
      .addCase(getTeamSummary.fulfilled, (state, action) => {
        state.teamSummary = action.payload
      })
  },
})

export const { reset, clearAttendance } = attendanceSlice.actions
export default attendanceSlice.reducer