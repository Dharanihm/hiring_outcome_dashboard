// Chart.js global configuration
Chart.defaults.color = 'rgba(255, 255, 255, 0.7)';
Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.05)';
Chart.defaults.font.family = 'Inter, sans-serif';

// Color palettes
const colors = {
    green: '#00b09b',
    blue: '#667eea',
    purple: '#764ba2',
    orange: '#f093fb',
    red: '#f5576c',
    cyan: '#4facfe',
    pink: '#fa709a',
    yellow: '#fee140'
};

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing charts...');
    
    // Get chart data from Flask
    const data = window.chartData || {};
    console.log('Data received:', data);
    
    // Check if data exists
    if (!data || Object.keys(data).length === 0) {
        console.error('No chart data received from Flask!');
        return;
    }
    
    // Initialize all charts
    setTimeout(() => {
        initOutcomeChart(data);
        initDeptChart(data);
        initTrendChart(data);
        initOfferChart(data);
        initDeptSuccessChart(data);
    }, 100);
    
    // Initialize search functionality
    initSearch();
    
    // Initialize menu toggle for mobile
    initMenuToggle();
});

function initOutcomeChart(data) {
    const canvas = document.getElementById('outcomeChart');
    if (!canvas) {
        console.error('outcomeChart canvas not found');
        return;
    }
    
    const outcomeData = data.outcome_distribution || {};
    console.log('Outcome Data:', outcomeData);
    
    const ctx = canvas.getContext('2d');
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Hired', 'Rejected', 'Offer Accepted', 'Offer Declined'],
            datasets: [{
                data: [
                    outcomeData.Hired || 0,
                    outcomeData.Rejected || 0,
                    outcomeData['Offer Accepted'] || 0,
                    outcomeData['Offer Declined'] || 0
                ],
                backgroundColor: [
                    colors.green,
                    colors.red,
                    colors.blue,
                    colors.orange
                ],
                borderWidth: 2,
                borderColor: 'rgba(10, 10, 15, 0.8)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        color: 'rgba(255, 255, 255, 0.8)'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(20, 20, 30, 0.9)',
                    borderColor: 'rgba(255, 255, 255, 0.05)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : 0;
                            return `${context.label}: ${context.parsed} (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                duration: 2000
            }
        }
    });
    console.log('Outcome chart initialized');
}

function initDeptChart(data) {
    const canvas = document.getElementById('deptChart');
    if (!canvas) {
        console.error('deptChart canvas not found');
        return;
    }
    
    const deptData = data.dept_hiring || {};
    console.log('Department Data:', deptData);
    
    const departments = Object.keys(deptData);
    const counts = Object.values(deptData);
    
    const ctx = canvas.getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: departments,
            datasets: [{
                label: 'Hired',
                data: counts,
                backgroundColor: 'rgba(102, 126, 234, 0.7)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2,
                borderRadius: 8,
                barPercentage: 0.6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(20, 20, 30, 0.9)',
                    borderColor: 'rgba(255, 255, 255, 0.05)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return `Hired: ${context.parsed.y}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.03)',
                        drawBorder: false
                    },
                    ticks: {
                        stepSize: 1,
                        color: 'rgba(255, 255, 255, 0.6)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.6)'
                    }
                }
            },
            animation: {
                duration: 2000,
                easing: 'easeOutQuart'
            }
        }
    });
    console.log('Department chart initialized');
}

function initTrendChart(data) {
    const canvas = document.getElementById('trendChart');
    if (!canvas) {
        console.error('trendChart canvas not found');
        return;
    }
    
    const months = data.months || [];
    const trendData = data.monthly_trend || [];
    console.log('Trend Data:', trendData);
    
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 250);
    gradient.addColorStop(0, 'rgba(102, 126, 234, 0.3)');
    gradient.addColorStop(1, 'rgba(102, 126, 234, 0)');
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Hires',
                data: trendData,
                borderColor: colors.blue,
                backgroundColor: gradient,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: colors.blue,
                pointBorderColor: 'rgba(10, 10, 15, 0.8)',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(20, 20, 30, 0.9)',
                    borderColor: 'rgba(255, 255, 255, 0.05)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return `Hired: ${context.parsed.y}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.03)',
                        drawBorder: false
                    },
                    ticks: {
                        stepSize: 1,
                        color: 'rgba(255, 255, 255, 0.6)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.6)'
                    }
                }
            },
            animation: {
                duration: 2000,
                easing: 'easeOutQuart'
            }
        }
    });
    console.log('Trend chart initialized');
}

