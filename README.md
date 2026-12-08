
# NovaMart — AI-Powered Customer Support & Operations Assistant

A portfolio project demonstrating the integration of AI, workflow automation, database management, and web development to streamline e-commerce customer support and administrative operations.

![Project Status](https://img.shields.io/badge/Status-Functional%20Prototype-success)
![Automation](https://img.shields.io/badge/Automation-n8n-orange)
![Database](https://img.shields.io/badge/Database-PostgreSQL-blue)
![Language](https://img.shields.io/badge/JavaScript-Frontend-yellow)

## Project Overview

NovaMart is an AI-powered customer support and operations prototype designed to automate common e-commerce customer service tasks and simplify administrative operations.

The system uses n8n as its automation backend, OpenAI API for AI-powered inquiry processing, PostgreSQL for data storage, and a web-based interface for customers and administrators.

## Key Features

### AI-Powered Customer Support
- Customer inquiry processing
- AI-powered intent classification
- Product inquiry and product search
- Order information retrieval
- Refund and return request handling
- Automatic support ticket creation

### Customer Interface
- Customer inquiry submission
- Chat-style customer interaction
- Automated responses from the backend

### Administrative Dashboard
- Support ticket monitoring
- Ticket search and filtering
- Ticket status updates
- Product catalog management
- Product price and stock editing
- Add new products
- Product deactivation and reactivation
- Inventory monitoring

### Database Management
- PostgreSQL relational database
- Customer records
- Product catalog
- Order records
- Support ticket records
- SQL-based database operations

## Project Screenshots

### Admin Dashboard
![Admin Overview](screenshots/admin_overview.png)

### Support Ticket Management
![Support Tickets](screenshots/admin_supportticket.png)

### Product Inventory Management
![Product Inventory](screenshots/admin_inventory.png)

### Customer Interface
![Customer Interface](screenshots/customer_interface.png)

### Customer Support
![Customer Support](screenshots/customer_support.png)

### NovaMart Workflow
![Customer Support](screenshots/novamart_workflow.png)

## Technology Stack

| Technology | Purpose |
|---|---|
| n8n | Workflow automation and backend integration |
| OpenAI API | AI-powered inquiry processing |
| PostgreSQL | Relational database |
| JavaScript | Frontend logic and API integration |
| HTML5 | Web structure |
| CSS3 | Interface styling |
| Docker | Local application environment |
| Webhooks and REST APIs | Frontend and backend communication |

## System Architecture

```text
Customer Website
       |
       v
      n8n
       |
       +------ OpenAI API
       |
       +------ PostgreSQL
       |
       v
Admin Dashboard
       |
       v
      n8n
       |
       v
   PostgreSQL
```

The customer interface and administrative dashboard communicate with n8n through webhooks. n8n processes incoming requests, interacts with the AI service when needed, and executes database operations through PostgreSQL.

## Project Structure

```text
NovaMart/
|
├── website/
|   └── index.html
|
├── admin/
|   ├── index.html
|   ├── style.css
|   └── script.js
|
├── database/
|   └── schema.sql
|
├── screenshots/
|
├── .gitignore
└── README.md
```

## Learning Outcomes

This project demonstrates practical experience in:

- Workflow automation using n8n
- AI API integration
- REST API and webhook integration
- PostgreSQL database design and SQL queries
- JavaScript programming
- Frontend development
- Docker-based local development
- Troubleshooting and debugging integrated systems

## Project Status

NovaMart is currently a functional local prototype developed for learning and portfolio demonstration.

Some features, including production authentication, authorization, deployment, and additional operational modules, remain future improvements.

## Developer

Developed as a personal portfolio project to demonstrate practical skills in AI integration, workflow automation, database management, and web development.
