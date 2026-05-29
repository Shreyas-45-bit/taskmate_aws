$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

$API_ID = "2wse5anz85"
$RESOURCE_ID = "c4n53a"
$AUTHORIZER_ID = "3gcd7m"
$LAMBDA_ARN = "arn:aws:lambda:ap-south-1:209468748924:function:taskmate-api"
$REGION = "ap-south-1"
$ACCOUNT_ID = "209468748924"

# Add methods with Cognito authorizer
$methods = @("GET", "POST", "PUT", "DELETE")

foreach ($method in $methods) {
    Write-Host "Creating $method method..."
    
    # Create method with Cognito authorizer
    aws apigateway put-method `
        --rest-api-id $API_ID `
        --resource-id $RESOURCE_ID `
        --http-method $method `
        --authorization-type COGNITO_USER_POOLS `
        --authorizer-id $AUTHORIZER_ID `
        --output json 2>&1 | Out-Null

    # Create Lambda integration
    aws apigateway put-integration `
        --rest-api-id $API_ID `
        --resource-id $RESOURCE_ID `
        --http-method $method `
        --type AWS_PROXY `
        --integration-http-method POST `
        --uri "arn:aws:apigateway:${REGION}:lambda:path/2015-03-31/functions/${LAMBDA_ARN}/invocations" `
        --output json 2>&1 | Out-Null

    Write-Host "$method method created!"
}

# Add OPTIONS method for CORS (no auth)
Write-Host "Creating OPTIONS method for CORS..."
aws apigateway put-method `
    --rest-api-id $API_ID `
    --resource-id $RESOURCE_ID `
    --http-method OPTIONS `
    --authorization-type NONE `
    --output json 2>&1 | Out-Null

aws apigateway put-integration `
    --rest-api-id $API_ID `
    --resource-id $RESOURCE_ID `
    --http-method OPTIONS `
    --type MOCK `
    --request-templates '{"application/json": "{\"statusCode\": 200}"}' `
    --output json 2>&1 | Out-Null

aws apigateway put-method-response `
    --rest-api-id $API_ID `
    --resource-id $RESOURCE_ID `
    --http-method OPTIONS `
    --status-code 200 `
    --response-parameters '{"method.response.header.Access-Control-Allow-Headers": false, "method.response.header.Access-Control-Allow-Methods": false, "method.response.header.Access-Control-Allow-Origin": false}' `
    --output json 2>&1 | Out-Null

aws apigateway put-integration-response `
    --rest-api-id $API_ID `
    --resource-id $RESOURCE_ID `
    --http-method OPTIONS `
    --status-code 200 `
    --response-parameters '{"method.response.header.Access-Control-Allow-Headers": "''Content-Type,Authorization''", "method.response.header.Access-Control-Allow-Methods": "''GET,POST,PUT,DELETE,OPTIONS''", "method.response.header.Access-Control-Allow-Origin": "''*''"}' `
    --output json 2>&1 | Out-Null

Write-Host "OPTIONS method created!"

# Grant API Gateway permission to invoke Lambda
Write-Host "Granting API Gateway -> Lambda permission..."
aws lambda add-permission `
    --function-name taskmate-api `
    --statement-id apigateway-invoke `
    --action lambda:InvokeFunction `
    --principal apigateway.amazonaws.com `
    --source-arn "arn:aws:execute-api:${REGION}:${ACCOUNT_ID}:${API_ID}/*" `
    --output json 2>&1 | Out-Null

# Deploy API to 'prod' stage
Write-Host "Deploying API to prod stage..."
aws apigateway create-deployment `
    --rest-api-id $API_ID `
    --stage-name prod `
    --description "Initial deployment" `
    --output json 2>&1 | Out-String

Write-Host ""
Write-Host "========================================="
Write-Host "API Gateway deployed!"
Write-Host "Endpoint: https://${API_ID}.execute-api.${REGION}.amazonaws.com/prod/tasks"
Write-Host "========================================="
