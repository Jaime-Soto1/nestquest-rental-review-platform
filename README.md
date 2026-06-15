# NestQuest Rental Review Platform

NestQuest is a full-stack rental review web application built with Node.js, Express, MySQL, HTML, CSS, and JavaScript. The application allows users to create accounts, log in securely, post rental listings, submit reviews, search rental features, and run database-backed queries for rental activity and review insights.

This project was created for COMP 440 as a database-focused web application. My work focused on building the application logic, connecting the frontend to the backend, designing and testing SQL queries, implementing authentication, and supporting the final project demo.

## Project Purpose

The goal of NestQuest is to provide a simple rental platform where users can:

- Create an account and log in
- Post rental listings with address, description, features, and price
- Review rental listings
- Search rentals by features
- View rentals posted by a specific user
- Identify users with high rental posting activity
- Find users who gave poor reviews
- Query the most expensive rentals
- Use SQL-backed features to analyze rental and review data

## My Role

I led the implementation and cleanup of the project, with a focus on the backend, database integration, SQL logic, and final demo preparation.

My contributions included:

- Building and troubleshooting the Node.js and Express backend
- Connecting the application to a MySQL database
- Implementing user signup and login workflows
- Adding password hashing with bcrypt
- Managing user sessions with express-session
- Creating rental posting functionality
- Creating review submission functionality
- Writing SQL queries for rental searches, review lookups, and reporting features
- Testing database behavior and application routes
- Preparing the final video demo and project submission materials

## Features

- User registration
- User login and session handling
- Password hashing with bcrypt
- Rental listing creation
- Review submission for rental listings
- Search rentals by feature keyword
- View listings posted by a specific user
- Find users with the most listings on a selected date
- Identify users who submitted poor reviews
- Query the most expensive rental listings
- SQL-backed reporting routes
- MySQL database integration

## Tech Stack

### Backend

- Node.js
- Express.js
- MySQL
- mysql2
- express-session
- bcrypt
- dotenv

### Frontend

- HTML
- CSS
- JavaScript

### Database

- MySQL
- SQL table creation
- SQL insert/select queries
- Query-based reporting features
- Database constraints and business rules

## Project Structure

~~~text
server.js
index.html
public/
Database commands.txt
package.json
package-lock.json
README.md
~~~

## Environment Variables

The application uses environment variables for the database connection.

Create a `.env` file in the project root:

~~~env
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=comp-440_project
~~~

Do not commit `.env` to GitHub.

## Running Locally

Install dependencies:

~~~bash
npm install
~~~

Create the MySQL database and tables using the SQL commands from:

~~~text
Database commands.txt
~~~

Start the server:

~~~bash
node server.js
~~~

Then open the application in your browser at the local server address shown in the terminal.

## Notes

This project was built as a database-focused full-stack web application. The main focus was practicing MySQL database design, SQL queries, backend route handling, user authentication, rental posting, review submission, and query-based reporting features.
