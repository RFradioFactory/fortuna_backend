// Начальное заполнение БД: города, типы грузов, филиалы
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Список городов (из mock-данных фронтенда, дубликаты удалены)
const cities = [
  { id: 'msc', name: 'Москва' },
  { id: 'spb', name: 'Санкт-Петербург' },
  { id: 'nsk', name: 'Новосибирск' },
  { id: 'kgn', name: 'Курган' },
  { id: 'tum', name: 'Тюмень' },
  { id: 'ekb', name: 'Екатеринбург' },
  { id: 'krsk', name: 'Красноярск' },
  { id: 'rst', name: 'Ростов-на-Дону' },
  { id: 'vlg', name: 'Волгоград' },
  { id: 'pnz', name: 'Пенза' },
  { id: 'kzn', name: 'Казань' },
  { id: 'nnv', name: 'Нижний Новгород' },
  { id: 'smr', name: 'Самара' },
  { id: 'omsk', name: 'Омск' },
  { id: 'ceh', name: 'Челябинск' },
  { id: 'ufa', name: 'Уфа' },
  { id: 'vld', name: 'Владивосток' },
  { id: 'irkt', name: 'Иркутск' },
  { id: 'habr', name: 'Хабаровск' },
  { id: 'perm', name: 'Пермь' },
  { id: 'orel', name: 'Оренбург' },
  { id: 'srt', name: 'Саратов' },
  { id: 'toly', name: 'Тольятти' },
  { id: 'kirov', name: 'Киров' },
  { id: 'kndr', name: 'Краснодар' },
  { id: 'sochi', name: 'Сочи' },
  { id: 'vor', name: 'Воронеж' },
  { id: 'yar', name: 'Ярославль' },
  { id: 'tver', name: 'Тверь' },
  { id: 'lipsk', name: 'Липецк' },
  { id: 'tula', name: 'Тула' },
  { id: 'kalug', name: 'Калуга' },
  { id: 'ryaz', name: 'Рязань' },
  { id: 'smol', name: 'Смоленск' },
  { id: 'kursk', name: 'Курск' },
  { id: 'bel', name: 'Белгород' },
  { id: 'vldk', name: 'Владикавказ' },
  { id: 'nalc', name: 'Нальчик' },
  { id: 'mayk', name: 'Майкоп' },
  { id: 'cher', name: 'Черкесск' },
  { id: 'elst', name: 'Элиста' },
  { id: 'astr', name: 'Астрахань' },
  { id: 'mah', name: 'Махачкала' },
  { id: 'groz', name: 'Грозный' },
  { id: 'stav', name: 'Ставрополь' },
  { id: 'volzh', name: 'Волжский' },
  { id: 'tagan', name: 'Таганрог' },
  { id: 'shah', name: 'Шахты' },
  { id: 'novoch', name: 'Новочеркасск' },
  { id: 'barn', name: 'Барнаул' },
  { id: 'brsk', name: 'Брянск' },
  { id: 'nvrsk', name: 'Новороссийск' },
  { id: 'krymsk', name: 'Крымск' },
  { id: 'gelendzh', name: 'Геленджик' },
  { id: 'anapa', name: 'Анапа' },
  { id: 'tuapse', name: 'Туапсе' },
  { id: 'armavir', name: 'Армавир' },
  { id: 'kolomna', name: 'Коломна' },
  { id: 'zhukovsky', name: 'Жуковский' },
  { id: 'odinc', name: 'Одинцово' },
  { id: 'korolyov', name: 'Королёв' },
  { id: 'myt', name: 'Мытищи' },
  { id: 'khim', name: 'Химки' },
  { id: 'balashiha', name: 'Балашиха' },
  { id: 'reutov', name: 'Реутов' },
  { id: 'koteln', name: 'Котельники' },
  { id: 'vidnoye', name: 'Видное' },
  { id: 'domod', name: 'Домодедово' },
  { id: 'troitsk', name: 'Троицк' },
  { id: 'kovrov', name: 'Ковров' },
  { id: 'murom', name: 'Муром' },
  { id: 'vladimir', name: 'Владимир' },
  { id: 'suzdal', name: 'Суздаль' },
  { id: 'alexandrov', name: 'Александров' },
  { id: 'gus-khr', name: 'Гусь-Хрустальный' },
  { id: 'rybinsk', name: 'Рыбинск' },
  { id: 'cherepovets', name: 'Череповец' },
  { id: 'vologda', name: 'Вологда' },
  { id: 'sykt', name: 'Сыктывкар' },
  { id: 'ukhta', name: 'Ухта' },
  { id: 'vorkuta', name: 'Воркута' },
  { id: 'petrozavodsk', name: 'Петрозаводск' },
  { id: 'pskov', name: 'Псков' },
  { id: 'velikiy-novgorod', name: 'Великий Новгород' },
  { id: 'murmansk', name: 'Мурманск' },
  { id: 'apaptity', name: 'Апатиты' },
  { id: 'severomorsk', name: 'Североморск' },
  { id: 'arkhangelsk', name: 'Архангельск' },
  { id: 'severodvinsk', name: 'Северодвинск' },
  { id: 'kaliningrad', name: 'Калининград' },
  { id: 'magadan', name: 'Магадан' },
  { id: 'yakutsk', name: 'Якутск' },
  { id: 'mirniy', name: 'Мирный' },
  { id: 'norylsk', name: 'Норильск' },
  { id: 'anadyr', name: 'Анадырь' },
  { id: 'petropavlovsk', name: 'Петропавловск-Камчатский' },
  { id: 'yuzhno-sakh', name: 'Южно-Сахалинск' },
  { id: 'blagovesh', name: 'Благовещенск' },
  { id: 'bira', name: 'Биробиджан' },
  { id: 'tambov', name: 'Тамбов' },
  { id: 'ulyanovsk', name: 'Ульяновск' },
  { id: 'dimitrovgrad', name: 'Димитровград' },
  { id: 'chuvash', name: 'Чебоксары' },
  { id: 'novocheb', name: 'Новочебоксарск' },
  { id: 'saransk', name: 'Саранск' },
  { id: 'izhevsk', name: 'Ижевск' },
  { id: 'glazov', name: 'Глазов' },
  { id: 'kambarka', name: 'Камбарка' },
  { id: 'sterlitamak', name: 'Стерлитамак' },
  { id: 'neftekamsk', name: 'Нефтекамск' },
  { id: 'salavat', name: 'Салават' },
  { id: 'oktyabrskiy', name: 'Октябрьский' },
  { id: 'shadrinsk', name: 'Шадринск' },
  { id: 'zlatoust', name: 'Златоуст' },
  { id: 'magnitogorsk', name: 'Магнитогорск' },
  { id: 'kopelsk', name: 'Копейск' },
  { id: 'miass', name: 'Миасс' },
  { id: 'ozersk', name: 'Озерск' },
  { id: 'snezhinsk', name: 'Снежинск' },
  { id: 'verhnyaya-salda', name: 'Верхняя Салда' },
  { id: 'nizhnyaya-salda', name: 'Нижняя Салда' },
  { id: 'kamyshlov', name: 'Камышлов' },
  { id: 'novouralsk', name: 'Новоуральск' },
  { id: 'asbest', name: 'Асбест' },
  { id: 'artemovskiy', name: 'Артёмовский' },
  { id: 'bohans', name: 'Богданович' },
  { id: 'suhoy-log', name: 'Сухой Лог' },
  { id: 'kachkanar', name: 'Качканар' },
  { id: 'revda', name: 'Ревда' },
  { id: 'priozyorsk', name: 'Приозерск' },
  { id: 'shlisselburg', name: 'Шлиссельбург' },
  { id: 'sosnovy-bor', name: 'Сосновый Бор' },
  { id: 'vyborg', name: 'Выборг' },
  { id: 'tikhvin', name: 'Тихвин' },
  { id: 'gatchina', name: 'Гатчина' },
  { id: 'kirishi', name: 'Кириши' },
  { id: 'vsevolojsk', name: 'Всеволожск' },
  { id: 'kronstadt', name: 'Кронштадт' },
  { id: 'lomonosov', name: 'Ломоносов' },
  { id: 'pavlovsk', name: 'Павловск' },
  { id: 'pushkin', name: 'Пушкин' },
  { id: 'kolpino', name: 'Колпино' },
  { id: 'petergof', name: 'Петергоф' },
  { id: 'krasnoe-selo', name: 'Красное Село' },
  { id: 'sestroretsk', name: 'Сестрорецк' },
  { id: 'luga', name: 'Луга' },
  { id: 'kingisepp', name: 'Кингисепп' },
  { id: 'slantsy', name: 'Сланцы' },
  { id: 'volkhov', name: 'Волхов' },
  { id: 'nikolskoe', name: 'Никольское' },
  { id: 'kommunar', name: 'Коммунар' },
];

