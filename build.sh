#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Aegis APK Build Automation${NC}"
echo -e "${GREEN}========================================${NC}\n"

# Function to print status
print_status() {
    echo -e "${YELLOW}[*] $1${NC}"
}

print_success() {
    echo -e "${GREEN}[✓] $1${NC}"
}

print_error() {
    echo -e "${RED}[✗] $1${NC}"
}

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install Node.js and npm."
    exit 1
fi

# Check if Java is installed
if ! command -v java &> /dev/null; then
    print_error "Java is not installed. Please install Java JDK 21."
    exit 1
fi

# Step 1: Install Node dependencies
print_status "Installing Node.js dependencies..."
npm install
if [ $? -eq 0 ]; then
    print_success "Node dependencies installed"
else
    print_error "Failed to install Node dependencies"
    exit 1
fi

# Step 2: Build React app
print_status "Building React application..."
npm run build
if [ $? -eq 0 ]; then
    print_success "React application built successfully"
else
    print_error "Failed to build React application"
    exit 1
fi

# Step 3: Sync Capacitor
print_status "Syncing Capacitor..."
npx cap sync
if [ $? -eq 0 ]; then
    print_success "Capacitor synced"
else
    print_error "Failed to sync Capacitor"
    exit 1
fi

# Step 4: Build APK
cd android

print_status "Building Android APK..."
echo ""
echo -e "${YELLOW}Choose build type:${NC}"
echo "1) Debug APK (unsigned)"
echo "2) Release APK (unsigned)"
echo "3) Release APK (signed)"
read -p "Enter choice (1-3): " choice

case $choice in
    1)
        print_status "Building Debug APK..."
        ./gradlew assembleDebug
        if [ $? -eq 0 ]; then
            print_success "Debug APK built successfully!"
            echo -e "${GREEN}Location: android/app/build/outputs/apk/debug/app-debug.apk${NC}"
        else
            print_error "Failed to build Debug APK"
            exit 1
        fi
        ;;
    2)
        print_status "Building unsigned Release APK..."
        ./gradlew assembleRelease
        if [ $? -eq 0 ]; then
            print_success "Release APK built successfully!"
            echo -e "${GREEN}Location: android/app/build/outputs/apk/release/app-release-unsigned.apk${NC}"
        else
            print_error "Failed to build Release APK"
            exit 1
        fi
        ;;
    3)
        print_status "Building signed Release APK..."
        
        # Check if keystore exists
        if [ ! -f "keystore.jks" ]; then
            print_error "keystore.jks not found!"
            read -p "Do you want to create a new keystore? (y/n): " create_key
            if [ "$create_key" = "y" ]; then
                print_status "Creating new keystore..."
                keytool -genkey -v -keystore keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias aegis-key
                if [ $? -eq 0 ]; then
                    print_success "Keystore created successfully"
                else
                    print_error "Failed to create keystore"
                    exit 1
                fi
            else
                print_error "Keystore is required for signed APK"
                exit 1
            fi
        fi
        
        read -sp "Enter keystore password: " KEYSTORE_PASSWORD
        echo ""
        read -p "Enter key alias (default: aegis-key): " KEY_ALIAS
        KEY_ALIAS=${KEY_ALIAS:-aegis-key}
        read -sp "Enter key password: " KEY_PASSWORD
        echo ""
        
        # Create gradle.properties for signing config
        cat > gradle.properties << EOF
org.gradle.jvmargs=-Xmx4096m
android.useAndroidX=true
android.enableJetifier=true

# Signing config
KEYSTORE_FILE=keystore.jks
KEYSTORE_PASSWORD=$KEYSTORE_PASSWORD
KEY_ALIAS=$KEY_ALIAS
KEY_PASSWORD=$KEY_PASSWORD
EOF
        
        print_status "Building signed Release APK..."
        ./gradlew assembleRelease
        if [ $? -eq 0 ]; then
            print_success "Signed Release APK built successfully!"
            echo -e "${GREEN}Location: android/app/build/outputs/apk/release/app-release.apk${NC}"
        else
            print_error "Failed to build signed Release APK"
            exit 1
        fi
        ;;
    *)
        print_error "Invalid choice"
        exit 1
        ;;
esac

print_success "Build process completed!"
