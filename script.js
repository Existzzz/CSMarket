// ============================================
// CS2 SKIN MARKET - ПОЛНЫЙ JavaScript ФАЙЛ
// ============================================

// Анимации и эффекты при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // 1. Автоматическое скрытие сообщений через 5 секунд
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        setTimeout(() => {
            alert.style.transition = 'opacity 0.5s';
            alert.style.opacity = '0';
            setTimeout(() => {
                if (alert.parentNode) alert.remove();
            }, 500);
        }, 5000);
    });

    // 2. Добавляем эффект наведения на карточки
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.transition = 'transform 0.3s ease';
        });
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // 3. Анимация для кнопок
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            if (!this.hasAttribute('disabled')) {
                this.style.transform = 'scale(0.98)';
                setTimeout(() => {
                    this.style.transform = 'scale(1)';
                }, 100);
            }
        });
    });

    // 4. Плавная прокрутка для якорных ссылок
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 5. Загрузка и отображение статистики
    loadStatistics();

    // 6. Инициализация поиска (если есть)
    initSearch();

    // 7. Инициализация фильтров (если есть)
    initFilters();

    // 8. Анимация появления элементов
    animateOnScroll();

    // 9. Обновление времени последнего визита
    updateLastVisit();

    // 10. Инициализация тултипов
    initTooltips();
});

// ============================================
// ФУНКЦИИ ДЛЯ СТАТИСТИКИ
// ============================================

async function loadStatistics() {
    try {
        // Здесь можно сделать AJAX запрос к серверу для получения реальной статистики
        const stats = {
            users: 1234,
            sales: 5678,
            skins: 3456
        };

        // Обновляем статистику на странице
        const statNumbers = document.querySelectorAll('.stat-number');
        if (statNumbers.length >= 3) {
            // Анимация счётчика
            animateCounter(statNumbers[0], 0, stats.users, 2000);
            animateCounter(statNumbers[1], 0, stats.sales, 2000);
            animateCounter(statNumbers[2], 0, stats.skins, 2000);
        }
    } catch (error) {
        console.log('Статистика загружена из локального хранилища');
    }
}

// Анимация счётчика
function animateCounter(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const currentValue = Math.floor(progress * (end - start) + start);
        element.textContent = currentValue.toLocaleString();
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// ============================================
// ФУНКЦИИ ДЛЯ ПОИСКА И ФИЛЬТРАЦИИ
// ============================================

function initSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', filterSkins);
    }
}

function filterSkins() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const skinCards = document.querySelectorAll('.card');

    skinCards.forEach(card => {
        const title = card.querySelector('.card-title')?.textContent.toLowerCase() || '';
        const description = card.querySelector('p')?.textContent.toLowerCase() || '';

        if (title.includes(searchTerm) || description.includes(searchTerm)) {
            card.style.display = 'block';
            card.style.animation = 'fadeIn 0.5s ease';
        } else {
            card.style.display = 'none';
        }
    });

    // Показываем сообщение если ничего не найдено
    showNoResultsMessage(skinCards, searchTerm);
}

function showNoResultsMessage(cards, searchTerm) {
    let noResultsMsg = document.querySelector('.no-results-message');

    const visibleCards = Array.from(cards).filter(card => card.style.display !== 'none');

    if (visibleCards.length === 0 && searchTerm) {
        if (!noResultsMsg) {
            noResultsMsg = document.createElement('div');
            noResultsMsg.className = 'no-results-message';
            noResultsMsg.style.textAlign = 'center';
            noResultsMsg.style.padding = '2rem';
            noResultsMsg.style.background = '#f0f0f0';
            noResultsMsg.style.borderRadius = '10px';
            noResultsMsg.style.marginTop = '2rem';

            const container = document.querySelector('.grid');
            if (container) {
                container.parentNode.insertBefore(noResultsMsg, container.nextSibling);
            }
        }
        noResultsMsg.innerHTML = `
            <p>😕 По запросу "${searchTerm}" ничего не найдено</p>
            <button onclick="clearSearch()" class="btn btn-primary" style="margin-top: 1rem;">Очистить поиск</button>
        `;
        noResultsMsg.style.display = 'block';
    } else if (noResultsMsg) {
        noResultsMsg.style.display = 'none';
    }
}

function clearSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.value = '';
        filterSkins();
    }
}

function initFilters() {
    const filterSelects = document.querySelectorAll('.filter-group select');
    filterSelects.forEach(select => {
        select.addEventListener('change', function() {
            applyFilters();
        });
    });
}

function applyFilters() {
    const weaponFilter = document.querySelector('select[name="weapon"]')?.value || '';
    const rarityFilter = document.querySelector('select[name="rarity"]')?.value || '';

    const skinCards = document.querySelectorAll('.card');

    skinCards.forEach(card => {
        let show = true;

        if (weaponFilter) {
            const weapon = card.querySelector('p')?.textContent || '';
            if (!weapon.includes(weaponFilter)) show = false;
        }

        if (rarityFilter) {
            const rarity = card.querySelector('.card-rarity')?.textContent || '';
            if (!rarity.includes(rarityFilter)) show = false;
        }

        card.style.display = show ? 'block' : 'none';
    });
}

// ============================================
// ФУНКЦИИ ДЛЯ КОРЗИНЫ И ПОКУПОК
// ============================================

let cart = JSON.parse(localStorage.getItem('cs2_cart')) || [];

function addToCart(skinId, skinName, skinPrice) {
    const existingItem = cart.find(item => item.id === skinId);

    if (existingItem) {
        showNotification('Этот скин уже в корзине!', 'warning');
        return;
    }

    cart.push({
        id: skinId,
        name: skinName,
        price: skinPrice,
        quantity: 1
    });

    localStorage.setItem('cs2_cart', JSON.stringify(cart));
    updateCartCount();
    showNotification(`${skinName} добавлен в корзину!`, 'success');
}

