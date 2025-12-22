#!/bin/bash

# ===========================================
# LumeNote Server Setup Script
# Run this on a fresh Ubuntu 22.04 server
# ===========================================

set -e  # Exit on error

echo "🚀 LumeNote Server Setup Script"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as root
if [ "$EUID" -eq 0 ]; then
    echo -e "${RED}Please do not run as root. Use a regular user with sudo privileges.${NC}"
    exit 1
fi

echo -e "${GREEN}Step 1: Updating system packages...${NC}"
sudo apt update && sudo apt upgrade -y

echo -e "${GREEN}Step 2: Installing required packages...${NC}"
sudo apt install -y \
    apt-transport-https \
    ca-certificates \
    curl \
    software-properties-common \
    git \
    ufw

echo -e "${GREEN}Step 3: Installing Docker...${NC}"
# Add Docker's official GPG key
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Add Docker repository
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io

echo -e "${GREEN}Step 4: Installing Docker Compose...${NC}"
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

echo -e "${GREEN}Step 5: Adding user to docker group...${NC}"
sudo usermod -aG docker $USER

echo -e "${GREEN}Step 6: Configuring firewall...${NC}"
# Allow SSH
sudo ufw allow ssh

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow backend API (optional, remove in production with reverse proxy)
sudo ufw allow 8000/tcp

# Enable firewall
sudo ufw --force enable

echo -e "${GREEN}Step 7: Opening Oracle Cloud iptables...${NC}"
# Oracle Cloud has additional iptables rules
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 8000 -j ACCEPT

# Save iptables rules
sudo apt install -y iptables-persistent
sudo netfilter-persistent save

echo -e "${GREEN}Step 8: Cloning LumeNote repository...${NC}"
cd ~
if [ -d "LumeNote" ]; then
    echo -e "${YELLOW}LumeNote directory already exists. Pulling latest changes...${NC}"
    cd LumeNote && git pull
else
    git clone https://github.com/08-Aryan/LumeNote.git
    cd LumeNote
fi

echo -e "${GREEN}Step 9: Setting up environment file...${NC}"
if [ ! -f ".env.prod" ]; then
    cp .env.prod.example .env.prod
    echo -e "${YELLOW}Created .env.prod file. Please edit it with your settings:${NC}"
    echo -e "${YELLOW}  nano .env.prod${NC}"
else
    echo -e "${YELLOW}.env.prod already exists. Skipping...${NC}"
fi

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "Next steps:"
echo "==========="
echo "1. Edit your environment file:"
echo "   nano ~/LumeNote/.env.prod"
echo ""
echo "2. Log out and log back in (for docker group to take effect):"
echo "   exit"
echo ""
echo "3. Start the application:"
echo "   cd ~/LumeNote"
echo "   docker-compose -f docker-compose.prod.yml --env-file .env.prod up -d"
echo ""
echo "4. Initialize the database:"
echo "   docker-compose -f docker-compose.prod.yml exec backend alembic upgrade head"
echo ""
echo "5. Access your app at: http://YOUR_SERVER_IP"
echo ""
