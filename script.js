// LocalStorage keys
const USERS_KEY = 'shopmanager_users';
const PRODUCTS_KEY = 'shopmanager_products';
const CURRENT_USER_KEY = 'shopmanager_current_user';

// Initialize localStorage if empty
function initializeStorage() {
    if (!localStorage.getItem(USERS_KEY)) {
        localStorage.setItem(USERS_KEY, JSON.stringify([]));
    }
    if (!localStorage.getItem(PRODUCTS_KEY)) {
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify([]));
    }
}

// User management functions
function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

function saveUser(user) {
    const users = getUsers();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || 'null');
}

function setCurrentUser(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = 'index.html';
}

// Product management functions
function getProducts() {
    return JSON.parse(localStorage.getItem(PRODUCTS_KEY) || '[]');
}

function saveProduct(product) {
    const products = getProducts();
    product.id = Date.now().toString();
    product.createdAt = new Date().toISOString();
    products.push(product);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    return product;
}

function updateProduct(productId, updatedProduct) {
    const products = getProducts();
    const index = products.findIndex(p => p.id === productId);
    if (index !== -1) {
        products[index] = { ...products[index], ...updatedProduct };
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
        return products[index];
    }
    return null;
}

function deleteProduct(productId) {
    const products = getProducts();
    const filteredProducts = products.filter(p => p.id !== productId);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(filteredProducts));
}

// Image handling
function handleImageUpload(file) {
    return new Promise((resolve) => {
        if (!file) {
            resolve(null);
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            resolve(e.target.result);
        };
        reader.readAsDataURL(file);
    });
}

// Authentication
function authenticateUser(email, password) {
    const users = getUsers();
    return users.find(user => user.email === email && user.password === password);
}

// Registration form handler
if (document.getElementById('registerForm')) {
    document.getElementById('registerForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const name = formData.get('name');
        const email = formData.get('email');
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        const accountType = formData.get('accountType');
        
        // Validation
        if (password !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }
        
        // Check if user already exists
        const users = getUsers();
        if (users.find(user => user.email === email)) {
            alert('User with this email already exists!');
            return;
        }
        
        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password,
            accountType,
            createdAt: new Date().toISOString()
        };
        
        saveUser(newUser);
        alert('Account created successfully! Please login.');
        window.location.href = 'login.html';
    });
}

// Login form handler
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const email = formData.get('email');
        const password = formData.get('password');
        
        const user = authenticateUser(email, password);
        
        if (user) {
            setCurrentUser(user);
            
            // Redirect based on account type
            if (user.accountType === 'shop_owner') {
                window.location.href = 'shop-dashboard.html';
            } else {
                window.location.href = 'user-dashboard.html';
            }
        } else {
            alert('Invalid email or password!');
        }
    });
}

// Dashboard authentication check
function checkAuth() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html';
        return null;
    }
    return currentUser;
}

