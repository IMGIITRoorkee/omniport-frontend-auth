import axios from 'axios'
import { toast } from 'react-semantic-toasts'

import { retryDelay } from 'formula_one'
import { response } from 'services/auth/src/utils'

import {
  getUserLoginUrlApi,
  getWhoAmIApi,
  getQuestionApi,
  getVerifyAnswerApi,
  changePasswordApi,
  getUserLogoutUrlApi,
  getTokenApi,
  verifyTokenApi,
  resetPasswordApi,
  registrationUrl
} from 'services/auth/src/urls'

export const userLogin = (data, callback) => {
  return async dispatch => {
    try {
      const res = await axios.post(getUserLoginUrlApi(), data)
      dispatch({ type: 'LOG_IN', payload: res.data })
      callback(res.data.status)
    } catch (err) {
      // Only a 4xx from Django carries errors.nonFieldErrors; a 500, a 429
      // from nginx or no response at all does not, and reading it crashed
      // here and left the login button loading forever
      const errors =
        err.response && err.response.data && err.response.data.errors
      const message =
        errors && errors.nonFieldErrors && errors.nonFieldErrors[0]
      callback(message || response.BUSY)
    }
  }
}

export const userLogout = (_, callback) => {
  return async dispatch => {
    try {
      const res = await axios.get(getUserLogoutUrlApi())
      dispatch({ type: 'LOG_OUT', payload: res.data })
      callback()
    } catch (err) {
      callback()
    }
  }
}

// The one pending who_am_i retry, shared by every service that asks
let whoamiRetry = null

/**
 * Find out whether the user is logged in. Only 401 and 403 mean logged out.
 * Any other failure, such as a busy server (429 or 5xx) or no response at
 * all, says nothing about the login, so the state stays 'checking', marked
 * busy, and the request is tried again after a growing, randomised delay of
 * at most 60 s.
 *
 * @param {number} attempt - How many retries came before this one
 */
export const whoami = (attempt = 0) => {
  return async dispatch => {
    clearTimeout(whoamiRetry)
    try {
      const res = await axios.get(getWhoAmIApi())

      dispatch({
        type: 'LOG_IN',
        payload: res.data
      })
    } catch (err) {
      const status = err.response && err.response.status
      if (status === 401 || status === 403) {
        dispatch({
          type: 'LOG_OUT'
        })
        return
      }
      dispatch({ type: 'SERVER_BUSY' })
      whoamiRetry = setTimeout(
        () => dispatch(whoami(attempt + 1)),
        retryDelay(attempt)
      )
    }
  }
}

export const getQuestion = (username, callback) => {
  return async () => {
    try {
      const res = await axios.get(getQuestionApi(username))

      callback(res.data.secretQuestion)
    } catch (err) {
      callback(err.response.data.errors.username[0])
    }
  }
}

export const validateAnswer = (data, callback) => {
  return async () => {
    try {
      const res = await axios.post(getVerifyAnswerApi(data.username), data)
      callback(res.data.status)
    } catch (err) {
      callback(err.response.data.errors.secretAnswer[0])
    }
  }
}

export const changePassword = (data, callback) => {
  return async () => {
    try {
      const res = await axios.post(changePasswordApi(), data)
      callback(res.data.status)
    } catch (err) {
      callback(err.response.data.errors.secretAnswer[0])
    }
  }
}

export const resetPassword = (data, callback) => {
  return async () => {
    try {
      const res = await axios.post(resetPasswordApi(), data)
      callback(res.data)
    } catch (err) {
      callback(err.response.data.errors.username[0])
    }
  }
}

export const getToken = (username, callback) => {
  return async () => {
    try {
      const res = await axios.get(getTokenApi(username))
      toast({
        type: 'success',
        title: 'Success',
        description: res.data,
        animation: 'fade up',
        icon: 'check',
        time: 4000
      })
      callback(res.data)
    } catch (err) {
      callback(err.response.data.errors.username[0])
    }
  }
}

export const verifyToken = (token, successCallback, errCallback) => {
  return async () => {
    try {
      const res = await axios.get(verifyTokenApi(token))
      successCallback(res.data)
    } catch (err) {
      errCallback(err)
    }
  }
}
