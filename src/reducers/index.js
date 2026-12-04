const initialState = {
  next: '',
  isAuthenticated: 'checking',
  // True while who_am_i keeps failing because the server is busy
  serverBusy: false,
  details: {
    profile: {
      loggedIn: false,
      user: {}
    }
  }
}

export default (state = initialState, action) => {

  switch (action.type) {
    case 'LOG_IN': {
      return {
        ...state,
        isAuthenticated: true,
        serverBusy: false,
        details: {
          loaded: true,
          profile: action.payload
        }
      }
    }


    case 'LOG_OUT': {
      return {
        ...state,
        isAuthenticated: false,
        serverBusy: false,
        details: {
          ...state.details,
          loaded: false
        }
      }
    }

    // A busy server says nothing about whether the user is logged in, so
    // leave isAuthenticated as it is
    case 'SERVER_BUSY': {
      return {
        ...state,
        serverBusy: true
      }
    }

    case 'SUBMIT_CREDENTIALS': {
      return {
        ...state,
        details: {
          loaded: true,
          profile: action.payload
        }
      }
    }
    default: {
      return state
    }
  }
}
