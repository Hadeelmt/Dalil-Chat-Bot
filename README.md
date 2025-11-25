# Dalil Chat-Bot

A modern e-commerce web application featuring a product showcase and a Retrieval-Augmented Generation (RAG) powered AI chatbot. This project integrates a seamless shopping experience with an intelligent virtual assistant capable of answering product-specific queries in real-time.

## 🚀 Features

- **Product Browsing:** Dynamic product catalog with images, prices, and descriptions.
- **AI Chatbot:** RAG-powered chatbot using Google Gemini API to answer questions based on the local product inventory.
- **User Authentication:** Secure registration and login system with password hashing.
- **Shopping Cart:** Persistent shopping cart functionality for authenticated users.
- **Admin Management:** Admin capabilities to add, edit, and delete products.
- **Localization:** Full support for English and Arabic (RTL) languages.
- **Theming:** Toggle between Light and Dark modes.
- **Responsive Design:** Mobile-friendly interface.

## 🛠️ Tech Stack

**Frontend:**
- HTML5
- CSS3 (Custom styling, Flexbox/Grid, CSS Variables)
- JavaScript (ES6+)

**Backend:**
- Node.js
- Express.js
- SQLite3 (Database)
- Bcrypt (Security)

**AI:**
- Google Gemini API

## 📋 Prerequisites

Before you begin, ensure you have met the following requirements:
- **Node.js**: Installed on your machine (v14 or higher recommended).
- **npm**: Node Package Manager (comes with Node.js).

## 🔧 Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd dalil-chat-bot
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Setup:**
    *   Create a `.env` file in the root directory (optional, if you have specific env variables like API keys, though the current setup might use client-side keys for demo purposes or hardcoded values - *check implementation details*).
    *   *Note: Ensure you have a valid Google Gemini API key if required by the chatbot configuration.*

4.  **Initialize Database:**
    The application uses a local SQLite database (`database.sqlite`). If it doesn't exist, the application logic (in `database.js` or `server.js`) likely handles initialization and seeding.

## ▶️ Usage

1.  **Start the server:**
    ```bash
    npm start
    ```

2.  **Access the application:**
    Open your browser and navigate to `http://localhost:3000` (or the port specified in the console output).

3.  **Explore:**
    - Browse products.
    - Switch themes and languages.
    - Register a new account to test the cart.
    - Open the chat widget to ask questions about the products.

## 📂 Project Structure

```
dalil-chat-bot/
├── public/             # Static files (HTML, CSS, JS, Images)
├── diagrams/           # UML and design diagrams
├── tests/              # Test files
├── database.js         # Database connection and schema setup
├── server.js           # Main Express server entry point
├── package.json        # Project metadata and dependencies
├── documentation_en.md # Detailed documentation (English)
└── documentation_ar.md # Detailed documentation (Arabic)
```

## 🧪 Running Tests

To run the test suite (using Jest):

```bash
npm test
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source.
