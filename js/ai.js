requireAuth();

function setStatus(text) {
  document.getElementById('status').textContent = text;
}

function showError(message) {
  const box = document.getElementById('error-box');
  if (!message) {
    box.hidden = true;
    box.textContent = '';
    return;
  }
  box.textContent = message;
  box.hidden = false;
}

async function fillDietTags() {
  const res = await apiFetch('/diet-tags/');
  if (!res.ok) return;
  const tags = await res.json();
  const box = document.getElementById('diet_tags');

  tags.forEach((tag) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'diet_tag';
    input.value = tag.slug;
    label.append(input, ' ', tag.name);
    box.append(label);
  });
}

function renderRecommendationCard(recipe) {
  const card = document.createElement('article');
  card.className = 'card';

  const link = document.createElement('a');
  link.href = `recipe.html?id=${recipe.id}`;
  link.textContent = recipe.title;

  const title = document.createElement('h2');
  title.append(link);
  card.append(title);

  if (recipe.reason) {
    const reason = document.createElement('p');
    reason.textContent = recipe.reason;
    card.append(reason);
  }

  return card;
}

document.getElementById('ai-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  showError('');

  const query = document.getElementById('query').value.trim();
  if (!query) {
    showError('Введіть текстовий запит для підбору.');
    return;
  }

  const payload = {
    query,
    count: Number(document.getElementById('count').value),
  };

  const maxCalories = document.getElementById('max_calories').value;
  if (maxCalories) {
    payload.max_calories = Number(maxCalories);
  }

  const dietTags = [
    ...document.querySelectorAll('input[name="diet_tag"]:checked'),
  ].map((input) => input.value);
  if (dietTags.length) {
    payload.diet_tags = dietTags;
  }

  const submitBtn = document.getElementById('submit-btn');
  const resultsSection = document.getElementById('results-section');
  const recipesContainer = document.getElementById('recipes');

  submitBtn.disabled = true;
  resultsSection.hidden = true;
  recipesContainer.textContent = '';
  setStatus('Підбираємо рецепти…');

  try {
    const res = await apiFetch('/ai/recommendations/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (res.status === 429) {
      setStatus('');
      showError('Забагато запитів до AI. Спробуйте трохи пізніше.');
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      setStatus('');
      const message = data.detail || Object.values(data).flat().join(' ');
      showError(message || 'Не вдалося отримати рекомендації.');
      return;
    }

    setStatus('');
    const disclaimerEl = document.getElementById('disclaimer');
    if (data.ai_used === false) {
      disclaimerEl.textContent =
        'AI зараз недоступний, показано рецепти за фільтрами.';
    } else {
      disclaimerEl.textContent = data.disclaimer || '';
    }

    if (!data.recipes || data.recipes.length === 0) {
      setStatus('Підходящих рецептів у каталозі не знайдено.');
      return;
    }

    data.recipes.forEach((recipe) => {
      recipesContainer.append(renderRecommendationCard(recipe));
    });
    resultsSection.hidden = false;
  } catch {
    setStatus('');
    showError('Помилка з’єднання з сервером.');
  } finally {
    submitBtn.disabled = false;
  }
});

document.addEventListener('DOMContentLoaded', () => {
  void fillDietTags();
});
