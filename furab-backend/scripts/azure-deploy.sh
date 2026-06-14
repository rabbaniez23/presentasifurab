#!/usr/bin/env bash

# ==============================================================================
# Furab Microservice Platform - Azure Deployment Orchestrator
# This script initializes the resource groups, Azure Database for PostgreSQL,
# Redis/Kafka infrastructure, and deploys the 24 Container Apps across 5 accounts.
# ==============================================================================

set -euo pipefail

# --- Configuration Variables ---
LOCATION="southeastasia"
GH_USER=${GH_USER:-"rabbaniez23"}
GH_PAT=${GH_PAT:-""} # GitHub Personal Access Token to pull from GHCR
REPO_OWNER_LOWER=$(echo "$GH_USER" | tr '[:upper:]' '[:lower:]')
IMAGE_TAG=${IMAGE_TAG:-"latest"}
IMAGE_BASE="ghcr.io/${REPO_OWNER_LOWER}/presentasifurab"

# Subscription IDs (Provide these or let active CLI session handle it)
SUB_AC1=${SUB_AC1:-""}
SUB_AC2=${SUB_AC2:-""}
SUB_AC3=${SUB_AC3:-""}
SUB_AC4=${SUB_AC4:-""}
SUB_AC5=${SUB_AC5:-""}

# Resource Groups & Environment Names
RG_PREFIX="rg-furab"
ENV_PREFIX="env-furab"

RG_AC1="${RG_PREFIX}-ac1"
RG_AC2="${RG_PREFIX}-ac2"
RG_AC3="${RG_PREFIX}-ac3"
RG_AC4="${RG_PREFIX}-ac4"
RG_AC5="${RG_PREFIX}-ac5"

ENV_AC1="${ENV_PREFIX}-ac1"
ENV_AC2="${ENV_PREFIX}-ac2"
ENV_AC3="${ENV_PREFIX}-ac3"
ENV_AC4="${ENV_PREFIX}-ac4"
ENV_AC5="${ENV_PREFIX}-ac5"

DB_SERVER_NAME="furab-db-server"
DB_ADMIN_USER="furab"
DB_ADMIN_PASS="FurabSecurePass123!"

# --- Helper function to switch subscriptions ---
switch_sub() {
    local sub_id="$1"
    if [ -n "$sub_id" ]; then
        echo "============================================="
        echo "Switching active subscription to: ${sub_id}"
        echo "============================================="
        az account set --subscription "$sub_id"
    else
        echo "Using current active CLI subscription context..."
    fi
}

# --- Helper function to create resource group and environment ---
init_env() {
    local rg="$1"
    local env_name="$2"
    
    echo "Creating Resource Group: ${rg}..."
    az group create --name "$rg" --location "$LOCATION" --output table

    echo "Creating Container Apps Environment: ${env_name}..."
    az containerapp env create --name "$env_name" --resource-group "$rg" --location "$LOCATION" --output table
}

# ==============================================================================
# ACCOUNT 1: Infrastructure + API Gateway + Auth + User + OTP
# ==============================================================================
echo ">>> DEPLOYING ACCOUNT 1..."
switch_sub "$SUB_AC1"
init_env "$RG_AC1" "$ENV_AC1"

# 1. Deploy Azure Database for PostgreSQL (Flexible Server)
echo "Deploying PostgreSQL Flexible Server..."
az postgres flexible-server create \
    --resource-group "$RG_AC1" \
    --name "$DB_SERVER_NAME" \
    --location "$LOCATION" \
    --admin-user "$DB_ADMIN_USER" \
    --admin-password "$DB_ADMIN_PASS" \
    --sku-name Standard_B1ms \
    --tier Burstable \
    --public-access all \
    --yes \
    --output table

# Get PostgreSQL Connection Host
DB_HOST=$(az postgres flexible-server show --resource-group "$RG_AC1" --name "$DB_SERVER_NAME" --query "fullyQualifiedDomainName" -o tsv)
DB_CONN_STR="host=${DB_HOST} port=5432 user=${DB_ADMIN_USER} password=${DB_ADMIN_PASS} sslmode=require"

