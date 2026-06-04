# MySQL Setup Guide

## Step 1: Check if MySQL is installed

Open PowerShell or Command Prompt and run:
```bash
mysql --version
```

If not installed, download and install MySQL from:
https://dev.mysql.com/downloads/mysql/

## Step 2: Start MySQL Server

Make sure MySQL server is running:
- On Windows: Check Services for "MySQL"
- Or use: `net start MySQL80` (or your MySQL service name)

## Step 3: Configure your .env file

Open `backend/.env` and update these values:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_actual_mysql_password  # Change this!
DB_NAME=educheck
DB_PORT=3306
```

## Step 4: Create the database

### Option 1: Using MySQL Command Line
```bash
# Login to MySQL (enter your password when prompted)
mysql -u root -p

# Once logged in, run:
CREATE DATABASE educheck CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### Option 2: Using MySQL Workbench
1. Open MySQL Workbench
2. Connect to your local MySQL server
3. Click "Create a new schema"
4. Name it `educheck`
5. Click Apply

## Step 5: Initialize the database

Once the database is created and .env is updated, run:

```bash
cd backend
node -e "require('./config/initDatabase').initDatabase()"
```

This will create all the tables and add the default admin user.

## Step 6: Test the backend

```bash
npm run dev
```

You should see:
```
✅ MySQL Database connected successfully!
EduCheck API Server running on port 5000
```

## Common Issues

### Error: Access denied for user 'root'@'localhost'
- Double-check your password in .env
- Make sure you're using the correct MySQL username

### Error: Unknown database 'educheck'
- You forgot to create the database first! Follow Step 4.

### Error: Can't connect to MySQL server
- Make sure MySQL server is running
- Check if port 3306 is correct
