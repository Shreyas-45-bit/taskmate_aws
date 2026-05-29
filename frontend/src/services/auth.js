import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserAttribute,
} from 'amazon-cognito-identity-js'
import awsConfig from '../config'

let userPool = null

// Only initialize the pool if real credentials are set
function getPool() {
  if (!userPool && awsConfig.cognito.userPoolId !== 'PLACEHOLDER') {
    userPool = new CognitoUserPool({
      UserPoolId: awsConfig.cognito.userPoolId,
      ClientId: awsConfig.cognito.clientId,
    })
  }
  return userPool
}

function checkConfigured() {
  if (!getPool()) {
    throw new Error('AWS Cognito is not configured yet. Please set up Cognito first.')
  }
}

// Sign up a new user
export function signUp(username, email, password) {
  checkConfigured()
  return new Promise((resolve, reject) => {
    const attributes = [
      new CognitoUserAttribute({ Name: 'email', Value: email }),
    ]

    getPool().signUp(username, password, attributes, null, (err, result) => {
      if (err) {
        reject(err)
        return
      }
      resolve(result)
    })
  })
}

// Confirm sign up with verification code
export function confirmSignUp(username, code) {
  checkConfigured()
  const cognitoUser = new CognitoUser({
    Username: username,
    Pool: getPool(),
  })

  return new Promise((resolve, reject) => {
    cognitoUser.confirmRegistration(code, true, (err, result) => {
      if (err) {
        reject(err)
        return
      }
      resolve(result)
    })
  })
}

// Sign in
export function signIn(username, password) {
  checkConfigured()
  const cognitoUser = new CognitoUser({
    Username: username,
    Pool: getPool(),
  })

  const authDetails = new AuthenticationDetails({
    Username: username,
    Password: password,
  })

  return new Promise((resolve, reject) => {
    cognitoUser.authenticateUser(authDetails, {
      onSuccess: (session) => {
        resolve(session)
      },
      onFailure: (err) => {
        reject(err)
      },
    })
  })
}

// Sign out
export function signOut() {
  const pool = getPool()
  if (pool) {
    const currentUser = pool.getCurrentUser()
    if (currentUser) {
      currentUser.signOut()
    }
  }
}

// Get current session (JWT token)
export function getCurrentSession() {
  return new Promise((resolve, reject) => {
    const pool = getPool()
    if (!pool) {
      reject(new Error('Not configured'))
      return
    }

    const currentUser = pool.getCurrentUser()
    if (!currentUser) {
      reject(new Error('No user logged in'))
      return
    }

    currentUser.getSession((err, session) => {
      if (err) {
        reject(err)
        return
      }
      resolve(session)
    })
  })
}

// Get current user info
export function getCurrentUser() {
  const pool = getPool()
  return pool ? pool.getCurrentUser() : null
}

// Get ID token for API calls
export async function getIdToken() {
  const session = await getCurrentSession()
  return session.getIdToken().getJwtToken()
}
