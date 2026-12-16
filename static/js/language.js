// Переводит весь интерфейс и хранит выбранный язык между страницами.
const LANGUAGE_KEY = "sravniauto-language";
const languageSelect = document.querySelector("#language");

const TEXT = {
  en: {
    "Язык сайта":"Site language", "Главная":"Home", "Каталог":"Catalog", "Сравнение":"Compare", "Контакты":"Contacts", "Кабинет":"Account",
    "Автомобили с пробегом":"Used cars", "Автомобили с пробегом — SravniAuto":"Used cars — SravniAuto", "SravniAuto — автомобили с пробегом.":"SravniAuto — used cars.",
    "Автомобили с пробегом: найдите свой по бюджету, году и пробегу":"Find a used car by budget, year and mileage",
    "В каталоге ":"Browse ", " проверенных машин. Отфильтруйте по цене, сравните две-три модели в одной таблице и выберите подходящую.":" inspected cars. Filter by price and compare up to three models side by side.",
    "Открыть каталог":"Browse cars", "Свежие поступления":"Recently added", "Как выбрать автомобиль":"How to choose a car",
    "Задайте максимальный бюджет, минимальный год и допустимый пробег в каталоге.":"Set your maximum budget, minimum model year and mileage in the catalog.",
    "Добавьте понравившиеся модели в сравнение.":"Add cars you like to the comparison.", "Войдите в кабинет и запишитесь на осмотр.":"Sign in to your account and book an inspection.",
    "Каталог автомобилей":"Car catalog", "Каталог автомобилей — SravniAuto":"Car catalog — SravniAuto", "Фильтр и сортировка":"Filter and sort",
    "Бюджет до, ₽":"Budget up to, $", "Бюджет до, $":"Budget up to, $", "Год выпуска от":"Year from", "Пробег до, км":"Mileage up to, km",
    "Сортировка":"Sort by", "По цене":"Price", "По году":"Year", "По пробегу":"Mileage", "Показать":"Apply", "Сбросить":"Reset",
    "Открыть сравнение":"Open comparison", "Найдено автомобилей: ":"Cars found: ", "По таким условиям ничего не нашлось. Измените фильтр или нажмите «Сбросить».":"No cars match these filters. Change the filters or press “Reset”.",
    "В сравнение":"Add to compare", "Убрать из сравнения":"Remove from comparison", "В сравнении: ":"In comparison: ", " из ":" of ",
    "Можно сравнить не больше трёх моделей. Сначала уберите одну.":"You can compare up to three cars. Remove one first.", "Открыть сравнение":"Open comparison",
    "Сравнение автомобилей":"Car comparison", "Сравнение автомобилей — SravniAuto":"Car comparison — SravniAuto", "Параметр":"Feature",
    "Сравнение характеристик":"Compare specifications", "Добавить модель в сравнение":"Add a car to compare", "Добавить":"Add",
    "Выбрать другие модели в каталоге":"Choose other cars in the catalog", "Убрать":"Remove", "Цена":"Price", "Год выпуска":"Year",
    "Пробег":"Mileage", "Кузов":"Body type", "Двигатель":"Engine", "Топливо":"Fuel", "Коробка передач":"Transmission",
    "нет данных":"not available", "Пока ничего не выбрано. Добавьте модели ниже или в каталоге.":"No cars selected yet. Add models below or from the catalog.",
    "Выбрана одна модель. Добавьте ещё хотя бы одну, чтобы сравнить.":"One car selected. Add at least one more to compare.",
    "Выбрано две модели. Характеристики расположены в одной таблице.":"Two cars selected. Their specifications are shown side by side.",
    "Выбрано три модели. Характеристики расположены в одной таблице.":"Three cars selected. Their specifications are shown side by side.",
    "Можно сравнить не больше трёх моделей. Уберите одну, чтобы добавить другую.":"You can compare up to three cars. Remove one before adding another.",
    "Контакты — SravniAuto":"Contacts — SravniAuto", "Честный пробег — честная цена.":"Honest mileage, fair price.", "Написать нам":"Contact us",
    "Ваше имя":"Your name", "Электронная почта":"Email address", "Сообщение":"Message", "Отправить сообщение":"Send message",
    "Как нас найти":"Find us", "Режим работы":"Opening hours", "Санкт-Петербург, 1-я Красноармейская улица, д. 1/21":"1/21 1st Krasnoarmeyskaya Street, St. Petersburg",
    "Ежедневно с 8:00 до 22:00.":"Every day, 8:00 AM–10:00 PM.", "Частые вопросы":"Frequently asked questions",
    "Нужно ли записываться на осмотр?":"Do I need to book an inspection?", "Можно ли сравнить несколько машин?":"Can I compare several cars?",
    "Как узнать цену в долларах или евро?":"How can I see prices in dollars or euros?",
    "Можно приехать в любой день с 8:00 до 22:00. Если позвонить заранее, мы забронируем Вам место на удобное Вам время.":"You can visit any day from 8:00 AM to 10:00 PM. Call ahead and we will reserve a convenient time.",
    "Да. На странице «Сравнение» характеристики трёх моделей собраны в одной таблице.":"Yes. The Compare page shows specifications for up to three cars in one table.",
    "В каталоге и на странице автомобиля выберите валюту. Цена пересчитывается по курсу Центробанка РФ.":"Prices are converted using the exchange rate from the Bank of Russia.",
    "Выберите язык сайта — цены автоматически покажутся в соответствующей валюте по курсу Центробанка РФ.":"Choose the site language to see prices in the matching currency, converted at the Bank of Russia exchange rate.",
    "Вход — SravniAuto":"Sign in — SravniAuto", "Регистрация — SravniAuto":"Create account — SravniAuto", "Личный кабинет":"My account", "Личный кабинет — SravniAuto":"My account — SravniAuto",
    "Вход":"Sign in", "Регистрация":"Create account", "Имя":"Name", "Пароль":"Password", "Зарегистрироваться":"Create account", "Войти":"Sign in",
    "Уже есть аккаунт?":"Already have an account?", "Нет аккаунта?":"Don't have an account?", "Профиль":"Profile", "Почта:":"Email:", "Выйти":"Sign out",
    "Мои записи на осмотр":"My inspection bookings", "Записи на осмотр":"Inspection bookings", "Дата":"Date", "Автомобиль":"Car", "Комментарий":"Comment", "Действие":"Action", "Отменить":"Cancel",
    "Записей пока нет. Выберите автомобиль в ":"No bookings yet. Choose a car from the ", " и запишитесь на осмотр.":" and book an inspection.",
    "Характеристики":"Specifications", "Описание":"Description", "Перейти к сравнению":"Compare cars", "Вернуться в каталог":"Back to catalog", "Запись на осмотр":"Book an inspection",
    "Дата осмотра":"Inspection date", "Комментарий (необязательно)":"Comment (optional)", "Записаться":"Book inspection", "Вы записаны на осмотр. Запись есть в ":"Your inspection is booked. You can find it in your ", "кабинете":"account",
    "Чтобы записаться на осмотр, ":"To book an inspection, ", " или ":" or ", "зарегистрируйтесь":"create an account",
    "лифтбек":"liftback", "седан":"sedan", "кроссовер":"crossover", "бензин":"petrol", "дизель":"diesel", "механика":"manual", "автомат":"automatic", "вариатор":"CVT", "робот DSG":"DSG automatic", "км":"km",
    "белый":"white", "чёрный":"black", "серебристый":"silver", "серый":"gray", "коричневый":"brown", "тёмно-синий":"dark blue",
    "Введите имя — не меньше 2 символов.":"Enter a name with at least 2 characters.", "Введите электронную почту.":"Enter your email address.", "Почта должна выглядеть так: name@example.ru":"Enter a valid email, such as name@example.com.",
    "Напишите сообщение — не меньше 10 символов.":"Write a message with at least 10 characters.", "Бюджет — число больше нуля.":"Budget must be a number greater than zero.", "Год выпуска — число от 1980 до 2026.":"Year must be between 1980 and 2026.", "Пробег — число от 0 до 1 000 000 км.":"Mileage must be between 0 and 1,000,000 km.", "Введите число.":"Enter a number.",
    "Спасибо, ":"Thank you, ", "! Сообщение принято.":"! Your message has been received.", "Неверная почта или пароль":"Incorrect email or password", "Нужно войти в аккаунт":"Please sign in to your account", "Автомобиль не найден":"Car not found", "Запись не найдена":"Booking not found", "Выберите дату осмотра":"Choose an inspection date", "Дата не может быть в прошлом":"The date cannot be in the past", "Комментарий: не больше 300 символов":"Comment must be 300 characters or fewer", "каталоге":"catalog", "войдите":"sign in", "Имя: от 2 до 50 символов":"Name must be 2 to 50 characters.", "Введите адрес почты, например name@mail.ru":"Enter a valid email address, such as name@example.com.", "Пароль: не короче 8 символов":"Password must be at least 8 characters.", "Пароль слишком длинный":"Password is too long.", "Эта почта уже зарегистрирована":"This email is already registered.", "Нет связи с сервером. Попробуйте позже.":"Could not reach the server. Please try again later.", "Не удалось выполнить запрос. Проверьте данные.":"The request failed. Please check your details.", "Основное меню":"Main navigation", "Хлебные крошки":"Breadcrumbs", "SravniAuto — на главную":"SravniAuto — home"
  },
  fr: {
    "Язык сайта":"Langue du site", "Главная":"Accueil", "Каталог":"Catalogue", "Сравнение":"Comparaison", "Контакты":"Contact", "Кабинет":"Compte",
    "Автомобили с пробегом":"Voitures d’occasion", "Автомобили с пробегом — SravniAuto":"Voitures d’occasion — SravniAuto",
    "Автомобили с пробегом: найдите свой по бюджету, году и пробегу":"Trouvez une voiture d’occasion selon votre budget, l’année et le kilométrage",
    "В каталоге ":"Découvrez ", " проверенных машин. Отфильтруйте по цене, сравните две-три модели в одной таблице и выберите подходящую.":" voitures vérifiées. Filtrez par prix et comparez jusqu’à trois modèles côte à côte.",
    "Открыть каталог":"Voir les voitures", "Свежие поступления":"Nouveautés", "Как выбрать автомобиль":"Comment choisir une voiture",
    "Задайте максимальный бюджет, минимальный год и допустимый пробег в каталоге.":"Définissez votre budget maximal, l’année minimale et le kilométrage souhaité dans le catalogue.",
    "Добавьте понравившиеся модели в сравнение.":"Ajoutez les modèles qui vous intéressent à la comparaison.", "Войдите в кабинет и запишитесь на осмотр.":"Connectez-vous à votre compte et réservez une inspection.",
    "Каталог автомобилей":"Catalogue de voitures", "Каталог автомобилей — SravniAuto":"Catalogue de voitures — SravniAuto", "Фильтр и сортировка":"Filtrer et trier",
    "Бюджет до, ₽":"Budget jusqu’à, €", "Бюджет до, €":"Budget jusqu’à, €", "Год выпуска от":"Année à partir de", "Пробег до, км":"Kilométrage jusqu’à, km",
    "Сортировка":"Trier par", "По цене":"Prix", "По году":"Année", "По пробегу":"Kilométrage", "Показать":"Appliquer", "Сбросить":"Réinitialiser",
    "Открыть сравнение":"Voir la comparaison", "Найдено автомобилей: ":"Voitures trouvées : ", "По таким условиям ничего не нашлось. Измените фильтр или нажмите «Сбросить».":"Aucune voiture ne correspond. Modifiez les filtres ou cliquez sur « Réinitialiser ».",
    "В сравнение":"Comparer", "Убрать из сравнения":"Retirer de la comparaison", "В сравнении: ":"En comparaison : ", " из ":" sur ",
    "Можно сравнить не больше трёх моделей. Сначала уберите одну.":"Vous pouvez comparer trois voitures au maximum. Retirez-en une d’abord.",
    "Сравнение автомобилей":"Comparaison de voitures", "Сравнение автомобилей — SravniAuto":"Comparaison de voitures — SravniAuto", "Параметр":"Caractéristique",
    "Сравнение характеристик":"Comparer les caractéristiques", "Добавить модель в сравнение":"Ajouter une voiture à comparer", "Добавить":"Ajouter",
    "Выбрать другие модели в каталоге":"Choisir d’autres voitures dans le catalogue", "Убрать":"Retirer", "Цена":"Prix", "Год выпуска":"Année",
    "Пробег":"Kilométrage", "Кузов":"Carrosserie", "Двигатель":"Moteur", "Топливо":"Carburant", "Коробка передач":"Boîte de vitesses", "нет данных":"indisponible",
    "Пока ничего не выбрано. Добавьте модели ниже или в каталоге.":"Aucune voiture sélectionnée. Ajoutez des modèles ci-dessous ou depuis le catalogue.",
    "Выбрана одна модель. Добавьте ещё хотя бы одну, чтобы сравнить.":"Une voiture sélectionnée. Ajoutez-en au moins une autre pour comparer.",
    "Выбрано две модели. Характеристики расположены в одной таблице.":"Deux voitures sélectionnées. Leurs caractéristiques sont affichées côte à côte.",
    "Выбрано три модели. Характеристики расположены в одной таблице.":"Trois voitures sélectionnées. Leurs caractéristiques sont affichées côte à côte.",
    "Можно сравнить не больше трёх моделей. Уберите одну, чтобы добавить другую.":"Vous pouvez comparer trois voitures au maximum. Retirez-en une avant d’en ajouter une autre.",
    "Контакты — SravniAuto":"Contact — SravniAuto", "Честный пробег — честная цена.":"Kilométrage honnête, prix juste.", "Написать нам":"Écrivez-nous",
    "Ваше имя":"Votre nom", "Электронная почта":"Adresse e-mail", "Сообщение":"Message", "Отправить сообщение":"Envoyer le message",
    "Как нас найти":"Nous trouver", "Режим работы":"Horaires", "Санкт-Петербург, 1-я Красноармейская улица, д. 1/21":"1/21, rue Krasnoarmeyskaya, Saint-Pétersbourg",
    "Ежедневно с 8:00 до 22:00.":"Tous les jours, de 8 h à 22 h.", "Частые вопросы":"Questions fréquentes",
    "Нужно ли записываться на осмотр?":"Faut-il réserver une inspection ?", "Можно ли сравнить несколько машин?":"Puis-je comparer plusieurs voitures ?",
    "Как узнать цену в долларах или евро?":"Comment afficher les prix en dollars ou en euros ?",
    "Можно приехать в любой день с 8:00 до 22:00. Если позвонить заранее, мы забронируем Вам место на удобное Вам время.":"Vous pouvez venir tous les jours de 8 h à 22 h. Appelez à l’avance pour réserver un créneau pratique.",
    "Да. На странице «Сравнение» характеристики трёх моделей собраны в одной таблице.":"Oui. La page Comparaison réunit les caractéristiques de trois modèles dans un tableau.",
    "В каталоге и на странице автомобиля выберите валюту. Цена пересчитывается по курсу Центробанка РФ.":"Les prix sont convertis selon le taux de change de la Banque de Russie.",
    "Выберите язык сайта — цены автоматически покажутся в соответствующей валюте по курсу Центробанка РФ.":"Choisissez la langue du site pour afficher les prix dans la devise correspondante, convertis selon le taux de la Banque de Russie.",
    "Вход — SravniAuto":"Connexion — SravniAuto", "Регистрация — SravniAuto":"Inscription — SravniAuto", "Личный кабинет":"Mon compte", "Личный кабинет — SravniAuto":"Mon compte — SravniAuto",
    "Вход":"Connexion", "Регистрация":"Inscription", "Имя":"Nom", "Пароль":"Mot de passe", "Зарегистрироваться":"Créer un compte", "Войти":"Se connecter",
    "Уже есть аккаунт?":"Vous avez déjà un compte ?", "Нет аккаунта?":"Pas encore de compte ?", "Профиль":"Profil", "Почта:":"E-mail :", "Выйти":"Déconnexion",
    "Мои записи на осмотр":"Mes rendez-vous d’inspection", "Записи на осмотр":"Rendez-vous d’inspection", "Дата":"Date", "Автомобиль":"Voiture", "Комментарий":"Commentaire", "Действие":"Action", "Отменить":"Annuler",
    "Записей пока нет. Выберите автомобиль в ":"Aucun rendez-vous. Choisissez une voiture dans le ", " и запишитесь на осмотр.":" et réservez une inspection.",
    "Характеристики":"Caractéristiques", "Описание":"Description", "Перейти к сравнению":"Comparer les voitures", "Вернуться в каталог":"Retour au catalogue", "Запись на осмотр":"Réserver une inspection", "SravniAuto — автомобили с пробегом.":"SravniAuto — voitures d’occasion.",
    "Дата осмотра":"Date de l’inspection", "Комментарий (необязательно)":"Commentaire (facultatif)", "Записаться":"Réserver", "Вы записаны на осмотр. Запись есть в ":"Votre inspection est réservée. Retrouvez-la dans votre ", "кабинете":"compte",
    "Чтобы записаться на осмотр, ":"Pour réserver une inspection, ", " или ":" ou ", "зарегистрируйтесь":"créez un compte",
    "лифтбек":"berline à hayon", "седан":"berline", "кроссовер":"SUV", "бензин":"essence", "дизель":"diesel", "механика":"manuelle", "автомат":"automatique", "вариатор":"CVT", "робот DSG":"boîte DSG", "км":"km",
    "белый":"blanc", "чёрный":"noir", "серебристый":"argenté", "серый":"gris", "коричневый":"marron", "тёмно-синий":"bleu foncé",
    "Введите имя — не меньше 2 символов.":"Saisissez un nom d’au moins 2 caractères.", "Введите электронную почту.":"Saisissez votre adresse e-mail.", "Почта должна выглядеть так: name@example.ru":"Saisissez une adresse e-mail valide, par exemple nom@exemple.fr.",
    "Напишите сообщение — не меньше 10 символов.":"Écrivez un message d’au moins 10 caractères.", "Бюджет — число больше нуля.":"Le budget doit être un nombre supérieur à zéro.", "Год выпуска — число от 1980 до 2026.":"L’année doit être comprise entre 1980 et 2026.", "Пробег — число от 0 до 1 000 000 км.":"Le kilométrage doit être compris entre 0 et 1 000 000 km.", "Введите число.":"Saisissez un nombre.",
    "Спасибо, ":"Merci, ", "! Сообщение принято.":" ! Votre message a bien été reçu.", "Неверная почта или пароль":"Adresse e-mail ou mot de passe incorrect", "Нужно войти в аккаунт":"Veuillez vous connecter", "Автомобиль не найден":"Voiture introuvable", "Запись не найдена":"Rendez-vous introuvable", "Выберите дату осмотра":"Choisissez une date d’inspection", "Дата не может быть в прошлом":"La date ne peut pas être passée", "Комментарий: не больше 300 символов":"Le commentaire ne doit pas dépasser 300 caractères", "каталоге":"catalogue", "войдите":"connectez-vous", "Имя: от 2 до 50 символов":"Le nom doit contenir entre 2 et 50 caractères.", "Введите адрес почты, например name@mail.ru":"Saisissez une adresse e-mail valide, par exemple nom@exemple.fr.", "Пароль: не короче 8 символов":"Le mot de passe doit contenir au moins 8 caractères.", "Пароль слишком длинный":"Le mot de passe est trop long.", "Эта почта уже зарегистрирована":"Cette adresse e-mail est déjà enregistrée.", "Нет связи с сервером. Попробуйте позже.":"Impossible de joindre le serveur. Réessayez plus tard.", "Не удалось выполнить запрос. Проверьте данные.":"La requête a échoué. Vérifiez vos informations.", "Основное меню":"Navigation principale", "Хлебные крошки":"Fil d’Ariane", "SravniAuto — на главную":"SravniAuto — accueil"
  }
};

