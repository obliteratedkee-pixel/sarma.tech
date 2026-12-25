<?php
declare(strict_types=1);

// Настройки: куда приходят заявки и от чьего имени уходит письмо.
// MAIL_FROM: ящик на домене сайта, иначе письма могут попадать в спам.
const MAIL_TO = 'krikun_evgenii@bk.ru';
const MAIL_FROM = '';   // например: site@ваш-домен.ru

const PACKAGES = ['Сезонный, лето', 'Сезонный, зима', 'Сервис', 'Расширенный', 'На нашей базе'];

function finish(string $page): never
{
    header('Location: ' . $page, true, 303);
    exit;
}

// Строка из формы: без управляющих символов, с ограничением длины
function field(string $key, int $max, bool $multiline = false): string
{
    $value = $_POST[$key] ?? '';
    if (!is_string($value) || !preg_match('//u', $value)) {
        return '';
    }
    $value = $multiline
        ? preg_replace('/[^\P{C}\n\t]/u', '', str_replace("\r\n", "\n", $value))
        : preg_replace('/\p{C}+/u', ' ', $value);
    preg_match('/^.{0,' . $max . '}/su', trim((string) $value), $m);
    return $m[0] ?? '';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    finish('index.html#request-form');
}
if (field('website', 200) !== '') {
    finish('thanks.html');   // бот попался в ловушку, письмо не шлём
}

$name = field('name', 100);
$company = field('company', 150);
$contact = field('contact', 150);
$package = field('package', 50);
$message = field('message', 3000, true);

$isEmail = filter_var($contact, FILTER_VALIDATE_EMAIL) !== false;
$isPhone = strlen((string) preg_replace('/\D/', '', $contact)) >= 5;
if ($name === '' || !($isEmail || $isPhone) || field('consent', 1) !== '1') {
    finish('error.html');
}

$body = implode("\n", [
    'Имя: ' . $name,
    'Предприятие: ' . ($company ?: 'не указано'),
    'Контакт: ' . $contact,
    'Пакет: ' . (in_array($package, PACKAGES, true) ? $package : 'не выбран'),
    '',
    'Техника:',
    $message ?: 'не указано',
    '',
    'Согласие на обработку персональных данных: получено ' . gmdate('d.m.Y H:i') . ' UTC',
]);

$headers = [
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => 'base64',
];
if (MAIL_FROM !== '') {
    $headers['From'] = MAIL_FROM;
}
if ($isEmail) {
    $headers['Reply-To'] = $contact;
}

$subject = '=?UTF-8?B?' . base64_encode('Запрос с сайта САРМА ТЕХ') . '?=';
finish(mail(MAIL_TO, $subject, chunk_split(base64_encode($body)), $headers) ? 'thanks.html' : 'error.html');