# 2. Deploy Redis (Container App)
echo "Deploying Redis as Container App..."
az containerapp create \
    --name redis \
    --resource-group "$RG_AC1" \
    --environment "$ENV_AC1" \
    --image redis:7-alpine \
    --cpu 0.25 --memory 0.5Gi \
    --ingress internal --target-port 6379 \
    --min-replicas 1 --max-replicas 1 \
    --output table

REDIS_HOST="redis.${ENV_AC1}.${LOCATION}.azurecontainerapps.io"
REDIS_PORT="6379"

# 3. Deploy Zookeeper & Kafka (Container Apps)
echo "Deploying Zookeeper as Container App..."
az containerapp create \
    --name zookeeper \
    --resource-group "$RG_AC1" \
    --environment "$ENV_AC1" \
    --image confluentinc/cp-zookeeper:7.5.0 \
    --cpu 0.25 --memory 0.5Gi \
    --ingress internal --target-port 2181 \
    --env-vars ZOOKEEPER_CLIENT_PORT=2181 ZOOKEEPER_TICK_TIME=2000 \
    --min-replicas 1 --max-replicas 1 \
    --output table

ZOOKEEPER_HOST="zookeeper.${ENV_AC1}.${LOCATION}.azurecontainerapps.io"

echo "Deploying Kafka as Container App..."
az containerapp create \
    --name kafka \
    --resource-group "$RG_AC1" \
    --environment "$ENV_AC1" \
    --image confluentinc/cp-kafka:7.5.0 \
    --cpu 0.5 --memory 1.0Gi \
    --ingress internal --target-port 9092 \
    --env-vars KAFKA_BROKER_ID=1 KAFKA_ZOOKEEPER_CONNECT="${ZOOKEEPER_HOST}:2181" KAFKA_ADVERTISED_LISTENERS="PLAINTEXT://kafka:9092" \
    --min-replicas 1 --max-replicas 1 \
    --output table

KAFKA_BROKERS="kafka:9092"

# Helper for containerapp registry setup
setup_registry() {
    local name="$1"
    local rg="$2"
    if [ -n "$GH_PAT" ]; then
        az containerapp registry set --name "$name" --resource-group "$rg" \
            --server ghcr.io --username "$GH_USER" --password "$GH_PAT"
    fi
}

# 4. Deploy Services (api-gateway, auth-service, user-service, otp-service)
# Initialize placeholders or pull from GHCR
echo "Deploying api-gateway..."
az containerapp create \
    --name api-gateway \
    --resource-group "$RG_AC1" \
    --environment "$ENV_AC1" \
    --image "${IMAGE_BASE}/api-gateway:${IMAGE_TAG}" \
    --cpu 0.25 --memory 0.5Gi \
    --ingress external --target-port 8080 \
    --min-replicas 1 --max-replicas 1 \
    --output table
setup_registry api-gateway "$RG_AC1"

echo "Deploying auth-service..."
az containerapp create \
    --name auth-service \
    --resource-group "$RG_AC1" \
    --environment "$ENV_AC1" \
    --image "${IMAGE_BASE}/auth-service:${IMAGE_TAG}" \
    --cpu 0.25 --memory 0.5Gi \
    --ingress external --target-port 8081 \
    --env-vars DB_HOST="$DB_HOST" DB_PORT=5432 DB_USER="$DB_ADMIN_USER" DB_PASSWORD="$DB_ADMIN_PASS" DB_NAME=auth_service DB_SSLMODE=require \
    --min-replicas 0 --max-replicas 1 \
    --output table
setup_registry auth-service "$RG_AC1"

echo "Deploying user-service..."
az containerapp create \
    --name user-service \
    --resource-group "$RG_AC1" \
    --environment "$ENV_AC1" \
    --image "${IMAGE_BASE}/user-service:${IMAGE_TAG}" \
    --cpu 0.25 --memory 0.5Gi \
    --ingress external --target-port 8082 \
    --env-vars DB_HOST="$DB_HOST" DB_PORT=5432 DB_USER="$DB_ADMIN_USER" DB_PASSWORD="$DB_ADMIN_PASS" DB_NAME=user_service DB_SSLMODE=require \
    --min-replicas 0 --max-replicas 1 \
    --output table
