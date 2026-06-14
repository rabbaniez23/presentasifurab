#!/usr/bin/env bash

# ==============================================================================
# Furab Microservice Platform - Azure API Gateway URL Updater
# This script fetches the public FQDNs of all microservices deployed across
# the 5 Azure accounts and updates the API Gateway environment variables.
# ==============================================================================

set -euo pipefail

# --- Configuration Variables ---
SUB_AC1=${SUB_AC1:-""}
SUB_AC2=${SUB_AC2:-""}
SUB_AC3=${SUB_AC3:-""}
SUB_AC4=${SUB_AC4:-""}
SUB_AC5=${SUB_AC5:-""}

RG_PREFIX="rg-furab"
RG_AC1="${RG_PREFIX}-ac1"
RG_AC2="${RG_PREFIX}-ac2"
RG_AC3="${RG_PREFIX}-ac3"
RG_AC4="${RG_PREFIX}-ac4"
RG_AC5="${RG_PREFIX}-ac5"

# Arrays of services to process
# Format: "service-name:env-var-name"

SERVICES_AC1=(
    "auth-service:AUTH_SERVICE_URL"
    "otp-service:OTP_SERVICE_URL"
    "user-service:USER_SERVICE_URL"
)

SERVICES_AC2=(
    "driver-service:DRIVER_SERVICE_URL"
    "location-service:LOCATION_SERVICE_URL"
    "ride-order-service:RIDE_ORDER_SERVICE_URL"
    "matching-service:MATCHING_SERVICE_URL"
    "pricing-service:PRICING_SERVICE_URL"
    "emergency-service:EMERGENCY_SERVICE_URL"
)

SERVICES_AC3=(
    "merchant-service:MERCHANT_SERVICE_URL"
    "menu-service:MENU_SERVICE_URL"
    "cart-service:CART_SERVICE_URL"
    "food-order-service:FOOD_ORDER_SERVICE_URL"
    "promo-service:PROMO_SERVICE_URL"
)

SERVICES_AC4=(
    "payment-service:PAYMENT_SERVICE_URL"
    "wallet-service:WALLET_SERVICE_URL"
    "settlement-service:SETTLEMENT_SERVICE_URL"
)

SERVICES_AC5=(
    "notification-service:NOTIFICATION_SERVICE_URL"
    "email-service:EMAIL_SERVICE_URL"
    "chat-service:CHAT_SERVICE_URL"
    "rating-service:RATING_SERVICE_URL"
    "review-service:REVIEW_SERVICE_URL"
    "audit-log-service:AUDIT_LOG_SERVICE_URL"
)

# Accumulator for environment variables setting
ENV_VARS_LIST=()

# Helper to fetch FQDN from container app
fetch_fqdn() {
    local sub_id="$1"
    local rg="$2"
    local service_list=("${@:3}")

    if [ -n "$sub_id" ]; then
        echo "Switching to subscription ${sub_id}..."
        az account set --subscription "$sub_id"
    fi

    for item in "${service_list[@]}"; do
        IFS=":" read -r sname evar <<< "$item"
        echo "Retrieving FQDN for ${sname} in Resource Group ${rg}..."
        
        # Get public FQDN
        local fqdn
        fqdn=$(az containerapp show --name "$sname" --resource-group "$rg" --query "properties.configuration.ingress.fqdn" -o tsv)
        
        if [ -n "$fqdn" ]; then
            local url="https://${fqdn}"
            echo "  Resolved URL: ${url}"
            ENV_VARS_LIST+=("${evar}=${url}")
        else
            echo "  [WARNING] Could not resolve FQDN for ${sname}"
        fi
    done
}

echo ">>> Fetching URLs from Account 1..."
fetch_fqdn "$SUB_AC1" "$RG_AC1" "${SERVICES_AC1[@]}"

echo ">>> Fetching URLs from Account 2..."
fetch_fqdn "$SUB_AC2" "$RG_AC2" "${SERVICES_AC2[@]}"

echo ">>> Fetching URLs from Account 3..."
fetch_fqdn "$SUB_AC3" "$RG_AC3" "${SERVICES_AC3[@]}"

echo ">>> Fetching URLs from Account 4..."
fetch_fqdn "$SUB_AC4" "$RG_AC4" "${SERVICES_AC4[@]}"

echo ">>> Fetching URLs from Account 5..."
fetch_fqdn "$SUB_AC5" "$RG_AC5" "${SERVICES_AC5[@]}"

# Update API Gateway
if [ ${#ENV_VARS_LIST[@]} -eq 0 ]; then
    echo "No service FQDNs resolved. Aborting update."
    exit 1
fi

echo "========================================================================="
echo "Updating API Gateway Environment Variables..."
echo "========================================================================="

# Switch back to Account 1 subscription to update API Gateway
if [ -n "$SUB_AC1" ]; then
    az account set --subscription "$SUB_AC1"
fi

az containerapp update \
    --name api-gateway \
    --resource-group "$RG_AC1" \
    --set-env-vars "${ENV_VARS_LIST[@]}" \
    --output table

echo "API Gateway service URLs successfully updated!"
