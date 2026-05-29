// AWS Configuration — LIVE credentials from our AWS setup
const awsConfig = {
  region: 'ap-south-1',
  cognito: {
    userPoolId: 'ap-south-1_XRvYPDebE',
    clientId: '14pre8g5m4vl5lq7vnpgr9p3us',
  },
  apiGateway: {
    endpoint: 'https://2wse5anz85.execute-api.ap-south-1.amazonaws.com/prod',
  }
}

export default awsConfig
