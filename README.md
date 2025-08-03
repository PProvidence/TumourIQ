# TumourIQ - Brain Tumor Detection App

## Overview

TumourIQ is a brain tumor detection application that provides AI-powered analysis of medical brain scans. The application features a modern web interface for uploading MRI images, receiving mock AI diagnosis results, and managing detection history. Built as an MVP, it demonstrates a complete healthcare application workflow with user authentication, image processing, and medical data management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React 18 using TypeScript and follows a modern component-based architecture. The application uses Vite as the build tool and development server, providing fast hot-reload capabilities. The UI is constructed with shadcn/ui components built on top of Radix UI primitives and styled with Tailwind CSS using a blue/white medical theme. State management is handled through React Context for authentication and TanStack Query for server state management. The application uses Wouter for client-side routing instead of React Router DOM.

### Backend Architecture
The backend is built with Python FastAPI, providing RESTful API endpoints for authentication, image upload, and AI prediction. The FastAPI server includes CORS configuration, file uploads via python-multipart, and SQLite database integration. Authentication is implemented using bcrypt for password hashing with SQLite storage for local development.

### Database Design
The application supports both local SQLite and PostgreSQL databases through a unified schema. The database includes two main tables: users (for authentication and profile management) and detections (for storing scan results and AI predictions). Drizzle ORM is configured for PostgreSQL with migration support, while a memory-based storage implementation provides fallback for development. The schema supports user profiles with optional profile images and detailed detection records including tumor type, location, and diagnostic summaries.

### AI Model Integration
The AI detection system is implemented as a mock service that generates randomized but realistic brain tumor detection results. The mock model simulates detection of three tumor types (Glioma, Meningioma, Pituitary) across different brain regions (Frontal Lobe, Temporal Lobe, Cerebellum, Parietal Lobe, Occipital Lobe). Results include detection confidence, tumor classification, anatomical location, and detailed medical summaries. This architecture allows for easy replacement with actual AI models while maintaining the same API interface.

### File Storage System
Image uploads are handled through a local file system approach using Multer middleware. Uploaded images are stored in an "uploads" directory and served as static files through Express. The system includes file type validation (JPEG, JPG, PNG) and size limits (10MB maximum). The architecture supports future integration with cloud storage services like Supabase Storage while maintaining the same upload interface.

### Authentication & Security
User authentication is implemented with email/password credentials using bcrypt for secure password hashing. Session management is currently memory-based for development simplicity. The system includes form validation using React Hook Form with Zod schemas for type-safe data validation. CORS is configured to allow requests from the frontend development server.

## External Dependencies

### UI Components & Styling
- **Radix UI**: Provides accessible, unstyled component primitives for complex UI elements
- **shadcn/ui**: Pre-built component library with consistent design system
- **Tailwind CSS**: Utility-first CSS framework for responsive design and theming
- **Lucide React**: Icon library providing medical and general-purpose icons
- **Inter Font**: Primary typography loaded from Google Fonts

### State Management & Data Fetching
- **TanStack Query**: Server state management with caching, background updates, and optimistic updates
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema definition
- **Wouter**: Lightweight client-side routing

### Backend Services
- **Express.js**: Web application framework with middleware support
- **Multer**: File upload handling middleware
- **bcrypt**: Password hashing and security
- **CORS**: Cross-origin request handling

### Database & ORM
- **Drizzle ORM**: Type-safe SQL query builder with PostgreSQL support
- **Drizzle Kit**: Database migrations and schema management
- **@neondatabase/serverless**: PostgreSQL database connection for cloud deployment

### Development Tools
- **Vite**: Build tool and development server with hot reload
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration

### Cloud Integration Ready
- **Supabase**: Prepared for authentication, database, and file storage (configuration present but not actively used)
- **Neon Database**: Serverless PostgreSQL provider integration configured

## 🏥 Features

- **Medical-themed UI** with blue/white color scheme and Inter font
- **User Authentication** with secure registration and login
- **MRI Scan Upload** with drag & drop functionality
- **AI Tumor Detection** with realistic mock results
- **Detection History** with re-analysis capability
- **User Profile Management** with image uploads
- **Responsive Design** optimized for medical professionals

## 🚀 Quick Start

### Prerequisites

