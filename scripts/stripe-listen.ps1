$ErrorActionPreference = "Stop"

Set-Location (Join-Path $PSScriptRoot "..")

$env:STRIPE_API_KEY = node --env-file=.env -p "process.env.STRIPE_SECRET_KEY"

if ($LASTEXITCODE -ne 0 -or
    $env:STRIPE_API_KEY -notmatch "^(sk|rk)_test_") {
    throw "Valid Stripe sandbox API key required."
}

Write-Host "Starting Product Stripe webhook listener..." -ForegroundColor Green

stripe listen --events "checkout.session.completed,checkout.session.expired" --forward-to http://localhost:3000/api/v1/webhooks/stripe