// User Dashboard
if (window.location.pathname.includes('user-dashboard.html')) {
    let selectedCategories = [];
    let searchQuery = '';
    
    document.addEventListener('DOMContentLoaded', function() {
        const currentUser = checkAuth();
        if (!currentUser || currentUser.accountType !== 'user') {
            window.location.href = 'login.html';
            return;
        }
        
        // Display user info
        document.getElementById('userName').textContent = currentUser.name;
        document.getElementById('profileName').textContent = currentUser.name;
        document.getElementById('profileEmail').textContent = currentUser.email;
        
        // Load categories and products
        loadCategoryButtons();
        loadUserProducts();
        
        // Set up search functionality
        setupSearchFunctionality();
        
        // Set up auto-refresh for products
        setInterval(() => {
            loadCategoryButtons();
            loadUserProducts();
        }, 2000);
    });
    
    function setupSearchFunctionality() {
        const searchBar = document.getElementById('productSearchBar');
        const clearSearchBtn = document.getElementById('clearSearchBtn');
        const clearFiltersBtn = document.getElementById('clearFiltersBtn');
        
        // Search input handler
        searchBar.addEventListener('input', function() {
            searchQuery = this.value.toLowerCase().trim();
            loadUserProducts();
        });
        
        // Clear search button
        clearSearchBtn.addEventListener('click', function() {
            searchBar.value = '';
            searchQuery = '';
            loadUserProducts();
        });
        
        // Clear all filters button
        clearFiltersBtn.addEventListener('click', function() {
            searchBar.value = '';
            searchQuery = '';
            selectedCategories = [];
            document.querySelectorAll('.category-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            loadUserProducts();
        });
    }
    
    function loadCategoryButtons() {
        const products = getProducts();
        const categories = [...new Set(products.map(p => p.category))];
        const categoryButtons = document.getElementById('categoryButtons');
        
        // Clear existing buttons
        categoryButtons.innerHTML = '';
        
        categories.forEach(category => {
            const button = document.createElement('button');
            button.className = 'category-btn';
            button.textContent = category;
            button.dataset.category = category;
            
            // Check if this category is already selected
            if (selectedCategories.includes(category)) {
                button.classList.add('active');
            }
            
            button.addEventListener('click', function() {
                toggleCategory(category, this);
            });
            
            categoryButtons.appendChild(button);
        });
    }
    
    function toggleCategory(category, buttonElement) {
        const index = selectedCategories.indexOf(category);
        
        if (index === -1) {
            // Add category to selection
            selectedCategories.push(category);
            buttonElement.classList.add('active');
        } else {
            // Remove category from selection
            selectedCategories.splice(index, 1);
            buttonElement.classList.remove('active');
        }
        
        loadUserProducts();
    }
    
    function loadUserProducts() {
        const allProducts = getProducts();
        const productsList = document.getElementById('productsList');
        
        if (allProducts.length === 0) {
            productsList.innerHTML = '<p class="placeholder">No products available yet.</p>';
            return;
        }
        
        // Filter products based on search and categories
        let filteredProducts = allProducts;
        
        // Apply search filter
        if (searchQuery) {
            filteredProducts = filteredProducts.filter(product => 
                product.name.toLowerCase().includes(searchQuery) ||
                product.category.toLowerCase().includes(searchQuery)
            );
        }
        
        // Apply category filter
        if (selectedCategories.length > 0) {
            filteredProducts = filteredProducts.filter(product => 
                selectedCategories.includes(product.category)
            );
        }
        
        // Display results
        if (filteredProducts.length === 0) {
            productsList.innerHTML = '<div class="no-results">🔍 No products found matching your search criteria.</div>';
            return;
        }
        
        // Create product cards safely to prevent XSS
        productsList.innerHTML = '';
        filteredProducts.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.style.cursor = 'pointer';
            productCard.addEventListener('click', () => viewProductDetail(product.id));
            
            const productHTML = `
                ${product.image ? `<img src="${product.image}" alt="Product Image">` : ''}
                <h4></h4>
                <p class="price">$${parseFloat(product.price).toFixed(2)}</p>
                <p class="stock">Stock: ${product.stock}</p>
                <span class="category"></span>
            `;
            
            productCard.innerHTML = productHTML;
            // Set text content safely to prevent XSS
            productCard.querySelector('h4').textContent = product.name;
            productCard.querySelector('.category').textContent = product.category;
            
            productsList.appendChild(productCard);
        });
    }
}

