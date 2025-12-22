#!/bin/bash

# ===========================================
# LumeNote Deployment Script
# Run this to update your production server
# ===========================================

set -e

echo "🚀 Deploying LumeNote..."

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Go to project directory
cd ~/LumeNote

echo -e "${GREEN}Pulling latest changes from GitHub...${NC}"
git pull origin main

echo -e "${GREEN}Pulling latest Docker images...${NC}"
docker-compose -f docker-compose.prod.yml --env-file .env.prod pull

echo -e "${GREEN}Rebuilding and restarting containers...${NC}"
docker-compose -f docker-compose.prod.yml --env-file .env.prod up -d --build

echo -e "${GREEN}Running database migrations...${NC}"
docker-compose -f docker-compose.prod.yml exec -T backend alembic upgrade head || true

echo -e "${GREEN}Cleaning up old images...${NC}"
docker system prune -f

echo -e "${GREEN}Checking container status...${NC}"
docker-compose -f docker-compose.prod.yml ps

echo ""
echo -e "${GREEN}✅ Deployment complete!${NC}"
echo ""
echo "Check logs with: docker-compose -f docker-compose.prod.yml logs -f"