Make sure you have the following installed on your local machine:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **Python** (v3.8 or higher) - [Download here](https://python.org/)
- **Git** - [Download here](https://git-scm.com/)

### Download the Project

1. **Download as ZIP** (if you don't have git access):
   - Download this project as a ZIP file
   - Extract it to your desired folder
   - Open terminal/command prompt in the extracted folder

2. **OR Clone with Git** (if you have repository access):
   ```bash
   git clone <repository-url>
   cd TumourIQ
   ```

## 🔧 Local Setup Guide

### Step 1: Set Up the Frontend (React + Node.js)

1. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

2. **Start the frontend development server:**
   ```bash
   npm run dev
   ```
   
   The frontend will be available at: `http://localhost:5050`

### Step 2: Set Up the Backend (Python FastAPI)

1. **Create a Python virtual environment:**
   ```bash
   # On Windows
   python -m venv venv
   venv\Scripts\activate

   # On macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

2. **Install Python dependencies:**
   ```bash
   pip install fastapi==0.104.1
   pip install uvicorn[standard]==0.24.0
   pip install python-multipart==0.0.6
   pip install pillow==11.3.0
   pip install sqlalchemy==2.0.23
   pip install passlib[bcrypt]==1.7.4
   ```

3. **Start the Python backend server:**
   ```bash
   python main.py
   ```
   
   The backend API will be available at: `http://localhost:8000`

## 📁 Project Structure

```
TumourIQ/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/         # Application pages
│   │   ├── lib/           # Utilities and configurations
│   │   └── hooks/         # React hooks
│   └── index.html
├── server/                # Express.js server (alternative backend)
├── uploads/               # Uploaded images storage
├── main.py               # Python FastAPI backend
├── database.db           # SQLite database (auto-created)
├── package.json          # Node.js dependencies
└── README.md            # This file
```

## 🌐 How to Use

### 1. Register an Account
- Open `http://localhost:5050` in your browser
- Click "Register" tab
- Fill in your details (name, email, password)
- Click "Create Account"

### 2. Upload MRI Scan
- After login, you'll be on the Detection page
- Drag and drop an MRI image (JPEG, JPG, or PNG)
- Or click "Select File" to browse
- Click "Detect Tumor" to analyze

### 3. View Results
- The AI will analyze your scan (mock results)
- Results show:
  - Tumor detected: Yes/No
  - Tumor type (if detected): Glioma, Meningioma, or Pituitary
  - Location: Brain region
  - Summary: Detailed analysis

### 4. Check History
- Click "History" in navigation
- View all your previous scans
- Click "Re-detect" to re-analyze any scan

### 5. Manage Profile
- Click your profile picture → "Profile"
- Update your name, email, or profile picture
- Click "Save Changes"

## 🛠 Technical Details

### Frontend Stack
- **React 18** with TypeScript
- **Vite** for development and building
- **Tailwind CSS** for styling
- **shadcn/ui** components
- **TanStack Query** for server state
- **Wouter** for routing

### Backend Stack
- **FastAPI** (Python web framework)
- **SQLite** database
- **Pillow** for image processing
- **Uvicorn** ASGI server

### Authentication
- Session-based authentication
- bcrypt password hashing
- Local storage for frontend state

### File Storage
- Local file system storage
- Automatic file type validation
- Image optimization and processing

## 🔧 Development Commands

### Frontend Development
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run check        # Type checking
```

### Backend Development
```bash
python main.py       # Start FastAPI server
```

## 📝 Important Notes

### Mock AI Model
This application uses a **mock AI model** that generates random but realistic tumor detection results. In a production environment, you would replace this with:
- Real AI/ML models (TensorFlow, PyTorch)
- Medical imaging analysis APIs
- Integration with hospital systems

### Data Storage
- **Local Development**: Uses SQLite database (`database.db`)
- **Images**: Stored in `uploads/` folder
- **User Data**: Stored securely with hashed passwords

### Security Considerations
- Passwords are hashed using bcrypt
- File upload validation prevents malicious files
- CORS configured for local development
- Input validation on all forms

## 🎯 Customization

### Changing Colors/Theme
Edit `client/src/index.css` to modify the medical theme colors:
```css
:root {
  --primary: hsl(207, 90%, 54%);  /* Main blue color */
  --background: hsl(0, 0%, 100%); /* Background color */
  /* ... other colors */
}
```

### Adding New Features
1. **Frontend**: Add new pages in `client/src/pages/`
2. **Backend**: Add new endpoints in `main.py`
3. **Database**: Modify schema in SQLite setup

### Real AI Integration
Replace the `mock_tumor_detection()` function in `main.py` with:
- TensorFlow/PyTorch model loading
- Image preprocessing pipelines
- Real medical AI APIs

## 🐛 Troubleshooting

### Common Issues

1. **Port 5000 already in use**
   ```bash
   # Kill process on port 5000
   # Windows: netstat -ano | findstr :5000, then taskkill /PID <PID>
   # macOS/Linux: lsof -ti:5000 | xargs kill
   ```

2. **Port 8000 already in use**
   ```bash
   # Change port in main.py, line 214:
   uvicorn.run("main:app", host="0.0.0.0", port=8001)
   ```

3. **Python packages not installing**
   ```bash
   # Update pip first
   pip install --upgrade pip
   # Then install packages one by one
   ```

4. **Node.js dependencies failing**
   ```bash
   # Clear npm cache
   npm cache clean --force
   # Delete node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

### Database Issues
- Delete `database.db` file to reset all data
- The database will be automatically recreated on next startup

### File Upload Issues
- Ensure `uploads/` folder exists and is writable
- Check file size limits (10MB for scans, 5MB for profiles)
- Verify image format (JPEG, JPG, PNG only)

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Ensure all prerequisites are installed correctly
3. Verify both frontend and backend servers are running
4. Check browser console for any error messages

## 🔒 Production Deployment

For production deployment, consider:
- Using PostgreSQL instead of SQLite
- Setting up proper authentication (JWT tokens)
- Implementing real AI models
- Adding SSL/HTTPS
- Using cloud storage for images
- Adding proper logging and monitoring

---

**Built with ❤️ for medical professionals**