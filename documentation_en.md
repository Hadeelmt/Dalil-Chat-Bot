# Dalil Chat-Bot Documentation

## Abstract
This project presents a modern e-commerce web application that integrates a Retrieval-Augmented Generation (RAG) chatbot to enhance user experience. The system addresses the challenge of information overload in online shopping by providing an intelligent virtual assistant capable of answering product-specific queries in real-time. Built using a full-stack Node.js architecture with a SQLite database, the application features a dynamic product catalog, user authentication, shopping cart functionality, and a bilingual interface (English/Arabic). The chatbot leverages the Google Gemini API, grounded in the local product database, to provide accurate and context-aware responses. The result is a seamless, interactive shopping platform that bridges the gap between traditional e-commerce and personalized customer support.

## Introduction
The "Dalil Chat-Bot" is a modern web-based e-commerce application designed to enhance the user shopping experience through the integration of an intelligent conversational agent. In the rapidly evolving landscape of digital commerce, users often feel overwhelmed by the vast number of products available. This project aims to solve this by providing a sleek, user-friendly interface for browsing products, coupled with a Retrieval-Augmented Generation (RAG) chatbot powered by the Gemini API. This chatbot acts as a virtual shopping assistant, capable of answering natural language queries about the product catalog, thereby bridging the gap between static product listings and interactive customer service.

## 1. Theory / Existing Work / Previous Study
The integration of Artificial Intelligence (AI) in e-commerce is not new, but the advent of Large Language Models (LLMs) has revolutionized the field. Traditional chatbots relied on rigid decision trees and predefined scripts, often failing to understand complex user intent.
**Existing Work:** Major e-commerce platforms use recommendation engines and basic support bots. However, few small-to-medium scale applications leverage RAG to provide context-aware answers without expensive model fine-tuning.
**Theoretical Framework:** This project utilizes the RAG pattern. RAG combines the vast knowledge of an LLM (like Gemini) with a specific, private knowledge base (our product catalog). When a user asks a question, the system retrieves relevant product data and "augments" the prompt sent to the LLM, ensuring the answer is accurate and grounded in our specific inventory, reducing hallucinations common in pure LLM applications.

## 2. Project Methodology
To achieve the project goals, we employed a structured approach to data collection and system design.
**Data Collection:**
Since this is a prototype/graduation project, we utilized the **FakeStoreAPI** as our primary data source. This API provides a realistic set of e-commerce data including product titles, prices, descriptions, categories, and images.
- **Initial Seeding:** The application fetches data from the external API once and seeds it into our local SQLite database. This ensures we have a persistent dataset to work with and allows us to demonstrate CRUD (Create, Read, Update, Delete) capabilities without relying solely on the external service availability.
- **User Data:** User and Cart data are generated dynamically as users interact with the system and are stored locally in the database.

## 3. Software Methodology
We adopted the **Agile Methodology** for the development of this project.
- **Iterative Development:** The project was built in small, manageable increments. We started with a static HTML/CSS frontend, then integrated the API, added the Chatbot, and finally upgraded to a full-stack Node.js architecture with a database.
- **Flexibility:** Agile allowed us to adapt to changes, such as the shift from a static site to a dynamic backend-driven application to support user authentication and cart persistence.
- **Testing:** Continuous testing was performed manually after each feature implementation to ensure stability.

## 4. Analysis

### Functional Requirements
1.  **Product Browsing:** Users must be able to view a list of products with images and prices.
2.  **User Authentication:** Users must be able to register and login.
3.  **Shopping Cart:** Authenticated users must be able to add items to a cart and view the total cost.
4.  **AI Chatbot:** Users can ask questions about products and receive relevant answers based on the catalog.
5.  **Admin Management:** Admin users must be able to add, edit, and delete products.
6.  **Localization:** The system must support switching between English and Arabic (RTL).
7.  **Theming:** The system must support Light and Dark modes.

### Non-Functional Requirements
1.  **Performance:** The application should load quickly and the chatbot should respond within a reasonable time (showing a loading state).
2.  **Usability:** The interface should be intuitive, responsive (mobile-friendly), and accessible.
3.  **Reliability:** The system should handle API errors gracefully (e.g., if the LLM service is down).
4.  **Security:** User passwords must be hashed before storage. API keys should be handled securely (client-side input for demo purposes).

### UML Diagrams

#### Use Case Diagram
```mermaid
usecaseDiagram
    actor "Guest User" as Guest
    actor "Registered User" as User
    actor "Admin" as Admin

    package "Chatbot E-Commerce System" {
        usecase "View Products" as UC1
        usecase "Search Products" as UC2
        usecase "Register/Login" as UC3
        usecase "Add to Cart" as UC4
        usecase "Chat with AI" as UC5
        usecase "Manage Products (CRUD)" as UC6
    }

    Guest --> UC1
    Guest --> UC2
    Guest --> UC3
    Guest --> UC5

    User --> UC1
    User --> UC2
    User --> UC4
    User --> UC5

    Admin --> UC1
    Admin --> UC6
    Admin --> UC3
```

