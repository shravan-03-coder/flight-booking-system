/* ========================================
   MAIN JAVASCRIPT FILE
   ======================================== */

// Available cities for autocomplete (Including Indian Cities)
const citiesList = [
    // Indian Cities
    'Mumbai',
    'Delhi',
    'Bangalore',
    'Hyderabad',
    'Chennai',
    'Kolkata',
    'Pune',
    'Ahmedabad',
    'Jaipur',
    'Lucknow',
    'Kanpur',
    'Nagpur',
    'Indore',
    'Thane',
    'Bhopal',
    'Visakhapatnam',
    'Pimpri-Chinchwad',
    'Patna',
    'Vadodara',
    'Ghaziabad',
    'Ludhiana',
    'Coimbatore',
    'Gurgaon',
    'Chandigarh',
    'Kochi',
    'Surat',
    'Pune',
    'Agra',
    'Varanasi',
    'Amritsar',
    'Srinagar',
    'Guwahati',
    'Ranchi',
    'Bhubaneswar',
    'Raipur',
    'Indore',
    'Nagpur',
    'Aurangabad',
    'Nashik',
    'Vijaywada',
    'Kota',
    'Udaipur',
    'Jodhpur',
    
    // International Cities
    'New York',
    'Los Angeles',
    'Chicago',
    'Houston',
    'Phoenix',
    'Philadelphia',
    'San Antonio',
    'San Diego',
    'Dallas',
    'San Jose',
    'London',
    'Paris',
    'Tokyo',
    'Sydney',
    'Dubai',
    'Singapore',
    'Hong Kong',
    'Bangkok',
    'Istanbul',
    'Barcelona',
    'Amsterdam',
    'Berlin',
    'Madrid',
    'Rome',
    'Toronto',
    'Vancouver',
    'Mexico City',
    'São Paulo',
    'Buenos Aires',
    'Seoul',
    'Shanghai',
    'Beijing'
];

// Autocomplete functionality
document.addEventListener('DOMContentLoaded', function() {
    const sourceInput = document.getElementById('source');
    const destinationInput = document.getElementById('destination');
    const sourceDropdown = document.getElementById('sourceDropdown');
    const destinationDropdown = document.getElementById('destinationDropdown');

    if (sourceInput) {
        sourceInput.addEventListener('input', function() {
            filterAndShowDropdown(this.value, sourceDropdown);
        });

        sourceInput.addEventListener('focus', function() {
            filterAndShowDropdown(this.value, sourceDropdown);
        });
    }

    if (destinationInput) {
        destinationInput.addEventListener('input', function() {
            filterAndShowDropdown(this.value, destinationDropdown);
        });

        destinationInput.addEventListener('focus', function() {
            filterAndShowDropdown(this.value, destinationDropdown);
        });
    }

    // Close dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.autocomplete-wrapper')) {
            if (sourceDropdown) sourceDropdown.style.display = 'none';
            if (destinationDropdown) destinationDropdown.style.display = 'none';
        }
    });
});

function filterAndShowDropdown(value, dropdown) {
    if (!dropdown) return;
    
    dropdown.innerHTML = '';
    
    if (value.length === 0) {
        // Show all cities if input is empty
        citiesList.forEach(city => {
            const li = document.createElement('li');
            li.textContent = city;
            li.onclick = function() {
                if (dropdown.id === 'sourceDropdown') {
                    document.getElementById('source').value = city;
                } else {
                    document.getElementById('destination').value = city;
                }
                dropdown.style.display = 'none';
            };
            dropdown.appendChild(li);
        });
        dropdown.style.display = 'block';
    } else {
        // Filter cities based on input
        const filtered = citiesList.filter(city => 
            city.toLowerCase().startsWith(value.toLowerCase())
        );
        
        if (filtered.length > 0) {
            filtered.forEach(city => {
                const li = document.createElement('li');
                li.textContent = city;
                li.onclick = function() {
                    if (dropdown.id === 'sourceDropdown') {
                        document.getElementById('source').value = city;
                    } else {
                        document.getElementById('destination').value = city;
                    }
                    dropdown.style.display = 'none';
                };
                dropdown.appendChild(li);
            });
            dropdown.style.display = 'block';
        } else {
            dropdown.style.display = 'none';
        }
    }
}

