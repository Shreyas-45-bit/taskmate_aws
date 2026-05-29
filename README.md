# ☁️ TaskMate AWS – Serverless Task Management System

A cloud-native **serverless task management application** built using **React (Frontend)** and **AWS Serverless Services**. This project focuses on implementing a scalable, secure, and cost-efficient backend architecture using AWS cloud services.

The application demonstrates how modern cloud-native systems can be designed using **AWS Lambda, API Gateway, Cognito, DynamoDB, S3, CloudFront, and CloudWatch** to create a production-style serverless workflow.

---

# 🚀 Project Overview

TaskMate AWS is a **serverless task management platform** that allows users to:

* Create tasks
* Update task details
* Delete tasks
* Manage authentication securely
* Access the application through a scalable cloud-native architecture

Instead of traditional always-running backend servers, this project uses **AWS Serverless Architecture**, making it lightweight, scalable, and cost-efficient.

---

# 🏗️ AWS Architecture

The system follows a **fully serverless architecture**:

```text
User
   ↓
CloudFront CDN
   ↓
Amazon S3 (React Frontend Hosting)
   ↓
Amazon API Gateway
   ↓
AWS Lambda Functions
   ↓
Amazon DynamoDB
```

### AWS Services Used

## 1. AWS Lambda

* Implements backend business logic
* Handles task CRUD operations
* Executes code without server management
* Event-driven compute model

### Why Used?

* No server maintenance
* Auto scaling
* Pay only for execution time

---

## 2. Amazon API Gateway

* Serves as the backend entry point
* Exposes REST APIs securely
* Routes requests to Lambda functions
* Handles API authorization

### Why Used?

* Secure API communication
* Request routing
* Scalable backend communication layer

---

## 3. Amazon Cognito

* Handles user authentication
* Secure login and signup system
* JWT-based authentication

### Features

* User registration
* Login authentication
* Access token generation
* Secure authorization flow

---

## 4. Amazon DynamoDB

* High-performance NoSQL database
* Stores task-related data
* Designed for scalability and low latency

### Data Stored

* Task ID
* Task Title
* Task Status
* User-based task management

### Why DynamoDB?

* Fast performance
* Fully managed database
* Serverless scalability

---

## 5. Amazon S3

* Hosts the React frontend
* Stores static files

### Why Used?

* Cost-effective hosting
* Reliable static website hosting
* Easy deployment

---

## 6. Amazon CloudFront

* Delivers frontend globally using CDN
* Improves loading speed and performance

### Benefits

* Faster content delivery
* Global distribution
* HTTPS support
* Caching optimization

---

## 7. Amazon CloudWatch

* Monitoring and observability service
* Tracks Lambda logs and backend execution

### Features

* Application logs
* Error tracking
* Monitoring API activity
* Backend observability

---

# ✨ Features

* ✅ User Authentication using AWS Cognito
* ✅ Create, Update, Delete Tasks (CRUD)
* ✅ Serverless Backend using AWS Lambda
* ✅ REST API communication with API Gateway
* ✅ NoSQL Database using DynamoDB
* ✅ React Frontend hosted on Amazon S3
* ✅ Global delivery using CloudFront CDN
* ✅ Monitoring using CloudWatch
* ✅ Auto-scalable architecture

---

# 🛠️ Tech Stack

## Frontend

* React.js
* JavaScript
* CSS

## Backend

* AWS Lambda (Node.js)

## AWS Services

* AWS Lambda
* Amazon API Gateway
* Amazon Cognito
* Amazon DynamoDB
* Amazon S3
* Amazon CloudFront
* Amazon CloudWatch

---

# 📂 Project Structure

```text
aws_proj/
│── backend/
│   ├── lambda/
│   │   ├── index.js
│   │   └── function.zip
│   ├── dynamodb-policy.json
│   ├── trust-policy.json
│   └── setup-api.ps1
│
│── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
│── .gitignore
```

---

# ⚙️ Installation & Setup

## Clone Repository

```bash
git clone https://github.com/your-username/taskmate_aws.git
```

## Install Frontend Dependencies

```bash
cd frontend
npm install
```

## Start Frontend

```bash
npm run dev
```

---

# 🌩️ Why Serverless?

Traditional applications require:

❌ Always-running servers
❌ High maintenance
❌ Manual scaling

TaskMate AWS solves this by using:

✅ Event-driven execution
✅ Automatic scaling
✅ Pay-as-you-use pricing
✅ Managed cloud infrastructure

---

# 📈 Scalability & Performance

This project is designed with cloud scalability in mind:

* CloudFront distributes content globally
* API Gateway handles request management
* Lambda automatically scales with traffic
* DynamoDB supports high-performance reads/writes
* CloudWatch provides monitoring and observability

---

# 🎯 Learning Outcomes

This project demonstrates practical understanding of:

* AWS Serverless Architecture
* Cloud-native application design
* REST API integration
* Authentication using Cognito
* DynamoDB NoSQL design
* CDN-based content delivery
* Monitoring and observability in AWS

---

# 👨‍💻 Author

**Shreyas Rawool**

If you found this project useful, feel free to star ⭐ the repository.
