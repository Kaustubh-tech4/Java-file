# ShopManager

## Overview

ShopManager is a web-based shop management platform that allows shop owners to manage their businesses and customers to browse products online. The application provides a dual-role system with separate dashboards for shop owners and regular users. Shop owners can manage their shop profiles, add products, and handle customer interactions, while users can browse available products and manage their profiles.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Static HTML/CSS/JavaScript**: The application uses a traditional multi-page architecture with separate HTML files for different views (home, login, register, dashboards)
- **Client-side routing**: Navigation between pages is handled through HTML links and JavaScript redirects
- **Form-based interactions**: User authentication and data input are managed through HTML forms with JavaScript event handlers
- **Responsive design**: CSS grid and flexbox layouts provide mobile-friendly interfaces

### Authentication System
- **Local storage-based authentication**: User credentials and session management are handled entirely on the client-side using browser localStorage
- **Role-based access control**: Two distinct user types (shop owners and regular users) with separate dashboard experiences
- **Session persistence**: Current user sessions are maintained across browser sessions using localStorage

### Data Storage
- **Browser localStorage**: All application data (users, products, current session) is stored locally in the browser
- **JSON-based data structure**: Data is serialized and stored as JSON strings in localStorage
- **No server-side database**: The application operates entirely offline without external data persistence

### User Interface Design
- **Multi-page application**: Separate HTML pages for different application views and user roles
- **Modern CSS styling**: Glass morphism design with backdrop filters, gradient animations, and smooth transitions
- **Advanced animations**: Fade-in effects, hover animations, gradient shifts, and floating elements
- **Responsive design**: Mobile-first approach with adaptive layouts for all screen sizes
- **Dashboard-based management**: Dedicated interfaces for shop owners and users with different feature sets

### Product Management
- **Client-side CRUD operations**: Product creation, reading, updating, and deletion handled through JavaScript functions
- **File upload simulation**: Product images are handled through HTML file input elements
- **Dynamic content rendering**: Product listings are generated dynamically using JavaScript DOM manipulation

## External Dependencies

### Core Technologies
- **HTML5**: Semantic markup and form handling
- **CSS3**: Styling, responsive design, and animations
- **Vanilla JavaScript**: Client-side logic and DOM manipulation

### Browser APIs
- **localStorage API**: Data persistence and session management
- **File API**: Image upload handling for shop logos and product images
- **DOM API**: Dynamic content generation and form handling

### No External Services
- The application currently operates entirely offline without any external API integrations, database connections, or third-party services
- All functionality is self-contained within the browser environment