function removeFromCart(skinId) {
    cart = cart.filter(item => item.id !== skinId);
    localStorage.setItem('cs2_cart', JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
    showNotification('Товар удален из корзины', 'info');
}

function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

function updateCartDisplay() {
    const cartContainer = document.querySelector('.cart-items');
    if (!cartContainer) return;

    if (cart.length === 0) {
        cartContainer.innerHTML = '<p>Корзина пуста</p>';
        return;
    }

    let total = 0;
    cartContainer.innerHTML = cart.map(item => {
        total += item.price * item.quantity;
        return `
            <div class="cart-item">
                <span>${item.name}</span>
                <span>$${item.price}</span>
                <button onclick="removeFromCart(${item.id})" class="btn-danger">❌</button>
            </div>
        `;
    }).join('');

    const totalElement = document.querySelector('.cart-total');
    if (totalElement) {
        totalElement.textContent = `Итого: $${total.toFixed(2)}`;
    }
}

// ============================================
// ФУНКЦИИ ДЛЯ ОТЗЫВОВ И РЕЙТИНГОВ
// ============================================

function submitReview() {
    const rating = document.querySelector('select[name="rating"]')?.value;
    const comment = document.querySelector('textarea[name="comment"]')?.value;

    if (!rating || !comment) {
        showNotification('Пожалуйста, заполните все поля', 'error');
        return false;
    }

    if (comment.length < 10) {
        showNotification('Отзыв должен содержать минимум 10 символов', 'error');
        return false;
    }

    showNotification('Спасибо за ваш отзыв!', 'success');
    return true;
}

function updateRatingStars(rating) {
    const stars = document.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

// ============================================
// ФУНКЦИИ ДЛЯ ПРОФИЛЯ И БАЛАНСА
// ============================================

function updateBalance(newBalance) {
    const balanceElement = document.querySelector('.balance');
    if (balanceElement) {
        // Анимация изменения баланса
        balanceElement.style.transform = 'scale(1.1)';
        balanceElement.style.transition = 'transform 0.3s ease';

        // Извлекаем текущий баланс из текста
        const currentBalance = parseFloat(balanceElement.textContent.replace('💰 $', ''));

        // Анимируем изменение
        animateCounter(balanceElement, currentBalance, newBalance, 500);

        setTimeout(() => {
            balanceElement.style.transform = 'scale(1)';
        }, 300);
    }
}

// Функция для пополнения баланса
function depositBalance(amount) {
    if (amount && amount > 0) {
        // Здесь должен быть AJAX запрос к серверу
        showNotification(`Запрос на пополнение на $${amount} отправлен`, 'success');

        // Временно обновляем баланс (для демонстрации)
        const balanceElement = document.querySelector('.balance');
        if (balanceElement) {
            const currentBalance = parseFloat(balanceElement.textContent.replace('💰 $', ''));
            const newBalance = currentBalance + amount;
            balanceElement.textContent = `💰 $${newBalance.toFixed(2)}`;
        }
    }
}

// ============================================
// ФУНКЦИИ ДЛЯ АНИМАЦИЙ
// ============================================

function animateOnScroll() {
    const elements = document.querySelectorAll('.card, .stat-card, .review-card');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '0';
                entry.target.style.transform = 'translateY(20px)';
                entry.target.style.transition = 'opacity 0.6s ease, transform 0.6s ease';

                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, 100);

                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(element => {
        observer.observe(element);
    });
}

// ============================================
// ФУНКЦИИ ДЛЯ УВЕДОМЛЕНИЙ
// ============================================

function showNotification(message, type = 'info') {
    // Создаем элемент уведомления
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div style="
            position: fixed;
            top: 80px;
            right: 20px;
            padding: 1rem;
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : type === 'warning' ? '#ff9800' : '#2196F3'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 9999;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
        ">
            ${message}
        </div>
    `;

    document.body.appendChild(notification);

    // Удаляем уведомление через 3 секунды
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ============================================

function updateLastVisit() {
    const lastVisit = localStorage.getItem('last_visit');
    const now = new Date().toLocaleString();

    if (lastVisit) {
        const visitElement = document.querySelector('.last-visit');
        if (visitElement) {
            visitElement.textContent = `Последний визит: ${lastVisit}`;
        }
    }

    localStorage.setItem('last_visit', now);
}

function initTooltips() {
    const tooltips = document.querySelectorAll('[data-tooltip]');
    tooltips.forEach(element => {
        element.addEventListener('mouseenter', (e) => {
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = element.dataset.tooltip;
            tooltip.style.cssText = `
                position: absolute;
                background: #333;
                color: white;
                padding: 5px 10px;
                border-radius: 5px;
                font-size: 12px;
                z-index: 1000;
                white-space: nowrap;
            `;
            document.body.appendChild(tooltip);

            const rect = element.getBoundingClientRect();
            tooltip.style.top = `${rect.top - 30 + window.scrollY}px`;
            tooltip.style.left = `${rect.left + (rect.width - tooltip.offsetWidth) / 2}px`;

            element.addEventListener('mouseleave', () => tooltip.remove(), { once: true });
        });
    });
}

// Функция для подтверждения действий
function confirmAction(message, url) {
    if (confirm(message)) {
        window.location.href = url;
    }
    return false;
}

// Функция для копирования текста
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Скопировано в буфер обмена!', 'success');
    }).catch(() => {
        showNotification('Не удалось скопировать', 'error');
    });
}

// Функция для форматирования цены
function formatPrice(price) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2
    }).format(price);
}

// ============================================
// ДОБАВЛЯЕМ CSS АНИМАЦИИ
// ============================================

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }

    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    @keyframes pulse {
        0% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.05);
        }
        100% {
            transform: scale(1);
        }
    }

    .cart-count {
        position: absolute;
        top: -8px;
        right: -8px;
        background: #ff6b35;
        color: white;
        border-radius: 50%;
        width: 18px;
        height: 18px;
        font-size: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
    }

    .star {
        cursor: pointer;
        color: #ddd;
        transition: color 0.3s;
    }

    .star.active {
        color: #ffc107;
    }

    .loading {
        animation: pulse 1s infinite;
    }
`;

document.head.appendChild(style);

// Инициализируем счетчик корзины при загрузке
updateCartCount();

// Экспортируем функции в глобальную область видимости
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.clearSearch = clearSearch;
window.filterSkins = filterSkins;
window.submitReview = submitReview;
window.updateBalance = updateBalance;
window.depositBalance = depositBalance;
window.confirmAction = confirmAction;
window.copyToClipboard = copyToClipboard;
window.showNotification = showNotification;

console.log('CS2 Skin Market - JavaScript полностью загружен и готов к работе! 🎮');