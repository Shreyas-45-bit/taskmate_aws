const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand, QueryCommand, UpdateCommand, DeleteCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({ region: 'ap-south-1' });
const docClient = DynamoDBDocumentClient.from(client);
const TABLE_NAME = 'TaskMate-Tasks';

// CORS headers for API Gateway
const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
};

function response(statusCode, body) {
  return {
    statusCode,
    headers,
    body: JSON.stringify(body),
  };
}

// Extract userId from Cognito JWT claims
function getUserId(event) {
  return event.requestContext?.authorizer?.claims?.sub || 'anonymous';
}

// CREATE TASK
async function createTask(event) {
  const userId = getUserId(event);
  const body = JSON.parse(event.body || '{}');

  if (!body.description) {
    return response(400, { message: 'Description is required' });
  }

  const task = {
    userId,
    taskId: `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    description: body.description,
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  await docClient.send(new PutCommand({
    TableName: TABLE_NAME,
    Item: task,
  }));

  return response(201, { task });
}

// GET TASKS
async function getTasks(event) {
  const userId = getUserId(event);

  const result = await docClient.send(new QueryCommand({
    TableName: TABLE_NAME,
    KeyConditionExpression: 'userId = :uid',
    ExpressionAttributeValues: { ':uid': userId },
    ScanIndexForward: false,
  }));

  return response(200, { tasks: result.Items || [] });
}

// UPDATE TASK
async function updateTask(event) {
  const userId = getUserId(event);
  const body = JSON.parse(event.body || '{}');

  if (!body.taskId) {
    return response(400, { message: 'taskId is required' });
  }

  const updateExpressions = [];
  const expressionValues = {};

  if (body.description !== undefined) {
    updateExpressions.push('description = :desc');
    expressionValues[':desc'] = body.description;
  }

  if (body.status !== undefined) {
    updateExpressions.push('#status = :status');
    expressionValues[':status'] = body.status;
  }

  if (updateExpressions.length === 0) {
    return response(400, { message: 'Nothing to update' });
  }

  const params = {
    TableName: TABLE_NAME,
    Key: { userId, taskId: body.taskId },
    UpdateExpression: `SET ${updateExpressions.join(', ')}`,
    ExpressionAttributeValues: expressionValues,
    ReturnValues: 'ALL_NEW',
  };

  // 'status' is a reserved word in DynamoDB
  if (body.status !== undefined) {
    params.ExpressionAttributeNames = { '#status': 'status' };
  }

  const result = await docClient.send(new UpdateCommand(params));
  return response(200, { task: result.Attributes });
}

// DELETE TASK
async function deleteTask(event) {
  const userId = getUserId(event);
  const body = JSON.parse(event.body || '{}');

  if (!body.taskId) {
    return response(400, { message: 'taskId is required' });
  }

  await docClient.send(new DeleteCommand({
    TableName: TABLE_NAME,
    Key: { userId, taskId: body.taskId },
  }));

  return response(200, { message: 'Task deleted' });
}

// MAIN HANDLER — routes by HTTP method
exports.handler = async (event) => {
  console.log('Event:', JSON.stringify(event, null, 2));

  // Handle CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return response(200, {});
  }

  try {
    switch (event.httpMethod) {
      case 'POST':
        return await createTask(event);
      case 'GET':
        return await getTasks(event);
      case 'PUT':
        return await updateTask(event);
      case 'DELETE':
        return await deleteTask(event);
      default:
        return response(405, { message: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error:', error);
    return response(500, { message: 'Internal server error' });
  }
};