#### Sequence Diagram (Chat Interaction)
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant GeminiAPI

    User->>Frontend: Opens Chat & Types Question
    Frontend->>Frontend: Adds User Message to UI
    Frontend->>Backend: Request Product Context (Implicit via local state)
    Frontend->>GeminiAPI: Send Prompt + Product Context + User Query
    activate GeminiAPI
    GeminiAPI-->>Frontend: Returns AI Response
    deactivate GeminiAPI
    Frontend->>Frontend: Displays AI Response
    Frontend->>User: Shows Answer
```

#### Activity Diagram (Purchase Flow)
```mermaid
activityDiagram
    start
    :Browse Products;
    if (User finds product?) then (yes)
        :Click "Add to Cart";
        if (Is Logged In?) then (yes)
            :Item added to Database Cart;
            :Update Cart Counter;
        else (no)
            :Prompt Login;
            stop
        endif
    else (no)
        :Continue Browsing;
    endif
    :Open Cart;
    :Review Items;
    :Proceed to Checkout;
    stop
```

#### Class Diagram
```mermaid
classDiagram
    class User {
        +Integer id
        +String username
        +String password
        +String role
        +register()
        +login()
    }

    class Product {
        +Integer id
        +String title
        +Float price
        +String description
        +String category
        +String image
    }

    class Cart {
        +Integer id
        +Integer userId
        +String productsJSON
        +addItem()
        +removeItem()
        +calculateTotal()
    }

    User "1" -- "1" Cart : owns
    Cart "1" -- "*" Product : contains
```

## 5. Database Chapter

### DB Schema
We utilized **SQLite**, a lightweight relational database engine. The schema consists of three main tables:

1.  **Users Table**: Stores user credentials and roles.
    *   `id`: Integer, Primary Key, Auto-increment.
    *   `username`: Text, Unique.
    *   `password`: Text (Hashed).
    *   `role`: Text (Default 'user', can be 'admin').

2.  **Products Table**: Stores the inventory.
    *   `id`: Integer, Primary Key, Auto-increment.
    *   `title`: Text.
    *   `price`: Real.
    *   `description`: Text.
    *   `category`: Text.
    *   `image`: Text (URL).

3.  **Carts Table**: Stores user shopping sessions.
    *   `id`: Integer, Primary Key, Auto-increment.
    *   `userId`: Integer, Foreign Key referencing Users(id).
    *   `products`: Text (JSON String representing the list of product IDs and quantities).

### ER Diagram
```mermaid
erDiagram
    USERS ||--o{ CARTS : has
    USERS {
        int id PK
        string username
        string password
        string role
    }
    CARTS {
        int id PK
        int userId FK
        string products "JSON"
    }
    PRODUCTS {
        int id PK
        string title
        float price
        string description
        string category
        string image
    }
```

## 6. Implementation Chapter

### Tools Used
*   **VS Code**: Integrated Development Environment (IDE).
*   **Git**: Version Control System.
*   **NPM**: Node Package Manager for dependency management.
*   **Google Gemini**: AI Model for the chatbot.

### Tech Stack
*   **Frontend**:
    *   **HTML5**: Semantic structure.
    *   **CSS3**: Custom styling with CSS Variables for theming and Flexbox/Grid for layout. No external CSS frameworks were used to ensure a custom, lightweight design.
    *   **JavaScript (ES6+)**: Client-side logic, DOM manipulation, and API calls.
*   **Backend**:
    *   **Node.js**: Runtime environment.
    *   **Express.js**: Web framework for handling API routes.
    *   **SQLite3**: Database engine.
    *   **Bcrypt**: Library for secure password hashing.

### Screenshots
*(Note: Please insert actual screenshots from the running application here)*

1.  **Home Page (Light Mode)**: Shows the header, product grid, and chat toggle.
2.  **Home Page (Dark Mode)**: Shows the application with the dark theme applied.
3.  **Chat Widget**: Shows the open chat window with a conversation between the user and the AI.
4.  **Login Screen**: Shows the login/register form.
5.  **Admin Dashboard**: Shows the "Add Product" modal and edit/delete buttons on cards.

## 7. Results & Recommendations

### Results
The project successfully delivered a functional web application that meets all specified requirements.
*   Users can browse a dynamic list of products.
*   The RAG Chatbot accurately answers questions like "How much is the backpack?" by using the actual product data context.
*   The application supports full English/Arabic localization with correct RTL layout adjustments.
*   Data persistence is achieved via the local SQLite database.

### Recommendations
*   **Payment Integration**: Future iterations could include a real payment gateway (Stripe/PayPal).
*   **Advanced Admin Panel**: A dedicated admin page with charts and analytics would improve management capabilities.
*   **Image Upload**: Currently, images are handled via URLs. Implementing actual file uploads would be beneficial.
*   **Deployment**: Deploying the app to a cloud provider like Vercel or Heroku to make it accessible publicly.

## 8. References
1.  **FakeStoreAPI**: https://fakestoreapi.com/docs - Used for initial product data.
2.  **Google AI Studio**: https://ai.google.dev/ - Documentation for Gemini API integration.
3.  **MDN Web Docs**: https://developer.mozilla.org/ - Reference for HTML, CSS, and JavaScript best practices.
4.  **Express.js Documentation**: https://expressjs.com/ - Guide for backend routing.
