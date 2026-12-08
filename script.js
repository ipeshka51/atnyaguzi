document.querySelectorAll('.slider').forEach((slider) => {
    const slides = slider.querySelectorAll('.slide');
    const prevBtn = slider.querySelector('.prev');
    const nextBtn = slider.querySelector('.next');
    const counter = slider.querySelector('.slider-counter');
    let currentIndex = 0;

    function updateSlider(index) {
        slides.forEach((slide) => slide.classList.remove('active'));
        slides[index].classList.add('active');
        if (counter) {
            counter.textContent = `${index + 1} / ${slides.length}`;
        }
    }

    prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
        updateSlider(currentIndex);
    });

    nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % slides.length;
        updateSlider(currentIndex);
    });
});
const mapFrame = document.getElementById('yandex-map');
if (mapFrame) {
    const domain = 'yandex' + '.' + 'ru';
    const path = '/map-widget/v1/?ll=56.971838%2C56.547815&z=14&pt=56.971838%2C56.547815%2Cpm2blm';
    mapFrame.src = 'https://' + domain + path;
}
// Превью выбранного фото
const photoInput = document.getElementById('photo-input');
const photoPreview = document.getElementById('photo-preview');

if (photoInput && photoPreview) {
    photoInput.addEventListener('change', () => {
        const file = photoInput.files[0];
        if (file) {
            photoPreview.src = URL.createObjectURL(file);
            photoPreview.style.display = 'block';
        } else {
            photoPreview.style.display = 'none';
        }
    });
}

// Отправка формы (текста или фото с подписью) в Telegram
const suggestForm = document.getElementById('suggest-form');
const formStatus = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');

const BOT_TOKEN = '9132496066:AAG-_W4ke4r0H3VtuSOvHTTLpgOZ0riIGNM';
const CHAT_ID = '6379758482';

if (suggestForm) {
    suggestForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка...';

        const name = suggestForm.elements['name'].value;
        const category = suggestForm.elements['category'].value;
        const message = suggestForm.elements['message'].value;
        const photoFile = photoInput ? photoInput.files[0] : null;

        const text = `📩 <b>Новое предложение для сайта Атнягузи!</b>\n\n` +
                     `👤 <b>От кого:</b> ${name}\n` +
                     `📂 <b>Раздел:</b> ${category}\n` +
                     `💬 <b>Текст:</b>\n${message}`;

        try {
            const tgHost = 'api.telegram' + '.' + 'org';
            let response;

            if (photoFile) {
                const formData = new FormData();
                formData.append('chat_id', CHAT_ID);
                formData.append('photo', photoFile);
                formData.append('caption', text);
                formData.append('parse_mode', 'HTML');

                response = await fetch(`https://${tgHost}/bot${BOT_TOKEN}/sendPhoto`, {
                    method: 'POST',
                    body: formData
                });
            } else {
                response = await fetch(`https://${tgHost}/bot${BOT_TOKEN}/sendMessage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chat_id: CHAT_ID,
                        text: text,
                        parse_mode: 'HTML'
                    })
                });
            }

            const result = await response.json();

            if (result.ok) {
                formStatus.style.color = '#16a34a';
                formStatus.textContent = 'Отправлено! Сообщение прилетело в Telegram.';
                suggestForm.reset();
                if (photoPreview) photoPreview.style.display = 'none';
            } else {
                formStatus.style.color = '#dc2626';
                formStatus.textContent = 'Ошибка Telegram API. Проверь, нажал ли ты /start в боте.';
            }
        } catch (error) {
            formStatus.style.color = '#dc2626';
            formStatus.textContent = 'Ошибка сети. Проверь интернет или VPN.';
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Отправить в Telegram';
        }
    });
}
