document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const carList = document.getElementById('car-list');
    const carCount = document.getElementById('car-count');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const addCarBtn = document.getElementById('add-car-btn');
    const carModal = document.getElementById('car-modal');
    const confirmModal = document.getElementById('confirm-modal');
    const closeBtns = document.querySelectorAll('.close-btn, #cancel-btn, #confirm-cancel');
    const carForm = document.getElementById('car-form');
    const saveBtn = document.getElementById('save-btn');
    const confirmDeleteBtn = document.getElementById('confirm-delete');
    
    // Form fields
    const carIdField = document.getElementById('car-id');
    const makeField = document.getElementById('make');
    const modelField = document.getElementById('model');
    const yearField = document.getElementById('year');
    const colorField = document.getElementById('color');
    const priceField = document.getElementById('price');
    const mileageField = document.getElementById('mileage');
    const descriptionField = document.getElementById('description');
    
    // Error fields
    const makeError = document.getElementById('make-error');
    const modelError = document.getElementById('model-error');
    const yearError = document.getElementById('year-error');
    const priceError = document.getElementById('price-error');
    
    // State
    let cars = [];
    let currentCarId = null;
    let deleteCarId = null;
    
    // Initialize with dummy data
    function initializeDummyData() {
        const dummyCars = [
            {
                id: 1,
                make: 'Toyota',
                model: 'Camry',
                year: 2022,
                color: 'Silver',
                price: 28500,
                mileage: 12000,
                description: 'Excellent condition with low mileage. Includes premium package.'
            },
            {
                id: 2,
                make: 'Honda',
                model: 'Civic',
                year: 2021,
                color: 'Blue',
                price: 22500,
                mileage: 18500,
                description: 'Fuel efficient and reliable. One owner.'
            },
            {
                id: 3,
                make: 'Ford',
                model: 'Mustang',
                year: 2023,
                color: 'Red',
                price: 42500,
                mileage: 500,
                description: 'Brand new GT model with performance package.'
            },
            {
                id: 4,
                make: 'Tesla',
                model: 'Model 3',
                year: 2023,
                color: 'White',
                price: 48500,
                mileage: 2500,
                description: 'Long Range version with full self-driving capability.'
            },
            {
                id: 5,
                make: 'BMW',
                model: 'X5',
                year: 2020,
                color: 'Black',
                price: 38500,
                mileage: 32000,
                description: 'Luxury SUV with all options included.'
            }
        ];
        
        // Check if there's already data in localStorage
        if (!localStorage.getItem('cars')) {
            localStorage.setItem('cars', JSON.stringify(dummyCars));
        }
        
        loadCars();
    }
    
    // Load cars from localStorage
    function loadCars() {
        const carsData = localStorage.getItem('cars');
        if (carsData) {
            cars = JSON.parse(carsData);
            renderCars(cars);
        }
    }
    
    // Save cars to localStorage
    function saveCars() {
        localStorage.setItem('cars', JSON.stringify(cars));
        updateCarCount();
    }
    
    // Render cars to the DOM
    function renderCars(carsToRender) {
        carList.innerHTML = '';
        
        if (carsToRender.length === 0) {
            carList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-car-crash"></i>
                    <p>No cars found in inventory</p>
                </div>
            `;
            return;
        }
        
        carsToRender.forEach(car => {
            const carCard = document.createElement('div');
            carCard.className = 'car-card';
            carCard.innerHTML = `
                <div class="car-image">
                    <i class="fas fa-car-side"></i>
                </div>
                <div class="car-details">
                    <div class="car-title">
                        <span class="car-make-model">${car.make} ${car.model}</span>
                        <span class="car-year">${car.year}</span>
                    </div>
                    <div class="car-price">$${car.price.toLocaleString()}</div>
                    <div class="car-attributes">
                        <span class="car-attribute">
                            <i class="fas fa-palette"></i> ${car.color || 'N/A'}
                        </span>
                        <span class="car-attribute">
                            <i class="fas fa-tachometer-alt"></i> ${car.mileage ? car.mileage.toLocaleString() + ' mi' : 'N/A'}
                        </span>
                    </div>
                    <p class="car-description">${car.description || 'No description available'}</p>
                    <div class="car-actions">
                        <button class="btn secondary edit-btn" data-id="${car.id}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn danger delete-btn" data-id="${car.id}">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            `;
            carList.appendChild(carCard);
        });
        
        // Add event listeners to the new buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', handleEdit);
        });
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', handleDelete);
        });
        
        updateCarCount();
    }
    
    // Update car count display
    function updateCarCount() {
        const count = cars.length;
        carCount.textContent = `${count} ${count === 1 ? 'car' : 'cars'}`;
    }
    
    // Search cars
    function searchCars(query) {
        if (!query) {
            renderCars(cars);
            return;
        }
        
        const lowerQuery = query.toLowerCase();
        const filteredCars = cars.filter(car => 
            car.make.toLowerCase().includes(lowerQuery) || 
            car.model.toLowerCase().includes(lowerQuery) ||
            car.color.toLowerCase().includes(lowerQuery) ||
            car.year.toString().includes(query) ||
            car.price.toString().includes(query)
        );
        
        renderCars(filteredCars);
    }
    
    // Open modal for adding a new car
    function openAddModal() {
        currentCarId = null;
        document.getElementById('modal-title').textContent = 'Add New Car';
        carForm.reset();
        clearErrors();
        carModal.style.display = 'flex';
    }
    
    // Open modal for editing a car
    function openEditModal(carId) {
        const car = cars.find(c => c.id === carId);
        if (!car) return;
        
        currentCarId = carId;
        document.getElementById('modal-title').textContent = 'Edit Car';
        
        // Fill form with car data
        carIdField.value = car.id;
        makeField.value = car.make;
        modelField.value = car.model;
        yearField.value = car.year;
        colorField.value = car.color || '';
        priceField.value = car.price;
        mileageField.value = car.mileage || '';
        descriptionField.value = car.description || '';
        
        clearErrors();
        carModal.style.display = 'flex';
    }
    
    // Handle form submission
    function handleSubmit(e) {
        e.preventDefault();
        
        // Validate form
        if (!validateForm()) return;
        
        const carData = {
            make: makeField.value.trim(),
            model: modelField.value.trim(),
            year: parseInt(yearField.value),
            color: colorField.value.trim(),
            price: parseFloat(priceField.value),
            mileage: mileageField.value ? parseInt(mileageField.value) : null,
            description: descriptionField.value.trim()
        };
        
        if (currentCarId) {
            // Update existing car
            const index = cars.findIndex(c => c.id === currentCarId);
            if (index !== -1) {
                cars[index] = { ...cars[index], ...carData };
                showNotification('Car updated successfully!');
            }
        } else {
            // Add new car
            const newId = cars.length > 0 ? Math.max(...cars.map(c => c.id)) + 1 : 1;
            cars.push({ id: newId, ...carData });
            showNotification('Car added successfully!');
        }
        
        saveCars();
        renderCars(cars);
        closeModal();
    }
    
    // Validate form fields
    function validateForm() {
        let isValid = true;
        clearErrors();
        
        if (!makeField.value.trim()) {
            makeError.textContent = 'Make is required';
            isValid = false;
        }
        
        if (!modelField.value.trim()) {
            modelError.textContent = 'Model is required';
            isValid = false;
        }
        
        const year = parseInt(yearField.value);
        if (isNaN(year) || year < 1900 || year > new Date().getFullYear() + 1) {
            yearError.textContent = 'Please enter a valid year';
            isValid = false;
        }
        
        const price = parseFloat(priceField.value);
        if (isNaN(price) || price <= 0) {
            priceError.textContent = 'Please enter a valid price';
            isValid = false;
        }
        
        return isValid;
    }
    
    // Clear all error messages
    function clearErrors() {
        makeError.textContent = '';
        modelError.textContent = '';
        yearError.textContent = '';
        priceError.textContent = '';
    }
    
    // Handle edit button click
    function handleEdit(e) {
        const carId = parseInt(e.currentTarget.getAttribute('data-id'));
        openEditModal(carId);
    }
    
    // Handle delete button click
    function handleDelete(e) {
        const carId = parseInt(e.currentTarget.getAttribute('data-id'));
        const car = cars.find(c => c.id === carId);
        
        if (!car) return;
        
        deleteCarId = carId;
        document.getElementById('confirm-message').textContent = 
            `Are you sure you want to delete the ${car.year} ${car.make} ${car.model}?`;
        confirmModal.style.display = 'flex';
    }
    
    // Confirm deletion
    function confirmDelete() {
        if (!deleteCarId) return;
        
        cars = cars.filter(car => car.id !== deleteCarId);
        saveCars();
        renderCars(cars);
        showNotification('Car deleted successfully!');
        closeModal();
        deleteCarId = null;
    }
    
    // Close modal
    function closeModal() {
        carModal.style.display = 'none';
        confirmModal.style.display = 'none';
    }
    
    // Show notification
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    // Event listeners
    addCarBtn.addEventListener('click', openAddModal);
    searchBtn.addEventListener('click', () => searchCars(searchInput.value));
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            searchCars(searchInput.value);
        }
    });
    
    closeBtns.forEach(btn => {
        btn.addEventListener('click', closeModal);
    });
    
    carForm.addEventListener('submit', handleSubmit);
    confirmDeleteBtn.addEventListener('click', confirmDelete);
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === carModal) {
            closeModal();
        }
        if (e.target === confirmModal) {
            closeModal();
        }
    });
    
    // Initialize the app
    initializeDummyData();
    
    // Add some CSS for notifications
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background-color: var(--dark-gray);
            color: white;
            padding: 12px 24px;
            border-radius: 30px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            opacity: 0;
            transition: opacity 0.3s ease;
            z-index: 1001;
        }
        
        .notification.show {
            opacity: 1;
        }
    `;
    document.head.appendChild(style);
});