Object.assign(TEXT.en, {
  "Skoda Octavia 2017 года в отличном состоянии. По кузову не гнилая, пороги целые, дно не варилось. Один владелец по ПТС. Стоит саббуфер и усилок. Торг у капота.":"Skoda Octavia 2017 in excellent condition. No body rust, intact sills and an unwelded floor. One registered owner. Subwoofer and amplifier installed. Price negotiable in person.",
  "Camry 2019 года. Минимальный пробег. Не прошла обкатку еще!!! До сотни 5.6c.":"2019 Camry with very low mileage. Still barely run in! 0–100 km/h in 5.6 seconds.",
  "Кузов без следов коррозии, один владелец по ПТС. Установлена доп. аудиосистема.":"No rust on the body; one owner listed in the vehicle documents. An upgraded audio system is installed.",
  "Небольшой пробег для своего возраста. Динамика до сотни около 5,6 секунды.":"Low mileage for its age. Acceleration to 100 km/h takes about 5.6 seconds.",
  "Городской седан в аккуратном состоянии, обслуживался по регламенту.":"A tidy city sedan, serviced according to schedule.",
  "Недорогой вариант для ежедневных поездок. Механическая коробка передач.":"An affordable option for everyday driving, with a manual transmission.",
  "Компактный седан с экономичным двигателем, салон без потёртостей.":"A compact sedan with an economical engine and an unmarked interior.",
  "Просторный седан с хорошей шумоизоляцией, пробег соответствует возрасту.":"A spacious sedan with good sound insulation. The mileage is consistent with its age.",
  "Кроссовер с высоким клиренсом, подходит для плохих дорог.":"A crossover with high ground clearance, suitable for rough roads.",
  "Свежий автомобиль с небольшим пробегом и документами на обслуживание.":"A recent model with low mileage and service records.",
  "Удобный городской кроссовер с вариатором, обслуживался у дилера.":"A practical city crossover with a CVT, serviced by a dealer.",
  "Экономичный дизельный седан. Большой пробег, цена отражает это.":"An economical diesel sedan. It has high mileage, reflected in the price.",
  "Надёжный семейный кроссовер, сервисная книжка на руках.":"A dependable family crossover with a service book.",
  "Просторный семиместный кроссовер в хорошем состоянии.":"A spacious seven-seat crossover in good condition.",
  "Компактный кроссовер для города.":"A compact city crossover.",
  "Просторный кроссовер с богатой комплектацией.":"A spacious crossover with a generous equipment package.",
  "Кроссовер с динамичным двигателем и аккуратным салоном.":"A crossover with a responsive engine and a tidy interior.",
  "1.4 TSI, 150 л.с.":"1.4 TSI, 150 hp", "1.4 TSI, 100 л.с.":"1.4 TSI, 100 hp", "1.4 TSI, 107 л.с.":"1.4 TSI, 107 hp", "1.6, 114 л.с.":"1.6, 114 hp", "1.6, 106 л.с.":"1.6, 106 hp", "2.5, 181 л.с.":"2.5, 181 hp", "2.0, 150 л.с.":"2.0, 150 hp", "2.0, 144 л.с.":"2.0, 144 hp", "2.0 дизель, 184 л.с.":"2.0 diesel, 184 hp", "2.0, 146 л.с.":"2.0, 146 hp", "1.4 TSI, 125 л.с.":"1.4 TSI, 125 hp", "1.6, 121 л.с.":"1.6, 121 hp"
});
Object.assign(TEXT.fr, {
  "Skoda Octavia 2017 года в отличном состоянии. По кузову не гнилая, пороги целые, дно не варилось. Один владелец по ПТС. Стоит саббуфер и усилок. Торг у капота.":"Skoda Octavia 2017 en excellent état. Carrosserie sans rouille, bas de caisse intacts et plancher jamais soudé. Un seul propriétaire. Caisson de basses et amplificateur installés. Prix à négocier sur place.",
  "Camry 2019 года. Минимальный пробег. Не прошла обкатку еще!!! До сотни 5.6c.":"Camry 2019 avec très faible kilométrage. À peine rodée ! 0 à 100 km/h en 5,6 secondes.",
  "Кузов без следов коррозии, один владелец по ПТС. Установлена доп. аудиосистема.":"Carrosserie sans corrosion ; un seul propriétaire indiqué sur les papiers. Système audio amélioré.",
  "Небольшой пробег для своего возраста. Динамика до сотни около 5,6 секунды.":"Faible kilométrage pour son âge. Le 0 à 100 km/h est annoncé autour de 5,6 secondes.",
  "Городской седан в аккуратном состоянии, обслуживался по регламенту.":"Berline urbaine bien entretenue, révisions effectuées selon le programme prévu.",
  "Недорогой вариант для ежедневных поездок. Механическая коробка передач.":"Une option abordable pour les trajets quotidiens, avec boîte manuelle.",
  "Компактный седан с экономичным двигателем, салон без потёртостей.":"Berline compacte avec moteur économique et intérieur sans usure visible.",
  "Просторный седан с хорошей шумоизоляцией, пробег соответствует возрасту.":"Berline spacieuse et bien insonorisée. Le kilométrage correspond à son âge.",
  "Кроссовер с высоким клиренсом, подходит для плохих дорог.":"SUV avec une garde au sol élevée, adapté aux routes difficiles.",
  "Свежий автомобиль с небольшим пробегом и документами на обслуживание.":"Modèle récent avec faible kilométrage et historique d’entretien.",
  "Удобный городской кроссовер с вариатором, обслуживался у дилера.":"SUV urbain pratique avec boîte CVT, entretenu chez un concessionnaire.",
  "Экономичный дизельный седан. Большой пробег, цена отражает это.":"Berline diesel économique. Le kilométrage élevé est pris en compte dans le prix.",
  "Надёжный семейный кроссовер, сервисная книжка на руках.":"SUV familial fiable, carnet d’entretien disponible.",
  "Просторный семиместный кроссовер в хорошем состоянии.":"SUV spacieux de sept places en bon état.",
  "Компактный кроссовер для города.":"SUV compact pour la ville.",
  "Просторный кроссовер с богатой комплектацией.":"SUV spacieux avec de nombreux équipements.",
  "Кроссовер с динамичным двигателем и аккуратным салоном.":"SUV avec moteur dynamique et intérieur soigné.",
  "1.4 TSI, 150 л.с.":"1.4 TSI, 150 ch", "1.4 TSI, 100 л.с.":"1.4 TSI, 100 ch", "1.4 TSI, 107 л.с.":"1.4 TSI, 107 ch", "1.6, 114 л.с.":"1.6, 114 ch", "1.6, 106 л.с.":"1.6, 106 ch", "2.5, 181 л.с.":"2.5, 181 ch", "2.0, 150 л.с.":"2.0, 150 ch", "2.0, 144 л.с.":"2.0, 144 ch", "2.0 дизель, 184 л.с.":"2.0 diesel, 184 ch", "2.0, 146 л.с.":"2.0, 146 ch", "1.4 TSI, 125 л.с.":"1.4 TSI, 125 ch", "1.6, 121 л.с.":"1.6, 121 ch"
});