const cargoTypes = [
  { id: 'standard', name: 'Стандартный', description: 'Обычные товары без спец. условий' },
  { id: 'pallets', name: 'Паллеты', description: 'Паллетная перевозка' },
  { id: 'docs', name: 'Документы', description: 'Лёгкие отправления' },
  { id: 'other', name: 'Другое', description: 'Если тип груза нестандартный' },
];

const branches = [
  { id: 'msc', name: 'Филиал Москва', address: 'г. Москва, ул. Тверская, д. 12, стр. 1', phone: '+7 (495) 123-45-67', email: 'moscow@fortunaexpress.ru', lat: 55.7558, lng: 37.6173 },
  { id: 'spb', name: 'Филиал Санкт-Петербург', address: 'г. Санкт-Петербург, пр. Невский, д. 90, стр. 2', phone: '+7 (812) 987-65-43', email: 'spb@fortunaexpress.ru', lat: 59.9343, lng: 30.3351 },
  { id: 'nsk', name: 'Филиал Новосибирск', address: 'г. Новосибирск, ул. Красный проспект, д. 145, стр. 3', phone: '+7 (383) 456-78-90', email: 'nsk@fortunaexpress.ru', lat: 55.0084, lng: 82.9357 },
  { id: 'ekb', name: 'Филиал Екатеринбург', address: 'г. Екатеринбург, ул. Малышева, д. 51, стр. 1', phone: '+7 (343) 321-54-32', email: 'ekb@fortunaexpress.ru', lat: 56.8389, lng: 60.6057 },
  { id: 'nnv', name: 'Филиал Нижний Новгород', address: 'г. Нижний Новгород, ул. Большая Покровская, д. 43, стр. 5', phone: '+7 (831) 234-56-78', email: 'nnv@fortunaexpress.ru', lat: 56.2965, lng: 43.9361 },
  { id: 'kzn', name: 'Филиал Казань', address: 'г. Казань, ул. Баумана, д. 68, стр. 1', phone: '+7 (843) 567-89-01', email: 'kzn@fortunaexpress.ru', lat: 55.8304, lng: 49.0661 },
  { id: 'smr', name: 'Филиал Самара', address: 'г. Самара, ул. Молодогвардейская, д. 144, стр. 2', phone: '+7 (846) 876-54-32', email: 'smr@fortunaexpress.ru', lat: 53.1959, lng: 50.1002 },
  { id: 'rostov', name: 'Филиал Ростов-на-Дону', address: 'г. Ростов-на-Дону, ул. Большая Садовая, д. 76, стр. 1', phone: '+7 (863) 432-10-98', email: 'rostov@fortunaexpress.ru', lat: 47.2221, lng: 39.7188 },
  { id: 'ufa', name: 'Филиал Уфа', address: 'г. Уфа, ул. Ленина, д. 57, стр. 3', phone: '+7 (347) 298-76-54', email: 'ufa@fortunaexpress.ru', lat: 54.7351, lng: 55.9587 },
  { id: 'krasnodar', name: 'Филиал Краснодар', address: 'г. Краснодар, ул. Красная, д. 152, стр. 1', phone: '+7 (861) 267-43-21', email: 'krasnodar@fortunaexpress.ru', lat: 45.0355, lng: 38.9753 },
  { id: 'vlg', name: 'Филиал Волгоград', address: 'г. Волгоград, ул. Мира, д. 27, стр. 4', phone: '+7 (844) 365-87-90', email: 'vlg@fortunaexpress.ru', lat: 48.7071, lng: 44.5035 },
  { id: 'perm', name: 'Филиал Пермь', address: 'г. Пермь, ул. Ленина, д. 73, стр. 2', phone: '+7 (342) 234-56-78', email: 'perm@fortunaexpress.ru', lat: 58.0104, lng: 56.2294 },
];

async function main() {
  console.log('Заполнение БД начальными данными...');

  // Upsert позволяет запускать seed многократно без ошибок дублирования
  for (const city of cities) {
    await prisma.city.upsert({
      where: { id: city.id },
      update: { name: city.name },
      create: city,
    });
  }
  console.log(`Городов добавлено: ${cities.length}`);

  for (const ct of cargoTypes) {
    await prisma.cargoType.upsert({
      where: { id: ct.id },
      update: { name: ct.name, description: ct.description },
      create: ct,
    });
  }
  console.log(`Типов груза добавлено: ${cargoTypes.length}`);

  for (const branch of branches) {
    await prisma.branch.upsert({
      where: { id: branch.id },
      update: branch,
      create: branch,
    });
  }
  console.log(`Филиалов добавлено: ${branches.length}`);

  console.log('Готово!');
}

main()
  .catch((e) => {
    console.error('Ошибка при заполнении БД:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
