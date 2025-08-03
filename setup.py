#!/usr/bin/env python3
"""
TumourIQ - Setup Script
Automated setup for local development environment
"""

import os
import subprocess
import sys
import platform
from pathlib import Path

def run_command(command, cwd=None):
    """Run a command and return the result"""
    try:
        result = subprocess.run(
            command, 
            shell=True, 
            check=True, 
            capture_output=True, 
            text=True,
            cwd=cwd
        )
        return True, result.stdout
    except subprocess.CalledProcessError as e:
        return False, e.stderr

def check_prerequisites():
    """Check if required software is installed"""
    print("🔍 Checking prerequisites...")
    
    # Check Python
    try:
        python_version = sys.version_info
        if python_version.major >= 3 and python_version.minor >= 8:
            print(f"✅ Python {python_version.major}.{python_version.minor} found")
        else:
            print(f"❌ Python 3.8+ required, found {python_version.major}.{python_version.minor}")
            return False
    except:
        print("❌ Python not found")
        return False
    
    # Check Node.js
    success, output = run_command("node --version")
    if success:
        version = output.strip()
        print(f"✅ Node.js {version} found")
    else:
        print("❌ Node.js not found - please install from https://nodejs.org/")
        return False
    
    # Check npm
    success, output = run_command("npm --version")
    if success:
        version = output.strip()
        print(f"✅ npm {version} found")
    else:
        print("❌ npm not found")
        return False
    
    return True

def setup_frontend():
    """Set up the frontend dependencies"""
    print("\n📦 Setting up frontend dependencies...")
    
    # Install npm packages
    print("Installing Node.js packages...")
    success, output = run_command("npm install")
    
    if success:
        print("✅ Frontend dependencies installed successfully")
        return True
    else:
        print(f"❌ Failed to install frontend dependencies: {output}")
        return False

def setup_backend():
    """Set up the Python backend"""
    print("\n🐍 Setting up Python backend...")
    
    # Create virtual environment
    venv_path = Path("venv")
    if not venv_path.exists():
        print("Creating Python virtual environment...")
        success, output = run_command(f"{sys.executable} -m venv venv")
        if not success:
            print(f"❌ Failed to create virtual environment: {output}")
            return False
    
    # Determine activation script based on OS
    if platform.system() == "Windows":
        activate_script = "venv\\Scripts\\activate"
        pip_command = "venv\\Scripts\\pip"
    else:
        activate_script = "source venv/bin/activate"
        pip_command = "venv/bin/pip"
    
    # Install Python packages
    packages = [
        "fastapi==0.104.1",
        "uvicorn[standard]==0.24.0",
        "python-multipart==0.0.6",
        "pillow==11.3.0",
        "sqlalchemy==2.0.23",
        "passlib[bcrypt]==1.7.4"
    ]
    
    print("Installing Python packages...")
    for package in packages:
        print(f"Installing {package}...")
        success, output = run_command(f"{pip_command} install {package}")
        if not success:
            print(f"❌ Failed to install {package}: {output}")
            return False
    
    print("✅ Python backend dependencies installed successfully")
    return True

def create_directories():
    """Create necessary directories"""
    print("\n📁 Creating directories...")
    
    directories = ["uploads"]
    for directory in directories:
        Path(directory).mkdir(exist_ok=True)
        print(f"✅ Created {directory}/ directory")

def create_startup_scripts():
    """Create startup scripts for easy launching"""
    print("\n📝 Creating startup scripts...")
    
    # Windows batch file
    windows_script = """@echo off
echo Starting TumourIQ...
echo.

echo Starting Python backend...
start "Backend" cmd /k "cd /d %~dp0 && venv\\Scripts\\activate && python main.py"

echo Waiting for backend to start...
timeout /t 3 /nobreak >nul

echo Starting frontend...
start "Frontend" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo TumourIQ is starting up!
echo Frontend: http://localhost:5050
echo Backend: http://localhost:8000
echo.
pause
"""
    
    with open("start_windows.bat", "w") as f:
        f.write(windows_script)
    
    # Unix shell script
    unix_script = """#!/bin/bash
echo "Starting tumourIQ AI..."
echo ""

echo "Starting Python backend..."
source venv/bin/activate
python main.py &
BACKEND_PID=$!

echo "Waiting for backend to start..."
sleep 3

echo "Starting frontend..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "TumourIQ is running!"
echo "Frontend: http://localhost:5050"
echo "Backend: http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for user interrupt
trap 'kill $BACKEND_PID $FRONTEND_PID; exit' INT
wait
"""
    
    with open("start_unix.sh", "w") as f:
        f.write(unix_script)
    
    # Make Unix script executable
    if platform.system() != "Windows":
        os.chmod("start_unix.sh", 0o755)
    
    print("✅ Startup scripts created")
    print("   Windows: start_windows.bat")
    print("   Unix/Mac: start_unix.sh")

def main():
    """Main setup function"""
    print("🏥 TumourIQ - Local Setup")
    print("=" * 40)
    
    # Check prerequisites
    if not check_prerequisites():
        print("\n❌ Prerequisites check failed. Please install required software.")
        return
    
    # Setup frontend
    if not setup_frontend():
        print("\n❌ Frontend setup failed.")
        return
    
    # Setup backend
    if not setup_backend():
        print("\n❌ Backend setup failed.")
        return
    
    # Create directories
    create_directories()
    
    # Create startup scripts
    create_startup_scripts()
    
    print("\n" + "=" * 40)
    print("🎉 Setup completed successfully!")
    print("\nTo start the application:")
    
    if platform.system() == "Windows":
        print("   Double-click: start_windows.bat")
        print("   Or run: start_windows.bat")
    else:
        print("   Run: ./start_unix.sh")
    
    print("\nManual startup:")
    print("   1. Backend: python main.py")
    print("   2. Frontend: npm run dev")
    print("\nAccess the app at: http://localhost:5050")

if __name__ == "__main__":
    main()