$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

try {
    # Generate Unique Bucket Name
    $bucketName = "taskmate-ui-shreyas-" + (Get-Random -Minimum 10000 -Maximum 99999)
    Write-Host "Creating S3 bucket: $bucketName..."
    aws s3 mb s3://$bucketName --region ap-south-1 2>&1 | Out-Null

    # Sync dist folder
    Write-Host "Uploading frontend files to S3..."
    aws s3 sync c:\aws_proj\frontend\dist s3://$bucketName 2>&1 | Out-Null

    # Create Origin Access Control (OAC)
    Write-Host "Creating CloudFront Origin Access Control (OAC)..."
    $oacConfig = @{
        OriginAccessControlConfig = @{
            Name = "TaskMateOAC-$bucketName"
            Description = "OAC for TaskMate S3 bucket"
            OriginAccessControlOriginType = "s3"
            SigningBehavior = "always"
            SigningProtocol = "sigv4"
        }
    } | ConvertTo-Json -Depth 5 -Compress
    
    $oacConfigPath = "c:\aws_proj\oac-config.json"
    $oacConfig | Out-File -FilePath $oacConfigPath -Encoding ASCII
    
    $oacResponseJson = aws cloudfront create-origin-access-control --cli-input-json file://$oacConfigPath --output json 2>&1
    $oacResponse = $oacResponseJson | ConvertFrom-Json
    $oacId = $oacResponse.OriginAccessControl.Id

    # Create CloudFront Distribution
    Write-Host "Creating CloudFront Distribution..."
    $bucketDomain = "$bucketName.s3.ap-south-1.amazonaws.com"
    $callerRef = (Get-Date).Ticks.ToString()

    $cfConfigCode = @"
{
  "CallerReference": "$callerRef",
  "Comment": "TaskMate Frontend Distribution",
  "Enabled": true,
  "DefaultRootObject": "index.html",
  "Origins": {
    "Quantity": 1,
    "Items": [
      {
        "Id": "S3-$bucketName",
        "DomainName": "$bucketDomain",
        "S3OriginConfig": {
          "OriginAccessIdentity": ""
        },
        "OriginAccessControlId": "$oacId"
      }
    ]
  },
  "DefaultCacheBehavior": {
    "TargetOriginId": "S3-$bucketName",
    "ViewerProtocolPolicy": "redirect-to-https",
    "AllowedMethods": {
      "Quantity": 2,
      "Items": ["HEAD", "GET"],
      "CachedMethods": {
        "Quantity": 2,
        "Items": ["HEAD", "GET"]
      }
    },
    "ForwardedValues": {
      "QueryString": false,
      "Cookies": { "Forward": "none" }
    },
    "MinTTL": 0,
    "DefaultTTL": 3600,
    "MaxTTL": 86400
  },
  "CustomErrorResponses": {
    "Quantity": 1,
    "Items": [
      {
        "ErrorCode": 403,
        "ResponsePagePath": "/index.html",
        "ResponseCode": "200",
        "ErrorCachingMinTTL": 10
      }
    ]
  }
}
"@
    
    $cfConfigPath = "c:\aws_proj\cf-config.json"
    $cfConfigCode | Out-File -FilePath $cfConfigPath -Encoding ASCII
    
    $cfResponseJson = aws cloudfront create-distribution --distribution-config file://$cfConfigPath --output json 2>&1
    $cfResponse = $cfResponseJson | ConvertFrom-Json
    $distributionArn = $cfResponse.Distribution.ARN
    $distributionDomain = $cfResponse.Distribution.DomainName

    # Create Bucket Policy to allow CloudFront to read
    Write-Host "Updating S3 Bucket Policy..."
    $bucketPolicyCode = @"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowCloudFrontServicePrincipal",
      "Effect": "Allow",
      "Principal": {
        "Service": "cloudfront.amazonaws.com"
      },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::$bucketName/*",
      "Condition": {
        "StringEquals": {
          "AWS:SourceArn": "$distributionArn"
        }
      }
    }
  ]
}
"@
    
    $bucketPolicyPath = "c:\aws_proj\bucket-policy.json"
    $bucketPolicyCode | Out-File -FilePath $bucketPolicyPath -Encoding ASCII
    
    aws s3api put-bucket-policy --bucket $bucketName --policy file://$bucketPolicyPath 2>&1 | Out-Null
    
    Write-Host ""
    Write-Host "========================================="
    Write-Host "Deployment Complete!"
    Write-Host "S3 Bucket: $bucketName"
    Write-Host "CloudFront URL: https://$distributionDomain"
    Write-Host "NOTE: It may take 5-10 minutes for CloudFront to fully provision."
    Write-Host "========================================="
} catch {
    Write-Host "An error occurred: $_"
}
