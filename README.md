# Samadhan Setu - Backend 🌉

AI-Powered Grievance Redressal Platform for Uttarakhand

Bridging the gap between citizens and administration using DeepSeek AI.

## 📋 Project Overview

Samadhan Setu is a robust backend system designed to automate the categorization and routing of citizen complaints. By leveraging Large Language Models (LLMs), it eliminates manual triage, ensuring that a complaint about a "broken street light" is instantly routed to the Panchayati Raj or Electricity Department without user intervention.

Built with NestJS, MongoDB, and DeepSeek AI, it features a strict Role-Based Access Control (RBAC) system for Citizens, Chief Ministers, and Department Heads.

## 🏗️ High-Level System Architecture

The system follows a scalable 3-Tier Architecture enhanced with an AI Middleware layer for intelligence.

![Figure 1: Client sends request via Load Balancer to NestJS, which orchestrates data flow between MongoDB Atlas and the AI Engine.](https://github.com/buildwithadi/samadhan-setu-backend/blob/main/assets/3.png)

## ⚙️ How It Works (The AI Flow)

This sequence diagram illustrates the "Smart Routing" logic—what happens in the 2 seconds after a user clicks "Submit".

![Figure 2: The complaint lifecycle from User Input -> AI Analysis -> Database Storage -> Confirmation.](https://github.com/buildwithadi/samadhan-setu-backend/blob/main/assets/2.png)

## 🗄️ Database Schema

We use MongoDB with strict Mongoose schemas to maintain data integrity between Users and Complaints.

![Figure 3: Entity Relationship Diagram showing the link between Users and their Complaints.](https://github.com/buildwithadi/samadhan-setu-backend/blob/main/assets/1.png)

## 🔌 API Interface

All protected routes require the HTTP Header: Authorization: Bearer <your_jwt_token>

### A. Authentication Module

#### 1\. Register User

- Endpoint: POST /auth/register
- Access: Public
- Description: Creates a new user (Citizen or Official).
- Body (Citizen):  
  {  
    "name": "Aditya",  
    "email": "aditya@example.com",  
    "password": "securepassword",  
    "role": "CITIZEN",  
    "district": "Dehradun"  
  }
- Body (Official - Dept Head):  
  Note: department must match the exact string from AI categories.  
  {  
    "name": "Ramesh Gupta",  
    "email": "head.pwd@uk.gov.in",  
    "password": "secure123",  
    "role": "HEAD_DEPT",  
    "district": "Dehradun",  
    "department": "Public Works Department (PWD)"  
  }

#### 2\. Login

- Endpoint: POST /auth/login
- Access: Public
- Body:  
  { "email": "aditya@example.com", "password": "securepassword" }
- Response: Returns access_token (JWT) and user details.

#### 3\. Get User Profile

- Endpoint: GET /users/profile
- Access: Protected (Any Role)
- Description: Returns details of the currently logged-in user.

#### 4\. Get Users by Role

- Endpoint: GET /users/role/:role
- Access: Protected
- Example: GET /users/role/HEAD_DEPT
- Description: Returns a list of all users with the specified role.

### B. Complaints Module

#### 1\. Submit Grievance

- Endpoint: POST /complaints
- Access: Protected (Citizen)
- Body:  
  { "text": "Huge garbage pile near Clock Tower causing bad smell." }
- Response: Returns the created complaint with ai_classification populated.

#### 2\. Smart Dashboard (Get All)

- Endpoint: GET /complaints
- Access: Protected
- Logic (RBAC):

- Citizen: Returns only their complaints.
- CM: Returns all complaints sorted by priority (Critical first).
- Dept Head: Returns only complaints belonging to their Department (e.g., PWD).

#### 3\. Filter by Department

- Endpoint: GET /complaints/filter
- Access: Protected
- Query Parameters:

- dept (Required): Name of the department (Regex supported).
- sub (Optional): Name of the sub-department.

- Example: /complaints/filter?dept=Water&sub=Drainage

#### 4\. Resolve Complaint (Close Ticket)

- Endpoint: PATCH /complaints/:id/status
- Access: Protected (Officials)
- Body:  
  {  
    "status": "RESOLVED",  
    "remarks": "Sanitation crew cleared the area at 10 AM."  
  }

## 🚀 Getting Started

### 1\. Installation

npm install

### 2\. Environment Variables

Create a .env file in the root directory:

MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/samadhan  
JWT_SECRET=super_secret_key  
DEEPSEEK_API_KEY=your_deepseek_key  
PORT=3000

### 3\. Run the Server

\# Development  
npm run start:dev

\# Production  
npm run build  
node dist/main

### 4\. API Documentation

Visit the interactive Swagger UI:

👉 http://localhost:3000/api