// Тексты форм и кабинета. Введённые пользователем сообщения не переводятся.
Object.assign(TEXT.en, {
  "Название автомобиля": "Car name", "Найдено автомобилей:": "Cars found:",
  "Очистить сравнение": "Clear comparison", "Дата осмотра (МСК)": "Inspection date (Moscow time)",
  "Телефон": "Phone", "Статус": "Status", "Новая": "New", "Отменена": "Cancelled",
  "Введите телефон в формате +7 (999) 123-45-67": "Enter a phone number, e.g. +7 (999) 123-45-67",
  "Вы уже записаны на осмотр этого автомобиля на эту дату": "You already booked this car for that date.",
  "Имя:": "Name:", "Выйти в этом браузере": "Sign out in this browser",
  "Сменить пароль": "Change password", "Текущий пароль": "Current password",
  "Новый пароль (от 8 символов)": "New password (at least 8 characters)", "Сохранить пароль": "Save password",
  "После смены пароля потребуется войти заново на всех устройствах.": "Changing your password signs you out on all devices.",
  "Неверный текущий пароль": "Incorrect current password",
  "Новый пароль должен отличаться от текущего": "Choose a password different from your current one.",
  "Войдите заново": "Please sign in again", "Пароль изменён. Войдите с новым паролем.": "Password changed. Sign in with your new password.",
  "Мои обращения": "My messages", "Обращений пока нет.": "No messages yet.",
  "Чтобы видеть обращение в кабинете, войдите до отправки.": "Sign in before sending to see this message in your account.",
  "Сообщение принято.": "Message received.", "Сообщение должно содержать от 10 до 2000 символов": "Write between 10 and 2,000 characters.",
  "Цвет": "Color", "л.с.": "hp"
});
Object.assign(TEXT.fr, {
  "Название автомобиля": "Nom du véhicule", "Найдено автомобилей:": "Voitures trouvées :",
  "Очистить сравнение": "Effacer la comparaison", "Дата осмотра (МСК)": "Date de visite (heure de Moscou)",
  "Телефон": "Téléphone", "Статус": "Statut", "Новая": "Nouvelle", "Отменена": "Annulée",
  "Введите телефон в формате +7 (999) 123-45-67": "Saisissez un numéro, par exemple +7 (999) 123-45-67",
  "Вы уже записаны на осмотр этого автомобиля на эту дату": "Vous avez déjà réservé cette voiture pour cette date.",
  "Имя:": "Nom :", "Выйти в этом браузере": "Se déconnecter sur ce navigateur",
  "Сменить пароль": "Changer le mot de passe", "Текущий пароль": "Mot de passe actuel",
  "Новый пароль (от 8 символов)": "Nouveau mot de passe (8 caractères minimum)", "Сохранить пароль": "Enregistrer le mot de passe",
  "После смены пароля потребуется войти заново на всех устройствах.": "Vous devrez vous reconnecter sur tous vos appareils.",
  "Неверный текущий пароль": "Mot de passe actuel incorrect",
  "Новый пароль должен отличаться от текущего": "Choisissez un mot de passe différent du précédent.",
  "Войдите заново": "Veuillez vous reconnecter", "Пароль изменён. Войдите с новым паролем.": "Mot de passe modifié. Connectez-vous avec le nouveau mot de passe.",
  "Мои обращения": "Mes messages", "Обращений пока нет.": "Aucun message pour le moment.",
  "Чтобы видеть обращение в кабинете, войдите до отправки.": "Connectez-vous avant l’envoi pour retrouver le message dans votre compte.",
  "Сообщение принято.": "Message reçu.", "Сообщение должно содержать от 10 до 2000 символов": "Écrivez entre 10 et 2 000 caractères.",
  "Цвет": "Couleur", "л.с.": "ch"
});

