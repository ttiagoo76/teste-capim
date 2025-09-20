#!/usr/bin/env python3
"""
Startup script for the Capim Dashboard
This script will start the API and optionally serve the dashboard
"""

import subprocess
import sys
import webbrowser
import time
import os
from pathlib import Path

def start_api():
    """Start the FastAPI server"""
    print("🚀 Starting FastAPI server...")
    try:
        # Start API in background
        api_process = subprocess.Popen([
            sys.executable, "api/main.py"
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        # Wait a moment for API to start
        time.sleep(3)
        
        # Check if API is running
        try:
            import requests
            response = requests.get("http://localhost:8000/health", timeout=5)
            if response.status_code == 200:
                print("✅ API started successfully on http://localhost:8000")
                return api_process
            else:
                print("❌ API failed to start properly")
                return None
        except ImportError:
            print("⚠️  requests library not available, assuming API started")
            return api_process
        except Exception as e:
            print(f"⚠️  Could not verify API status: {e}")
            return api_process
            
    except Exception as e:
        print(f"❌ Failed to start API: {e}")
        return None

def start_dashboard_server():
    """Start a simple HTTP server for the dashboard"""
    print("🌐 Starting dashboard server...")
    try:
        dashboard_dir = Path("dashboard")
        if not dashboard_dir.exists():
            print("❌ Dashboard directory not found")
            return None
            
        # Start HTTP server in background
        server_process = subprocess.Popen([
            sys.executable, "-m", "http.server", "3000"
        ], cwd=dashboard_dir, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        time.sleep(2)
        print("✅ Dashboard server started on http://localhost:3000")
        return server_process
        
    except Exception as e:
        print(f"❌ Failed to start dashboard server: {e}")
        return None

def open_dashboard():
    """Open dashboard in browser"""
    print("🌐 Opening dashboard in browser...")
    try:
        # Try to open the dashboard
        dashboard_path = Path("dashboard/index.html").absolute()
        webbrowser.open(f"file://{dashboard_path}")
        print("✅ Dashboard opened in browser")
    except Exception as e:
        print(f"❌ Failed to open dashboard: {e}")
        print("Please manually open dashboard/index.html in your browser")

def main():
    """Main startup function"""
    print("=" * 60)
    print("CAPIM DASHBOARD STARTUP")
    print("=" * 60)
    
    # Check if we're in the right directory
    if not Path("api/main.py").exists():
        print("❌ Please run this script from the project root directory")
        sys.exit(1)
    
    # Start API
    api_process = start_api()
    if not api_process:
        print("❌ Cannot start without API. Please start API manually:")
        print("   python api/main.py")
        sys.exit(1)
    
    try:
        open_dashboard()
    except KeyboardInterrupt:
        print("\nErro ao abrir dashboard")
        if api_process:
            api_process.terminate()
        sys.exit(0)
        
    print("\n" + "=" * 60)
    print("SETUP COMPLETE!")
    print("=" * 60)
    print("API: http://localhost:8000")
    print("API Docs: http://localhost:8000/docs")
    print("Dashboard: dashboard/index.html")

    
    print("\nPress Ctrl+C to stop all services")
    
    try:
        # Keep running until user stops
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n\n🛑 Stopping services...")
        if api_process:
            api_process.terminate()
        print("👋 Goodbye!")

if __name__ == "__main__":
    main()