// Toggle Mobile Menu
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu) {
        mobileMenu.classList.toggle('active');
    }
}

// Update User Display in Navbar
function updateUserDisplay() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const userDisplay = document.getElementById('userDisplay');
    const navLoginBtn = document.getElementById('navLoginBtn');
    const navLogoutBtn = document.getElementById('navLogoutBtn');

    if (currentUser && userDisplay) {
        userDisplay.textContent = `Welcome, ${currentUser.name}!`;
        userDisplay.style.display = 'inline-block';
    }

    if (currentUser) {
        if (navLoginBtn) navLoginBtn.style.display = 'none';
        if (navLogoutBtn) navLogoutBtn.style.display = 'block';
    } else {
        if (navLoginBtn) navLoginBtn.style.display = 'inline-block';
        if (navLogoutBtn) navLogoutBtn.style.display = 'none';
    }
}

// Handle Logout
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        sessionStorage.clear();
        window.location.href = 'login.html';
    }
}

// Close mobile menu when clicking outside
document.addEventListener('click', function(event) {
    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    
    if (mobileMenu && hamburger && !hamburger.contains(event.target) && !mobileMenu.contains(event.target)) {
        mobileMenu.classList.remove('active');
    }
});

// Check if user is admin
function isAdmin() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    return currentUser && currentUser.email === 'admin@gmail.com';
}

// Hide admin links if not admin
function hideAdminLinks() {
    const adminLinks = document.querySelectorAll('a[href="admin.html"]');
    adminLinks.forEach(link => {
        if (!isAdmin()) {
            link.style.display = 'none';
        }
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateUserDisplay();
    hideAdminLinks();

    // Add sample admin user if not exists
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    if (!users.find(u => u.email === 'admin@gmail.com')) {
        users.push({
            id: Date.now(),
            name: 'Admin User',
            email: 'admin@gmail.com',
            password: 'admin123'
        });
        localStorage.setItem('users', JSON.stringify(users));
    }
});

// Validate Email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Show Message Function
function showMessage(message, type = 'info') {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message message-${type}`;
    msgDiv.textContent = message;
    msgDiv.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 2000;
        font-weight: bold;
        max-width: 300px;
        animation: slideInRight 0.3s ease;
    `;

    if (type === 'success') {
        msgDiv.style.backgroundColor = '#10b981';
        msgDiv.style.color = 'white';
    } else if (type === 'error') {
        msgDiv.style.backgroundColor = '#ef4444';
        msgDiv.style.color = 'white';
    } else {
        msgDiv.style.backgroundColor = '#3b82f6';
        msgDiv.style.color = 'white';
    }

    document.body.appendChild(msgDiv);
    setTimeout(() => msgDiv.remove(), 3000);
}

// Format Currency
function formatCurrency(amount) {
    return '$' + parseFloat(amount).toFixed(2);
}

// Format Date
function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
}

// Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Add Form Validation
function validateForm(formElement) {
    const inputs = formElement.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.style.borderColor = '#ef4444';
            isValid = false;
        } else {
            input.style.borderColor = '#e5e7eb';
        }
    });

    return isValid;
}

// Input Validation - Clear error on input
document.addEventListener('input', function(e) {
    if (e.target.matches('input, select, textarea')) {
        if (e.target.value.trim()) {
            e.target.style.borderColor = '#e5e7eb';
            const errorMsg = e.target.nextElementSibling;
            if (errorMsg && errorMsg.classList.contains('error-msg')) {
                errorMsg.textContent = '';
            }
        }
    }
});

// Session Timeout (optional)
let sessionTimeout = 30 * 60 * 1000; // 30 minutes
let sessionTimer;

function resetSessionTimer() {
    clearTimeout(sessionTimer);
    sessionTimer = setTimeout(() => {
        alert('Your session has expired. Please login again.');
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }, sessionTimeout);
}

document.addEventListener('mousedown', resetSessionTimer);
document.addEventListener('keydown', resetSessionTimer);

// Initialize session timer
if (localStorage.getItem('currentUser')) {
    resetSessionTimer();
}
