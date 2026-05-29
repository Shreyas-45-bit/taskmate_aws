# TaskMate: Project Presentation & Review Guide

Use this guide as your "cheat sheet" when presenting TaskMate in a college review or job interview. It translates your practical code into professional cloud computing terminology.

---

## 1. Project Summary (Cloud Computing Concepts)
**TaskMate** is a **Fully Serverless, Decoupled Web Application** built using cloud-native paradigms. It leverages **SaaS (Software as a Service)** for authentication, **PaaS (Platform as a Service)** for compute logic, and stateless web hosting. 

Key Cloud Concepts Demonstrated:
- **Decoupling & Microservices:** The frontend (React) and backend (Lambda/API Gateway) are completely separated. They only communicate via REST APIs, meaning you can update the UI without touching the database code.
- **Stateless Compute:** The AWS Lambda functions do not store any local memory between requests. Every API call evaluates the user's JWT token, executes the database query, and dies. 
- **High Availability & Edge Caching:** By using CloudFront (CDN), the frontend isn't hosted in just one city; it's cached on edge node servers worldwide, guaranteeing ultra-low latency globally.

---

## 2. Why We Didn't Create an EC2 Instance
Most beginner projects use a single EC2 Virtual Machine to host both the UI and a monolithic backend. We avoided EC2 for several architectural benefits:
1. **Zero Maintenance (No Ops):** With EC2, you must patch Linux, configure Nginx, open firewall ports, and maintain software. Serverless abstracts the OS away completely.
2. **Infinite Auto-Scaling:** If 100,000 users log in exactly at 10:00 AM, a single EC2 instance's CPU would max out and crash. AWS Lambda automatically provisions 100,000 concurrent execution environments instantly, processing all requests simultaneously.
3. **Pay-as-you-go Economics:** An EC2 server is billed 24/7 even if no one is using the site. TaskMate's architecture scales to zero — meaning it effectively costs **$0.00** during idle hours.

---

## 3. Why TaskMate Stands Out (Competitive Advantage)
When presenting, emphasize why your project is better than a standard "MERN Stack To-Do List":
- **Enterprise-Grade Security:** You didn't write custom (and potentially flawed) password hashing code. You delegated security to **Amazon Cognito**, which uses industry-standard JWT (JSON Web Tokens), SRP (Secure Remote Password), and handles email OTP verification natively.
- **Infrastructure as Code (Automation):** You configured API Gateway scaling, CORS headers, and IAM policies automatically via AWS CLI scripts rather than clicking randomly in the console.
- **NoSQL Data Modeling:** Instead of local storage or a basic SQL table, you used **DynamoDB**. You implemented a composite key schema (`userId` + `taskId`) ensuring absolute data isolation (User A can never query User B's tasks).

---

## 4. Expected Reviewer Questions & Answers

**Q: Explain how Authentication flows in your app.**
> **A:** When a user logs in, the React frontend authenticates directly against Amazon Cognito and receives a JWT (JSON Web Token). When the user creates a task, React attaches this JWT to the HTTP `Authorization` header. The API Gateway intercepts the request, natively verifies the JWT signature with Cognito, and if valid, passes the decoded user ID to AWS Lambda to save the task.

**Q: What is the purpose of the API Gateway? Why not call Lambda directly from React?**
> **A:** API Gateway acts as the security boundary and traffic manager. It handles CORS preflight requests, protects against DDoS attacks, and most importantly, it executes the Cognito Authorizer. This ensures unauthorized requests are blocked *before* they ever invoke (and charge me for) a Lambda function.

**Q: How do you handle CORS (Cross-Origin Resource Sharing) issues?**
> **A:** Since my CloudFront frontend domain is different from my API Gateway backend domain, browsers block requests by default. I configured API Gateway to intercept `OPTIONS` preflight requests and respond with `Access-Control-Allow-Origin: *` to explicitly allow the React app to communicate with the API.

---

## 5. The Coding Part (Where We Make Changes)

Your application is split into two distinct codebases. If a reviewer asks to see the code, here is where you point them:

### Where the UI / User Experience lives (`frontend/`)
When we added the "Eye toggle button" to the password or fixed the design of the tasks, we edited the React code:
- **`src/pages/Dashboard.jsx`**: The core logic of the screen. This is where React state (`useState`) tracks what the user types into the input field and triggers the API calls.
- **`src/services/api.js`**: The HTTP bridge. This file contains the raw `fetch()` code that talks to AWS and automatically attaches the user's security token.
- **`src/index.css`**: The design system. This file contains the modern glassmorphism UI, gradient background variables, and CSS animations.

### Where the Business Logic lives (`backend/`)
When we need to change how data is saved or what fields are required, we edit the AWS Lambda code:
- **`backend/lambda/index.js`**: This is a pure Node.js file. It has a single `exports.handler` entry point. Inside, we use a `switch` statement based on the `event.httpMethod` to route requests to standard CRUD functions (Create, Read, Update, Delete). It uses the `@aws-sdk/lib-dynamodb` package to translate JSON directly into DynamoDB NoSQL items.