setup_registry user-service "$RG_AC1"

echo "Deploying otp-service..."
az containerapp create \
    --name otp-service \
    --resource-group "$RG_AC1" \
    --environment "$ENV_AC1" \
    --image "${IMAGE_BASE}/otp-service:${IMAGE_TAG}" \
    --cpu 0.25 --memory 0.5Gi \
    --ingress external --target-port 8083 \
    --env-vars DB_HOST="$DB_HOST" DB_PORT=5432 DB_USER="$DB_ADMIN_USER" DB_PASSWORD="$DB_ADMIN_PASS" DB_NAME=otp_service DB_SSLMODE=require \
    --min-replicas 0 --max-replicas 1 \
    --output table
setup_registry otp-service "$RG_AC1"


# ==============================================================================
# ACCOUNT 2: driver, location, ride-order, matching, pricing, emergency
# ==============================================================================
echo ">>> DEPLOYING ACCOUNT 2..."
switch_sub "$SUB_AC2"
init_env "$RG_AC2" "$ENV_AC2"

SERVICES_AC2=("driver-service:8084:driver_service" "location-service:8085:location_service" "ride-order-service:8086:ride_order_service" "matching-service:8087:matching_service" "pricing-service:8088:pricing_service" "emergency-service:8089:emergency_service")

for s in "${SERVICES_AC2[@]}"; do
    IFS=":" read -r sname sport sdbname <<< "$s"
    echo "Deploying ${sname} on Account 2..."
    az containerapp create \
        --name "$sname" \
        --resource-group "$RG_AC2" \
        --environment "$ENV_AC2" \
        --image "${IMAGE_BASE}/${sname}:${IMAGE_TAG}" \
        --cpu 0.25 --memory 0.5Gi \
        --ingress external --target-port "$sport" \
        --env-vars DB_HOST="$DB_HOST" DB_PORT=5432 DB_USER="$DB_ADMIN_USER" DB_PASSWORD="$DB_ADMIN_PASS" DB_NAME="$sdbname" DB_SSLMODE=require REDIS_HOST="$REDIS_HOST" REDIS_PORT="$REDIS_PORT" KAFKA_BROKERS="$KAFKA_BROKERS" \
        --min-replicas 0 --max-replicas 1 \
        --output table
    setup_registry "$sname" "$RG_AC2"
done


# ==============================================================================
# ACCOUNT 3: merchant, menu, cart, food-order, promo
# ==============================================================================
echo ">>> DEPLOYING ACCOUNT 3..."
switch_sub "$SUB_AC3"
init_env "$RG_AC3" "$ENV_AC3"

SERVICES_AC3=("merchant-service:8090:merchant_service" "menu-service:8091:menu_service" "cart-service:8092:cart_service" "food-order-service:8093:food_order_service" "promo-service:8094:promo_service")

for s in "${SERVICES_AC3[@]}"; do
    IFS=":" read -r sname sport sdbname <<< "$s"
    echo "Deploying ${sname} on Account 3..."
    az containerapp create \
        --name "$sname" \
        --resource-group "$RG_AC3" \
        --environment "$ENV_AC3" \
        --image "${IMAGE_BASE}/${sname}:${IMAGE_TAG}" \
        --cpu 0.25 --memory 0.5Gi \
        --ingress external --target-port "$sport" \
        --env-vars DB_HOST="$DB_HOST" DB_PORT=5432 DB_USER="$DB_ADMIN_USER" DB_PASSWORD="$DB_ADMIN_PASS" DB_NAME="$sdbname" DB_SSLMODE=require REDIS_HOST="$REDIS_HOST" REDIS_PORT="$REDIS_PORT" KAFKA_BROKERS="$KAFKA_BROKERS" \
        --min-replicas 0 --max-replicas 1 \
        --output table
    setup_registry "$sname" "$RG_AC3"
