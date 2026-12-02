function setStatus(text) {
  document.getElementById('status').textContent = text;
}

const UNIT_LABELS = { g: 'г', ml: 'мл', pcs: 'шт' };

function formatAmount(amount, unit) {
  const number = Number(amount);
  const pretty = Number.isInteger(number) ? number : number.toFixed(2);
  return `${pretty} ${UNIT_LABELS[unit] || unit}`;
}

function renderRecipe(recipe) {
  document.getElementById('title').textContent = recipe.title;

  if (recipe.image_url) {
    const photo = document.getElementById('photo');
    photo.src = recipe.image_url;
    photo.alt = recipe.title;
    photo.hidden = false;
  }

  const meta = [];
  if (recipe.cooking_time_min) meta.push(`${recipe.cooking_time_min} хв`);
  if (recipe.calories) meta.push(`${recipe.calories} ккал`);
  if (recipe.servings) meta.push(`порцій: ${recipe.servings}`);
  document.getElementById('meta').textContent = meta.join(' · ');

  const categories = recipe.categories.map((item) => item.name).join(', ');
  document.getElementById('categories').textContent = categories
    ? `Категорії: ${categories}`
    : '';

  const tags = recipe.diet_tags.map((item) => item.name).join(', ');
  document.getElementById('tags').textContent = tags
    ? `Обмеження: ${tags}`
    : '';

  document.getElementById('description').textContent = recipe.description || '';
  document.getElementById('instructions').textContent =
    recipe.instructions || 'Інструкція не заповнена.';

  const list = document.getElementById('ingredients');
  if (recipe.ingredients.length === 0) {
    const item = document.createElement('li');
    item.textContent = 'Інгредієнти не вказані.';
    list.append(item);
  } else {
    recipe.ingredients.forEach((ingredient) => {
      const item = document.createElement('li');
      item.textContent =
        `${ingredient.product} - ${formatAmount(ingredient.amount, ingredient.unit)}`;
      list.append(item);
    });
  }

  document.getElementById('recipe').hidden = false;
}

async function loadRecipe() {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) {
    setStatus('Рецепт не вказано.');
    return;
  }

  setStatus('Завантаження…');
  try {
    const res = await apiFetch(`/recipes/${id}/`);
    if (res.status === 404) {
      setStatus('Рецепт не знайдено або він ще не схвалений.');
      return;
    }
    if (!res.ok) {
      setStatus('Не вдалося завантажити рецепт.');
      return;
    }
    const recipe = await res.json();
    setStatus('');
    renderRecipe(recipe);
  } catch {
    setStatus('Помилка з’єднання з сервером.');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  void loadRecipe();
});