function initOfferChart(data) {
    const canvas = document.getElementById('offerChart');
    if (!canvas) {
        console.error('offerChart canvas not found');
        return;
    }
    
    const offerData = data.offer_status || {};
    console.log('Offer Data:', offerData);
    
    const ctx = canvas.getContext('2d');
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Accepted', 'Declined'],
            datasets: [{
                data: [
                    offerData.Accepted || 0,
                    offerData.Declined || 0
                ],
                backgroundColor: [
                    colors.blue,
                    colors.orange
                ],
                borderWidth: 2,
                borderColor: 'rgba(10, 10, 15, 0.8)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        color: 'rgba(255, 255, 255, 0.8)'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(20, 20, 30, 0.9)',
                    borderColor: 'rgba(255, 255, 255, 0.05)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : 0;
                            return `${context.label}: ${context.parsed} (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '70%',
            animation: {
                animateRotate: true,
                duration: 2000
            }
        }
    });
    console.log('Offer chart initialized');
}

function initDeptSuccessChart(data) {
    const canvas = document.getElementById('deptSuccessChart');
    if (!canvas) {
        console.error('deptSuccessChart canvas not found');
        return;
    }
    
    const deptSuccess = data.dept_success || {};
    console.log('Department Success Data:', deptSuccess);
    
    const departments = Object.keys(deptSuccess);
    const rates = Object.values(deptSuccess);
    
    // Color gradient based on success rate
    const barColors = rates.map(rate => {
        if (rate >= 70) return '#00b09b';
        if (rate >= 40) return '#667eea';
        return '#f5576c';
    });
    
    const ctx = canvas.getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: departments,
            datasets: [{
                label: 'Success Rate (%)',
                data: rates,
                backgroundColor: barColors.map(c => c + '99'),
                borderColor: barColors,
                borderWidth: 2,
                borderRadius: 8,
                barPercentage: 0.5
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(20, 20, 30, 0.9)',
                    borderColor: 'rgba(255, 255, 255, 0.05)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return `Success Rate: ${context.parsed.x}%`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.03)',
                        drawBorder: false
                    },
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        },
                        color: 'rgba(255, 255, 255, 0.6)'
                    }
                },
                y: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.6)'
                    }
                }
            },
            animation: {
                duration: 2000,
                easing: 'easeOutQuart'
            }
        }
    });
    console.log('Department success chart initialized');
}

// Search functionality
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    
    let debounceTimer;
    
    searchInput.addEventListener('input', function() {
        clearTimeout(debounceTimer);
        const query = this.value.trim();
        
        if (query.length < 2) {
            location.reload();
            return;
        }
        
        debounceTimer = setTimeout(() => {
            fetch(`/api/search?q=${encodeURIComponent(query)}`)
                .then(response => response.json())
                .then(data => {
                    updateTable(data);
                })
                .catch(error => console.error('Search error:', error));
        }, 300);
    });
}

function updateTable(data) {
    const tbody = document.getElementById('tableBody');
    if (!tbody) return;
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; padding: 2rem; color: rgba(255, 255, 255, 0.3);">
                    <i class="fas fa-search" style="font-size: 2rem; display: block; margin-bottom: 1rem;"></i>
                    No candidates found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(item => `
        <tr>
            <td><strong>${item.Candidate}</strong></td>
            <td>${item.Department}</td>
            <td>
                <span class="status-badge status-${item.Status.toLowerCase().replace(' ', '-')}">
                    ${item.Status}
                </span>
            </td>
            <td>${item.Month}</td>
        </tr>
    `).join('');
}

// Navigation functionality
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            // Add active class to clicked link
            this.classList.add('active');
            
            // Show/hide content sections based on link clicked
            const linkText = this.querySelector('span')?.textContent || '';
            showSection(linkText);
        });
    });
}

function showSection(sectionName) {
    // You can implement different views here
    // For now, just show a notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: rgba(20, 20, 30, 0.95);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 1rem 1.5rem;
        color: white;
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = `📊 ${sectionName} section coming soon!`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Add this to your DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', function() {
    // ... existing code ...
    initNavigation();
});

// Menu toggle for mobile
function initMenuToggle() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('open');
        });
        
        document.addEventListener('click', function(event) {
            if (window.innerWidth <= 768) {
                const isClickInsideSidebar = sidebar.contains(event.target);
                const isClickOnToggle = menuToggle.contains(event.target);
                
                if (!isClickInsideSidebar && !isClickOnToggle && sidebar.classList.contains('open')) {
                    sidebar.classList.remove('open');
                }
            }
        });
    }
} 