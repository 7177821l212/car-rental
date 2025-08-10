# Car Rental Admin Panel

A comprehensive car rental management system with admin panel for managing cars, bookings, and customer data.

## Features

### Admin Panel
- **Car Management**: Full CRUD operations for cars
- **User Management**: Manage customer accounts
- **Booking Management**: View and manage all bookings
- **Payment Management**: Track payments and transactions
- **Reports**: Generate detailed reports and analytics
- **Dashboard**: Real-time statistics and overview

### Security Features
- JWT-based authentication
- Role-based access control (Admin/Customer)
- Secure API endpoints with middleware protection
- Input validation and sanitization

## Setup Instructions

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd car-rental-backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the backend root:
   ```
   PORT=3000
   DB_HOST=localhost
   DB_USER=your_db_user
   DB_PASS=your_db_password
   DB_NAME=car_rental_db
   JWT_SECRET=your_jwt_secret_key
   ```

4. **Start the backend server**:
   ```bash
   npm start
   ```

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd car-rental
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

## API Endpoints

### Admin Car Management
- `GET /api/admin/cars` - Get all cars with pagination
- `GET /api/admin/cars/:id` - Get car by ID
- `POST /api/admin/cars` - Create new car
- `PUT /api/admin/cars/:id` - Update car
- `DELETE /api/admin/cars/:id` - Delete car
- `PATCH /api/admin/cars/:id/status` - Update car status
- `GET /api/admin/cars/stats` - Get car statistics

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh-token` - Refresh access token

## Database Schema

The application uses the following main tables:

### Cars Table
```sql
CREATE TABLE cars (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    car_name VARCHAR(100) NOT NULL,
    car_number VARCHAR(20) NOT NULL UNIQUE,
    car_type VARCHAR(50) NOT NULL,
    seats INT NOT NULL,
    transmission VARCHAR(20) NOT NULL,
    fuel_type VARCHAR(20) NOT NULL,
    color VARCHAR(30) NULL,
    mileage VARCHAR(20) NULL,
    year INT NULL,
    price_per_day DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(255) NULL,
    status ENUM('Available','Rented','Maintenance') NOT NULL,
    last_maintenance DATE NULL,
    insurance_expiry DATE NULL,
    total_trips INT NOT NULL DEFAULT 0
);
```

## Security Considerations

1. **Authentication**: All admin endpoints require valid JWT tokens
2. **Authorization**: Admin role verification on all admin routes
3. **Input Validation**: Server-side validation for all inputs
4. **Error Handling**: Proper error responses without exposing sensitive data
5. **CORS**: Configured for secure cross-origin requests

## Development

### Backend Development
- Built with Node.js, Express, and TypeScript
- Uses Sequelize ORM for database operations
- JWT for authentication
- Comprehensive error handling and validation

### Frontend Development
- Built with Angular 17
- Reactive forms for data input
- Responsive design with Tailwind CSS
- Real-time updates and notifications

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