const languages = {
  ru: { name: "Русский", locale: "ru-RU", currency: "RUB" },
  en: { name: "English", locale: "en-US", currency: "USD" },
  fr: { name: "Français", locale: "fr-FR", currency: "EUR" },
};
let currentLanguage = "ru";
const originalText = new WeakMap();
const lastRenderedText = new WeakMap();
const originalAttributes = new WeakMap();
const lastRenderedAttributes = new WeakMap();
const ownTextUpdates = new WeakSet();

function readSavedLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    return Object.hasOwn(languages, saved) ? saved : "ru";
  } catch (error) { return "ru"; }
}

function saveLanguage(code) {
  try { localStorage.setItem(LANGUAGE_KEY, code); } catch (error) { /* storage may be unavailable */ }
}

function getLocale() { return languages ? languages[currentLanguage].locale : "ru-RU"; }

function translate(value, lang) {
  if (!value || lang === "ru") return value;
  const leading = value.match(/^\s*/)[0];
  const trailing = value.match(/\s*$/)[0];
  const text = value.trim();
  const dict = TEXT[lang] || {};
  if (Object.hasOwn(dict, text)) return leading + dict[text] + trailing;
  if (Object.hasOwn(dict, value)) return dict[value];
  const heroMatch = text.match(/^В каталоге\s+(\d+) проверенных машин\. Отфильтруйте по цене, сравните две-три модели в одной таблице и выберите подходящую\.$/);
  if (heroMatch) return leading + (lang === "en" ? `Browse ${heroMatch[1]} inspected cars. Filter by price and compare up to three models side by side.` : `Découvrez ${heroMatch[1]} voitures vérifiées. Filtrez par prix et comparez jusqu’à trois modèles côte à côte.`) + trailing;
  const imageMatch = text.match(/^(.+) (\d{4}) года, (.+) (.+)$/);
  if (imageMatch) {
    const color = dict[imageMatch[3]] || imageMatch[3];
    const body = dict[imageMatch[4]] || imageMatch[4];
    return leading + `${imageMatch[1]} ${imageMatch[2]}, ${color} ${body}` + trailing;
  }
  if (text.endsWith(" — SravniAuto")) {
    const title = text.slice(0, -" — SravniAuto".length);
    if (dict[title]) return leading + dict[title] + " — SravniAuto" + trailing;
  }
  if (/^Убрать .+ из сравнения$/.test(text)) return lang === "en" ? leading + text.replace(/^Убрать /, "Remove ").replace(" из сравнения", " from comparison") + trailing : leading + text.replace(/^Убрать /, "Retirer ").replace(" из сравнения", " de la comparaison") + trailing;
  if (/^Добавить .+ в сравнение$/.test(text)) return lang === "en" ? leading + text.replace(/^Добавить /, "Add ").replace(" в сравнение", " to comparison") + trailing : leading + text.replace(/^Добавить /, "Ajouter ").replace(" в сравнение", " à la comparaison") + trailing;
  if (/^Найдено автомобилей: \d+$/.test(text)) return leading + (lang === "en" ? "Cars found: " : "Voitures trouvées : ") + text.match(/\d+$/)[0] + trailing;
  if (/^В сравнении: \d+ из \d+\.$/.test(text)) return leading + (lang === "en" ? text.replace("В сравнении: ", "In comparison: ").replace(" из ", " of ") : text.replace("В сравнении: ", "En comparaison : ").replace(" из ", " sur ")) + trailing;
  if (/^Спасибо, .+! Сообщение принято\.$/.test(text)) {
    const name = text.slice("Спасибо, ".length, -"! Сообщение принято.".length);
    return leading + (lang === "en" ? `Thank you, ${name}! Your message has been received.` : `Merci, ${name} ! Votre message a bien été reçu.`) + trailing;
  }
  const pieces = ["робот DSG", "кроссовер", "лифтбек", "серебристый", "тёмно-синий", "коричневый", "вариатор", "механика", "автомат", "бензин", "дизель", "чёрный", "белый", "серый", "седан", "км", "л.с."];
  let result = text;
  pieces.sort((a, b) => b.length - a.length).forEach((piece) => {
    if (dict[piece] && result.includes(piece)) result = result.split(piece).join(dict[piece]);
  });
  if (result !== text) return leading + result + trailing;
  return value;
}