done


# ==============================================================================
# ACCOUNT 4: payment, wallet, settlement
# ==============================================================================
echo ">>> DEPLOYING ACCOUNT 4..."
switch_sub "$SUB_AC4"
init_env "$RG_AC4" "$ENV_AC4"

SERVICES_AC4=("payment-service:8095:payment_service" "wallet-service:8096:wallet_service" "settlement-service:8097:settlement_service")

for s in "${SERVICES_AC4[@]}"; do
    IFS=":" read -r sname sport sdbname <<< "$s"
    echo "Deploying ${sname} on Account 4..."
    az containerapp create \
        --name "$sname" \
        --resource-group "$RG_AC4" \
        --environment "$ENV_AC4" \
        --image "${IMAGE_BASE}/${sname}:${IMAGE_TAG}" \
        --cpu 0.25 --memory 0.5Gi \
        --ingress external --target-port "$sport" \
        --env-vars DB_HOST="$DB_HOST" DB_PORT=5432 DB_USER="$DB_ADMIN_USER" DB_PASSWORD="$DB_ADMIN_PASS" DB_NAME="$sdbname" DB_SSLMODE=require REDIS_HOST="$REDIS_HOST" REDIS_PORT="$REDIS_PORT" KAFKA_BROKERS="$KAFKA_BROKERS" \
        --min-replicas 0 --max-replicas 1 \
        --output table
    setup_registry "$sname" "$RG_AC4"
done


# ==============================================================================
# ACCOUNT 5: notification, email, chat, rating, review, audit-log, dashboard
# ==============================================================================
echo ">>> DEPLOYING ACCOUNT 5..."
switch_sub "$SUB_AC5"
init_env "$RG_AC5" "$ENV_AC5"

SERVICES_AC5=("notification-service:8098:notification_service" "email-service:8099:email_service" "chat-service:8100:chat_service" "rating-service:8101:rating_service" "review-service:8102:review_service" "audit-log-service:8103:audit_log_service")

for s in "${SERVICES_AC5[@]}"; do
    IFS=":" read -r sname sport sdbname <<< "$s"
    echo "Deploying ${sname} on Account 5..."
    az containerapp create \
        --name "$sname" \
        --resource-group "$RG_AC5" \
        --environment "$ENV_AC5" \
        --image "${IMAGE_BASE}/${sname}:${IMAGE_TAG}" \
        --cpu 0.25 --memory 0.5Gi \
        --ingress external --target-port "$sport" \
        --env-vars DB_HOST="$DB_HOST" DB_PORT=5432 DB_USER="$DB_ADMIN_USER" DB_PASSWORD="$DB_ADMIN_PASS" DB_NAME="$sdbname" DB_SSLMODE=require REDIS_HOST="$REDIS_HOST" REDIS_PORT="$REDIS_PORT" KAFKA_BROKERS="$KAFKA_BROKERS" \
        --min-replicas 0 --max-replicas 1 \
        --output table
    setup_registry "$sname" "$RG_AC5"
done

# Deploy Next.js Dashboard
GATEWAY_FQDN=$(az containerapp show --name api-gateway --resource-group "$RG_AC1" --query "properties.configuration.ingress.fqdn" -o tsv)
GATEWAY_URL="https://${GATEWAY_FQDN}"

echo "Deploying furab-dashboard..."
az containerapp create \
    --name furab-dashboard \
    --resource-group "$RG_AC5" \
    --environment "$ENV_AC5" \
    --image "${IMAGE_BASE}/furab-dashboard:${IMAGE_TAG}" \
    --cpu 0.25 --memory 0.5Gi \
    --ingress external --target-port 3000 \
    --env-vars GATEWAY_URL="$GATEWAY_URL" \
    --min-replicas 1 --max-replicas 1 \
    --output table
setup_registry furab-dashboard "$RG_AC5"

echo "========================================================================="
echo "Deployment Complete! Please run azure-update-urls.sh next."
echo "API Gateway FQDN: ${GATEWAY_URL}"
echo "========================================================================="
