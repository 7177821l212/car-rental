# Car Rental Management System

A modern, full-stack car rental management application built with Angular, Node.js, and MySQL. This system provides comprehensive car rental services with user authentication, admin panel, booking management, and payment processing.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Installation](#installation)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [Deployment](#deployment)
- [Security](#security)
- [Contributors](#contributors)
- [License](#license)

---

## Overview

This project is a comprehensive car rental management system that allows users to browse available cars, make bookings, and manage their rental experience. The system includes an admin panel for managing cars, users, bookings, and payments.

Key features include:
- User registration and authentication
- Car browsing and booking
- Admin panel for fleet management
- Payment processing
- Booking management
- Real-time statistics and reporting

---

## Features

### Customer Features
- **User Registration & Authentication**: Secure JWT-based authentication
- **Car Browsing**: Browse available cars with filters and search
- **Booking Management**: Make and manage car bookings
- **Payment Processing**: Multiple payment methods support
- **Profile Management**: Update personal information and preferences
- **Booking History**: View past and current bookings

### Admin Features
- **Car Management**: Full CRUD operations for fleet management
- **User Management**: Manage customer accounts and permissions
- **Booking Management**: View and manage all bookings
- **Payment Tracking**: Monitor payments and transactions
- **Reports & Analytics**: Generate detailed reports and statistics
- **Dashboard**: Real-time overview of system metrics

### Security Features
- JWT-based authentication with refresh tokens
- Role-based access control (Admin/Customer)
- Secure API endpoints with middleware protection
- Input validation and sanitization
- CORS configuration for secure cross-origin requests

---

## Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| **Frontend** | Angular | 19.2.0 |
| **Frontend UI** | Tailwind CSS | 4.1.5 |
| **Frontend Components** | Angular Material | 19.2.19 |
| **Backend** | Node.js | 18+ |
| **Backend Framework** | Express.js | 4.21.2 |
| **Backend Language** | TypeScript | 5.8.3 |
| **Database** | MySQL | 8.0+ |
| **ORM** | Sequelize | 6.37.7 |
| **Authentication** | JWT | 9.0.2 |
| **File Upload** | Multer | 2.0.2 |
| **Email Service** | Nodemailer | 7.0.5 |

---

## Architecture

```
┌─────────────────┐    HTTP/HTTPS    ┌─────────────────┐
│   Angular App   │◄────────────────►│  Express API    │
│   (Frontend)    │                  │   (Backend)     │
└─────────────────┘                  └─────────────────┘
                                              │
                                              │
                                    ┌─────────────────┐
                                    │   Auth Service  │
                                    │  (Microservice) │
                                    └─────────────────┘
                                              │
                                              │
                                    ┌─────────────────┐
                                    │     MySQL       │
                                    │   Database      │
                                    └─────────────────┘
```

### Project Structure
```
├── Angular-Final/
│   ├── car-rental/                 # Angular Frontend
│   │   ├── src/
│   │   ├── package.json
│   │   └── angular.json
│   └── car-rental-backend/         # Express Backend
│       ├── src/
│       ├── dist/
│       └── package.json
├── auth-service/                   # Authentication Microservice
│   ├── src/
│   └── package.json
└── docs/                          # Documentation
```

---

## Installation

### Prerequisites

- Node.js (v18 or higher)
- Angular CLI (v19)
- MySQL (v8.0 or higher)
- Git

### Clone the Repository

```bash
git clone https://github.com/yourusername/car-rental-system.git
cd car-rental-system
```

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd Angular-Final/car-rental-backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the backend root:
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=your_db_user
   DB_PASS=your_db_password
   DB_NAME=car_rental_db
   JWT_SECRET=your_jwt_secret_key
   JWT_REFRESH_SECRET=your_refresh_secret_key
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_password
   ```

4. **Set up the database**:
   ```sql
   CREATE DATABASE car_rental_db;
   ```

5. **Run database migrations**:
   ```bash
   npm run seed
   ```

6. **Start the backend server**:
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

### Auth Service Setup

1. **Navigate to auth service directory**:
   ```bash
   cd auth-service
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file:
   ```env
   PORT=3001
   DB_HOST=localhost
   DB_USER=your_db_user
   DB_PASS=your_db_password
   DB_NAME=car_rental_db
   JWT_SECRET=your_jwt_secret_key
   JWT_REFRESH_SECRET=your_refresh_secret_key
   ```

4. **Start the auth service**:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd Angular-Final/car-rental
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   ng serve
   ```

4. **Access the application**:
   - Frontend: http://localhost:4200
   - Backend API: http://localhost:3000
   - Auth Service: http://localhost:3001

---

## Usage

### For Customers

1. **Register/Login**: Create an account or log in with existing credentials
2. **Browse Cars**: View available cars with filters and search options
3. **Make Booking**: Select a car and book for desired dates
4. **Payment**: Complete payment through preferred method
5. **Manage Bookings**: View and manage your bookings

### For Admins

1. **Login**: Access admin panel with admin credentials
2. **Manage Cars**: Add, edit, or remove cars from the fleet
3. **User Management**: Monitor and manage customer accounts
4. **Booking Management**: Oversee all bookings and payments
5. **Reports**: Generate analytics and reports

---

## API Documentation

### Swagger Documentation
The complete API documentation is available in OpenAPI/Swagger format:
- **Path**: `/dist/OpenAPI.yaml`
- **Access**: Available in the backend build directory

### Key API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/logout` - User logout

#### Car Management
- `GET /api/cars` - Get all cars
- `GET /api/cars/:id` - Get car by ID
- `POST /api/admin/cars` - Create new car (Admin only)
- `PUT /api/admin/cars/:id` - Update car (Admin only)
- `DELETE /api/admin/cars/:id` - Delete car (Admin only)

#### Booking Management
- `GET /api/bookings` - Get user bookings
- `POST /api/bookings` - Create new booking
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Cancel booking

#### Admin Operations
- `GET /api/admin/users` - Get all users (Admin only)
- `GET /api/admin/bookings` - Get all bookings (Admin only)
- `GET /api/admin/dashboard` - Get dashboard stats (Admin only)

### Example API Calls

#### User Registration
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "secure_password",
    "full_name": "John Doe",
    "mobile": "+1234567890"
  }'
```

#### Car Booking
```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "car_id": 1,
    "start_date": "2024-01-15",
    "end_date": "2024-01-20",
    "pickup_location": "Airport Terminal 1"
  }'
```

---

## Database Schema

### Main Tables

#### Users Table
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    mobile VARCHAR(20),
    role ENUM('customer', 'admin') DEFAULT 'customer',
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Cars Table
```sql
CREATE TABLE cars (
    id INT PRIMARY KEY AUTO_INCREMENT,
    car_name VARCHAR(100) NOT NULL,
    car_number VARCHAR(20) UNIQUE NOT NULL,
    car_type VARCHAR(50) NOT NULL,
    seats INT NOT NULL,
    transmission VARCHAR(20) NOT NULL,
    fuel_type VARCHAR(20) NOT NULL,
    price_per_day DECIMAL(10,2) NOT NULL,
    status ENUM('Available', 'Rented', 'Maintenance') DEFAULT 'Available',
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Bookings Table
```sql
CREATE TABLE bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    car_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('Pending', 'Confirmed', 'Completed', 'Cancelled') DEFAULT 'Pending',
    pickup_location VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (car_id) REFERENCES cars(id)
);
```

### Relationships
- **Users** ↔ **Bookings**: One-to-Many
- **Cars** ↔ **Bookings**: One-to-Many
- **Users** ↔ **Payments**: One-to-Many

---

## Testing

### Backend Testing
```bash
cd Angular-Final/car-rental-backend
npm test
```

### Frontend Testing
```bash
cd Angular-Final/car-rental
ng test
```

### Test Coverage
- Unit tests for controllers and services
- Integration tests for API endpoints
- E2E tests for critical user flows

---

## Deployment

### Frontend Deployment
- **Platform**: Vercel, Netlify, or AWS S3
- **Build Command**: `ng build --prod`
- **Output Directory**: `dist/car-rental`

### Backend Deployment
- **Platform**: Render, Railway, or AWS EC2
- **Build Command**: `npm run build`
- **Start Command**: `npm start`

### Database Deployment
- **Platform**: AWS RDS, Google Cloud SQL, or PlanetScale
- **Migration**: Run database migrations on deployment

### Environment Variables
Ensure all environment variables are configured in your deployment platform:
- Database connection strings
- JWT secrets
- Email service credentials
- CORS origins

---

## Security

### Authentication & Authorization
- JWT tokens with refresh mechanism
- Role-based access control
- Secure password hashing with bcrypt
- Token expiration and rotation

### API Security
- Input validation and sanitization
- SQL injection prevention with Sequelize
- CORS configuration
- Rate limiting
- Helmet.js for security headers

### Data Protection
- Encrypted sensitive data
- Secure file uploads
- HTTPS enforcement
- Regular security audits

---

## Contributors

- **[Your Name]** - Full Stack Developer
- **[Team Members]** - Additional contributors

### Development Guidelines
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Support

For support and questions:
- Create an issue in the repository
- Contact: [your-email@example.com]
- Documentation: [link-to-docs]

---

**Note**: This is a production-ready car rental management system with comprehensive features for both customers and administrators. The system is designed to be scalable, secure, and user-friendly. 