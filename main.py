from flask import Flask, render_template, request, redirect, url_for, flash
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-change-this'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///cs2market.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'


# Модели базы данных
class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    balance = db.Column(db.Float, default=0.0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Skin(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    weapon = db.Column(db.String(50), nullable=False)
    rarity = db.Column(db.String(50), nullable=False)
    price = db.Column(db.Float, nullable=False)
    image_url = db.Column(db.String(200))
    seller_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    is_sold = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Review(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    rating = db.Column(db.Integer, nullable=False)
    comment = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship('User', backref='reviews')


@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))


# Маршруты
@app.route('/')
def index():
    recent_skins = Skin.query.filter_by(is_sold=False).order_by(Skin.created_at.desc()).limit(6).all()
    return render_template('index.html', recent_skins=recent_skins)


@app.route('/buy')
def buy():
    weapon_filter = request.args.get('weapon', '')
    rarity_filter = request.args.get('rarity', '')

    query = Skin.query.filter_by(is_sold=False)

    if weapon_filter:
        query = query.filter_by(weapon=weapon_filter)
    if rarity_filter:
        query = query.filter_by(rarity=rarity_filter)

    skins = query.order_by(Skin.created_at.desc()).all()

    weapons = db.session.query(Skin.weapon).distinct().all()
    rarities = db.session.query(Skin.rarity).distinct().all()

    return render_template('buy.html', skins=skins, weapons=weapons, rarities=rarities)


@app.route('/skin/<int:skin_id>')
def skin_detail(skin_id):
    skin = Skin.query.get_or_404(skin_id)
    return render_template('skin_detail.html', skin=skin)


@app.route('/sell', methods=['GET', 'POST'])
@login_required
def sell():
    if request.method == 'POST':
        name = request.form['name']
        weapon = request.form['weapon']
        rarity = request.form['rarity']
        price = float(request.form['price'])
        image_url = request.form['image_url']

        skin = Skin(
            name=name,
            weapon=weapon,
            rarity=rarity,
            price=price,
            image_url=image_url,
            seller_id=current_user.id
        )

        db.session.add(skin)
        db.session.commit()

        flash('Скин успешно выставлен на продажу!', 'success')
        return redirect(url_for('buy'))

    return render_template('sell.html')


@app.route('/buy_skin/<int:skin_id>', methods=['POST'])
@login_required
def buy_skin(skin_id):
    skin = Skin.query.get_or_404(skin_id)

    if current_user.balance >= skin.price:
        current_user.balance -= skin.price
        skin.is_sold = True

        # Добавляем деньги продавцу
        seller = User.query.get(skin.seller_id)
        if seller:
            seller.balance += skin.price

        db.session.commit()
        flash(f'Вы купили {skin.name} за ${skin.price}!', 'success')
    else:
        flash('Недостаточно средств на балансе!', 'danger')

    return redirect(url_for('buy'))


@app.route('/reviews', methods=['GET', 'POST'])
def reviews():
    if request.method == 'POST' and current_user.is_authenticated:
        rating = int(request.form['rating'])
        comment = request.form['comment']

        review = Review(
            user_id=current_user.id,
            rating=rating,
            comment=comment
        )

        db.session.add(review)
        db.session.commit()

        flash('Спасибо за ваш отзыв!', 'success')
        return redirect(url_for('reviews'))

    all_reviews = Review.query.order_by(Review.created_at.desc()).all()
    avg_rating = db.session.query(db.func.avg(Review.rating)).scalar() or 0

    return render_template('reviews.html', reviews=all_reviews, avg_rating=avg_rating)


@app.route('/about')
def about():
    return render_template('about.html')


@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']

        user = User.query.filter_by(username=username).first()

        if user and check_password_hash(user.password, password):
            login_user(user)
            flash('Успешный вход в систему!', 'success')
            return redirect(url_for('index'))
        else:
            flash('Неверное имя пользователя или пароль', 'danger')

    return render_template('login.html')


@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username = request.form['username']
        email = request.form['email']
        password = request.form['password']

        existing_user = User.query.filter_by(username=username).first()
        if existing_user:
            flash('Имя пользователя уже существует', 'danger')
            return redirect(url_for('register'))

        hashed_password = generate_password_hash(password, method='pbkdf2:sha256')

        user = User(
            username=username,
            email=email,
            password=hashed_password,
            balance=100.0  # Бонус новым пользователям
        )

        db.session.add(user)
        db.session.commit()

        login_user(user)
        flash('Регистрация успешна! Вы получили $100 бонуса!', 'success')
        return redirect(url_for('index'))

    return render_template('register.html')


@app.route('/logout')
@login_required
def logout():
    logout_user()
    flash('Вы вышли из системы', 'info')
    return redirect(url_for('index'))


@app.route('/profile')
@login_required
def profile():
    user_skins = Skin.query.filter_by(seller_id=current_user.id, is_sold=False).all()
    purchased_skins = Skin.query.filter_by(seller_id=current_user.id, is_sold=True).all()
    return render_template('profile.html', user_skins=user_skins, purchased_skins=purchased_skins)


# Создание базы данных
with app.app_context():
    db.create_all()

    # Добавляем тестовые скины если база пуста
    if Skin.query.count() == 0:
        test_skins = [
            Skin(name="Dragon Lore", weapon="AWP", rarity="Covert", price=1500.00,
                 image_url="https://via.placeholder.com/300x200?text=AWP+Dragon+Lore", seller_id=1),
            Skin(name="Fire Serpent", weapon="AK-47", rarity="Covert", price=800.00,
                 image_url="https://via.placeholder.com/300x200?text=AK-47+Fire+Serpent", seller_id=1),
            Skin(name="Howl", weapon="M4A4", rarity="Covert", price=1200.00,
                 image_url="https://via.placeholder.com/300x200?text=M4A4+Howl", seller_id=1),
            Skin(name="Knight", weapon="M4A1-S", rarity="Covert", price=600.00,
                 image_url="https://via.placeholder.com/300x200?text=M4A1-S+Knight", seller_id=1),
            Skin(name="Medusa", weapon="AWP", rarity="Covert", price=900.00,
                 image_url="https://via.placeholder.com/300x200?text=AWP+Medusa", seller_id=1),
            Skin(name="Printstream", weapon="Desert Eagle", rarity="Classified", price=150.00,
                 image_url="https://via.placeholder.com/300x200?text=Deagle+Printstream", seller_id=1),
        ]

        for skin in test_skins:
            db.session.add(skin)

        db.session.commit()

if __name__ == '__main__':
    app.run(debug=True)