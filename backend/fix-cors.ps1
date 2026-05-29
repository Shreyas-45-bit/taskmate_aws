$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

$API_ID = "2wse5anz85"
$RESOURCE_ID = "c4n53a"

Write-Host "Step 1: Creating OPTIONS method..."
aws apigateway put-method --rest-api-id $API_ID --resource-id $RESOURCE_ID --http-method OPTIONS --authorization-type NONE --output json 2>&1 | Out-Null

Write-Host "Step 2: Creating MOCK integration..."
aws apigateway put-integration --rest-api-id $API_ID --resource-id $RESOURCE_ID --http-method OPTIONS --type MOCK --request-templates '{\"application/json\": \"{\\\"statusCode\\\": 200}\"}' --output json 2>&1 | Out-Null

Write-Host "Step 3: Creating method response with CORS headers..."
aws apigateway put-method-response --rest-api-id $API_ID --resource-id $RESOURCE_ID --http-method OPTIONS --status-code 200 --response-parameters '{\"method.response.header.Access-Control-Allow-Headers\":false,\"method.response.header.Access-Control-Allow-Methods\":false,\"method.response.header.Access-Control-Allow-Origin\":false}' --response-models '{\"application/json\":\"Empty\"}' --output json 2>&1 | Out-Null

Write-Host "Step 4: Creating integration response with CORS values..."
aws apigateway put-integration-response --rest-api-id $API_ID --resource-id $RESOURCE_ID --http-method OPTIONS --status-code 200 --response-parameters '{\"method.response.header.Access-Control-Allow-Headers\":\"''Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token''\",\"method.response.header.Access-Control-Allow-Methods\":\"''GET,POST,PUT,DELETE,OPTIONS''\",\"method.response.header.Access-Control-Allow-Origin\":\"''*''\"}' --response-templates '{\"application/json\":\"\"}' --output json 2>&1 | Out-Null

Write-Host "Step 5: Deploying API to prod..."
$deploy = aws apigateway create-deployment --rest-api-id $API_ID --stage-name prod --description "CORS fix deployment" --output json 2>&1 | Out-String
Write-Host $deploy

Write-Host ""
Write-Host "CORS fix deployed! Testing OPTIONS..."
$result = Invoke-RestMethod -Uri "https://$API_ID.execute-api.ap-south-1.amazonaws.com/prod/tasks" -Method OPTIONS -Headers @{"Origin"="https://d25nhevgl56yfh.cloudfront.net";"Access-Control-Request-Method"="POST";"Access-Control-Request-Headers"="Content-Type,Authorization"} -ErrorAction SilentlyContinue -ResponseHeadersVariable respHeaders 2>&1
Write-Host "Response headers:"
if ($respHeaders) {
    $respHeaders.GetEnumerator() | ForEach-Object { Write-Host "  $($_.Key): $($_.Value)" }
} else {
    Write-Host "  (checking with curl instead)"
    curl -s -X OPTIONS "https://$API_ID.execute-api.ap-south-1.amazonaws.com/prod/tasks" -H "Origin: https://d25nhevgl56yfh.cloudfront.net" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: Content-Type,Authorization" -D - -o nul 2>&1 | Out-String
}