// Shop Owner Dashboard
if (window.location.pathname.includes('shop-dashboard.html')) {
    document.addEventListener('DOMContentLoaded', function() {
        const currentUser = checkAuth();
        if (!currentUser || currentUser.accountType !== 'shop_owner') {
            window.location.href = 'login.html';
            return;
        }
        
        // Display user info
        document.getElementById('shopOwnerName').textContent = currentUser.name;
        
        // Load shop profile if exists
        loadShopProfile();
        
        // Load products
        loadShopProducts();
        
        // Set up form handlers
        setupShopFormHandlers();
        setupProductFormHandler();
        setupEditProductModal();
    });
    
    function loadShopProfile() {
        const currentUser = getCurrentUser();
        const shopProfile = JSON.parse(localStorage.getItem(`shop_profile_${currentUser.id}`) || '{}');
        
        if (shopProfile.shopName) {
            document.getElementById('shopName').value = shopProfile.shopName;
        }
        if (shopProfile.shopPhone) {
            document.getElementById('shopPhone').value = shopProfile.shopPhone;
        }
        if (shopProfile.shopAddress) {
            document.getElementById('shopAddress').value = shopProfile.shopAddress;
        }
        if (shopProfile.shopRating) {
            document.getElementById('shopRating').value = shopProfile.shopRating;
        }
    }
    
    function setupShopFormHandlers() {
        document.getElementById('shopProfileForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const currentUser = getCurrentUser();
            const formData = new FormData(this);
            const logoFile = formData.get('shopLogo');
            
            const shopProfile = {
                shopName: formData.get('shopName'),
                shopPhone: formData.get('shopPhone'),
                shopAddress: formData.get('shopAddress'),
                shopRating: formData.get('shopRating'),
                logo: logoFile ? await handleImageUpload(logoFile) : null
            };
            
            localStorage.setItem(`shop_profile_${currentUser.id}`, JSON.stringify(shopProfile));
            alert('Shop profile saved successfully!');
        });
    }
    
    function setupProductFormHandler() {
        document.getElementById('productForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const currentUser = getCurrentUser();
            const formData = new FormData(this);
            const imageFile = formData.get('productImage');
            
            const product = {
                name: formData.get('productName'),
                price: formData.get('productPrice'),
                stock: formData.get('productStock'),
                category: formData.get('productCategory'),
                image: imageFile ? await handleImageUpload(imageFile) : null,
                ownerId: currentUser.id,
                ownerName: currentUser.name
            };
            
            saveProduct(product);
            alert('Product added successfully!');
            this.reset();
            loadShopProducts();
        });
    }
    
    function loadShopProducts() {
        const currentUser = getCurrentUser();
        const allProducts = getProducts();
        const userProducts = allProducts.filter(p => p.ownerId === currentUser.id);
        
        const manageProductsList = document.getElementById('manageProductsList');
        
        if (userProducts.length === 0) {
            manageProductsList.innerHTML = '<p class="placeholder">No products added yet.</p>';
            return;
        }
        
        manageProductsList.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Category</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${userProducts.map(product => `
                        <tr>
                            <td>${product.name}</td>
                            <td>$${parseFloat(product.price).toFixed(2)}</td>
                            <td>${product.stock}</td>
                            <td>${product.category}</td>
                            <td class="actions">
                                <button class="btn btn-edit" onclick="editProduct('${product.id}')">Edit</button>
                                <button class="btn btn-danger" onclick="removeProduct('${product.id}')">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }
    
    function setupEditProductModal() {
        const modal = document.getElementById('editProductModal');
        const closeBtn = document.querySelector('.close');
        
        closeBtn.onclick = function() {
            modal.style.display = 'none';
        };
        
        window.onclick = function(event) {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        };
        
        document.getElementById('editProductForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const productId = document.getElementById('editProductId').value;
            const formData = new FormData(this);
            
            const updatedProduct = {
                name: formData.get('productName'),
                price: formData.get('productPrice'),
                stock: formData.get('productStock'),
                category: formData.get('productCategory')
            };
            
            updateProduct(productId, updatedProduct);
            alert('Product updated successfully!');
            modal.style.display = 'none';
            loadShopProducts();
        });
    }
}

// Global functions for shop dashboard
function editProduct(productId) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    
    if (product) {
        document.getElementById('editProductId').value = product.id;
        document.getElementById('editProductName').value = product.name;
        document.getElementById('editProductPrice').value = product.price;
        document.getElementById('editProductStock').value = product.stock;
        document.getElementById('editProductCategory').value = product.category;
        
        document.getElementById('editProductModal').style.display = 'block';
    }
}

function removeProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        deleteProduct(productId);
        alert('Product deleted successfully!');
        loadShopProducts();
    }
}

// Product detail functionality
function viewProductDetail(productId) {
    window.location.href = `product-detail.html?id=${productId}`;
}

// Product Detail Page
if (window.location.pathname.includes('product-detail.html')) {
    document.addEventListener('DOMContentLoaded', function() {
        const currentUser = checkAuth();
        if (!currentUser || currentUser.accountType !== 'user') {
            window.location.href = 'login.html';
            return;
        }
        
        // Get product ID from URL
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        
        if (!productId) {
            alert('Product not found!');
            window.location.href = 'user-dashboard.html';
            return;
        }
        
        loadProductDetail(productId);
    });
    
    function loadProductDetail(productId) {
        const products = getProducts();
        const product = products.find(p => p.id === productId);
        
        if (!product) {
            alert('Product not found!');
            window.location.href = 'user-dashboard.html';
            return;
        }
        
        // Load product information
        document.getElementById('productName').textContent = product.name;
        document.getElementById('productPrice').textContent = `$${parseFloat(product.price).toFixed(2)}`;
        document.getElementById('productStock').textContent = product.stock;
        document.getElementById('productCategory').textContent = product.category;
        
        // Load product image
        const productImage = document.getElementById('productImage');
        if (product.image) {
            productImage.src = product.image;
            productImage.style.display = 'block';
        } else {
            productImage.style.display = 'none';
        }
        
        // Load shop owner information
        const users = getUsers();
        const shopOwner = users.find(u => u.id === product.ownerId);
        
        if (shopOwner) {
            document.getElementById('shopOwner').textContent = shopOwner.name;
            
            // Load shop profile
            const shopProfile = JSON.parse(localStorage.getItem(`shop_profile_${shopOwner.id}`) || '{}');
            
            document.getElementById('shopName').textContent = shopProfile.shopName || shopOwner.name + "'s Shop";
            document.getElementById('shopAddress').textContent = shopProfile.shopAddress || 'Address not provided';
            document.getElementById('shopPhone').textContent = shopProfile.shopPhone || 'Phone not provided';
            
            // Load shop rating
            const rating = shopProfile.shopRating || '4.5';
            const stars = '★'.repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? '★' : '');
            const ratingElement = document.querySelector('.rating-stars');
            if (ratingElement) {
                ratingElement.textContent = stars;
            }
            const ratingTextElement = document.querySelector('.rating-text');
            if (ratingTextElement) {
                ratingTextElement.textContent = `(${rating}/5)`;
            }
            
            // Load shop logo
            const shopLogo = document.getElementById('shopLogo');
            if (shopProfile.logo) {
                shopLogo.src = shopProfile.logo;
                shopLogo.style.display = 'block';
            } else {
                shopLogo.style.display = 'none';
            }
            
            // Count total products by this shop owner
            const ownerProducts = products.filter(p => p.ownerId === product.ownerId);
            document.getElementById('totalProducts').textContent = ownerProducts.length;
            
            // Set up Get Location button
            setupLocationButton(shopProfile.shopAddress || 'Address not provided');
        }
    }
    
    function setupLocationButton(address) {
        const getLocationBtn = document.getElementById('getLocationBtn');
        
        if (getLocationBtn) {
            getLocationBtn.addEventListener('click', function() {
                openGoogleMaps(address);
            });
        }
    }
    
    function openGoogleMaps(address) {
        if (!address || address === 'Address not provided') {
            alert('Shop address is not available for navigation.');
            return;
        }
        
        // Encode the address for URL
        const encodedAddress = encodeURIComponent(address);
        
        // Create Google Maps URL
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
        
        // Open in new tab
        window.open(mapsUrl, '_blank');
    }
}

// Initialize storage on page load
initializeStorage();