function sourceForText(node) {
  if (originalText.has(node)) {
    const saved = originalText.get(node);
    if (node.data === lastRenderedText.get(node)) return saved;
    // If another script changed a translated node, recover a known source phrase first.
    for (const dictionary of Object.values(TEXT)) {
      const reversed = Object.entries(dictionary).find(([, value]) => value === node.data.trim());
      if (reversed) { originalText.set(node, reversed[0]); return reversed[0]; }
    }
  }
  originalText.set(node, node.data);
  return node.data;
}

function translateTextNode(node) {
  if (node.parentElement?.closest('[translate="no"]')) return;
  const source = sourceForText(node);
  const translated = translate(source, currentLanguage);
  lastRenderedText.set(node, translated);
  if (node.data !== translated) {
    ownTextUpdates.add(node);
    node.data = translated;
  }
}

function applyLanguage(root = document) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) translateTextNode(node);
  if (root.nodeType === Node.ELEMENT_NODE) translateElementAttributes(root);
  root.querySelectorAll?.("*").forEach(translateElementAttributes);
  document.documentElement.lang = currentLanguage;
  const title = document.querySelector("title");
  if (title) translateTextNode(title.firstChild);
}

function translateElementAttributes(element) {
  ["alt", "title", "aria-label", "placeholder"].forEach((attribute) => {
    if (!element.hasAttribute(attribute)) return;
    let saved = originalAttributes.get(element);
    let rendered = lastRenderedAttributes.get(element);
    if (!saved) { saved = {}; originalAttributes.set(element, saved); }
    if (!rendered) { rendered = {}; lastRenderedAttributes.set(element, rendered); }
    const current = element.getAttribute(attribute);
    if (saved[attribute] === undefined || current !== rendered[attribute]) {
      let source = current;
      for (const dictionary of Object.values(TEXT)) {
        const reversed = Object.entries(dictionary).find(([, value]) => value === current.trim());
        if (reversed) { source = reversed[0]; break; }
      }
      saved[attribute] = source;
    }
    const translated = translate(saved[attribute], currentLanguage);
    rendered[attribute] = translated;
    if (current !== translated) element.setAttribute(attribute, translated);
  });
}

function applyPageLanguage() {
  applyLanguage();
  document.dispatchEvent(new Event("languagechange"));
}

languageSelect.addEventListener("change", () => {
  currentLanguage = languageSelect.value;
  saveLanguage(currentLanguage);
  applyPageLanguage();
});

const pageObserver = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    if (mutation.type === "characterData") {
      if (ownTextUpdates.has(mutation.target)) ownTextUpdates.delete(mutation.target);
      else translateTextNode(mutation.target);
    } else if (mutation.type === "attributes") {
      translateElementAttributes(mutation.target);
    } else {
      mutation.addedNodes.forEach((added) => {
        if (added.nodeType === Node.TEXT_NODE) translateTextNode(added);
        else if (added.nodeType === Node.ELEMENT_NODE) applyLanguage(added);
      });
    }
  }
});
pageObserver.observe(document.documentElement, {
  subtree: true, childList: true, characterData: true, attributes: true,
  attributeFilter: ["alt", "title", "aria-label", "placeholder"],
});

currentLanguage = readSavedLanguage();
languageSelect.value = currentLanguage;
applyPageLanguage();
