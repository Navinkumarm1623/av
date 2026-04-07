// Show current date/time — confirms the page is live
const cards = document.querySelectorAll('.card');
const timeCard = document.createElement('div');
timeCard.className = 'card';
timeCard.innerHTML = `<span class="label">Loaded at</span> ${new Date().toLocaleTimeString()}`;
cards[cards.length - 1].after(timeCard);
