requireAuth();

const STATUS_LABELS = {
  pending: 'на перевірці',
  approved: 'схвалено',
  rejected: 'відхилено',
};

let products = [];
let editingId = null;

function setStatus(id, text) {
  document.getElementById(id).textContent = text;
}

// --- довідники ---

async function fillCheckboxes(endpoint, containerId, name) {
  const res = await apiFetch(endpoint);
  if (!res.ok) return;
  const items = await res.json();
  const box = document.getElementById(containerId);
  items.forEach((item) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = name;
    input.value = item.id;
    label.append(input, ' ', item.name);
    box.append(label);
  });
}

async function loadProducts() {
  const res = await apiFetch('/products/?page_size=50');
  if (!res.ok) return;
  const data = await res.json();
  products = data.results;
}

// --- інгредієнти ---

function ingredientRow(productId = '', amount = '') {
  const row = document.createElement('div');
  row.className = 'ingredient-row';

  const select = document.createElement('select');
  select.className = 'ingredient-product';
  select.required = true;
  products.forEach((product) => {
    const option = document.createElement('option');
    option.value = product.id;
    option.dataset.unit = product.unit;
    option.textContent = `${product.name} (${UNIT_LABELS[product.unit] || product.unit})`;
    if (String(product.id) === String(productId)) option.selected = true;
    select.append(option);
  });

  const input = document.createElement('input');
  input.type = 'number';
  input.className = 'ingredient-amount';
  input.min = '0.01';
  input.step = '0.01';
  input.required = true;
  input.placeholder = 'Кількість';
  if (amount) input.value = amount;

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '×';
  remove.addEventListener('click', () => row.remove());

  row.append(select, input, remove);
  return row;
}

function collectIngredients() {
  return [...document.querySelectorAll('.ingredient-row')].map((row) => {
    const select = row.querySelector('.ingredient-product');
    const option = select.options[select.selectedIndex];
    return {
      product: Number(select.value),
      amount: row.querySelector('.ingredient-amount').value,
      unit: option.dataset.unit,
    };
  });
}

// --- форма ---

function checkedValues(name) {
  return [...document.querySelectorAll(`input[name="${name}"]:checked`)]
    .map((input) => Number(input.value));
}

function buildPayload() {
  return {
    title: document.getElementById('title').value.trim(),
    description: document.getElementById('description').value.trim(),
    instructions: document.getElementById('instructions').value.trim(),
    cooking_time_min: Number(document.getElementById('cooking_time_min').value),
    calories: Number(document.getElementById('calories').value),
    servings: Number(document.getElementById('servings').value),
    categories: checkedValues('category'),
    diet_tags: checkedValues('diet_tag'),
    ingredients: collectIngredients(),
  };
}

function resetForm() {
  document.getElementById('recipe-form').reset();
  document.getElementById('ingredients').textContent = '';
  document.getElementById('ingredients').append(ingredientRow());
  editingId = null;
  document.getElementById('form-title').textContent = 'Запропонувати рецепт';
  document.getElementById('submit-btn').textContent = 'Надіслати на перевірку';
  document.getElementById('cancel-btn').hidden = true;
  setStatus('form-status', '');
}

function fillForm(recipe) {
  editingId = recipe.id;
  document.getElementById('title').value = recipe.title;
  document.getElementById('description').value = recipe.description || '';
  document.getElementById('instructions').value = recipe.instructions || '';
  document.getElementById('cooking_time_min').value = recipe.cooking_time_min || '';
  document.getElementById('calories').value = recipe.calories || '';
  document.getElementById('servings').value = recipe.servings || 1;

  const categoryIds = recipe.categories.map((item) => item.id);
  document.querySelectorAll('input[name="category"]').forEach((input) => {
    input.checked = categoryIds.includes(Number(input.value));
  });

  const tagIds = recipe.diet_tags.map((item) => item.id);
  document.querySelectorAll('input[name="diet_tag"]').forEach((input) => {
    input.checked = tagIds.includes(Number(input.value));
  });

  const box = document.getElementById('ingredients');
  box.textContent = '';
  recipe.ingredients.forEach((ingredient) => {
    box.append(ingredientRow(ingredient.product_id, ingredient.amount));
  });

  document.getElementById('form-title').textContent = 'Редагування рецепта';
  document.getElementById('submit-btn').textContent = 'Зберегти зміни';
  document.getElementById('cancel-btn').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- список ---

function recipeBlock(recipe) {
  const block = document.createElement('article');
  block.className = 'card';

  const title = document.createElement('h3');
  title.textContent = recipe.title;

  const status = document.createElement('p');
  status.textContent = `Статус: ${STATUS_LABELS[recipe.status] || recipe.status}`;

  block.append(title, status);

  if (recipe.status === 'rejected' && recipe.review_comment) {
    const comment = document.createElement('p');
    comment.textContent = `Коментар модератора: ${recipe.review_comment}`;
    block.append(comment);
  }

  if (recipe.status !== 'approved') {
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.textContent = 'Редагувати';
    edit.addEventListener('click', () => fillForm(recipe));

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Видалити';
    remove.addEventListener('click', () => void deleteRecipe(recipe.id));

    const actions = document.createElement('p');
    actions.append(edit, ' ', remove);
    block.append(actions);
  } else {
    const link = document.createElement('a');
    link.href = `recipe.html?id=${recipe.id}`;
    link.textContent = 'Подивитися в каталозі';
    const actions = document.createElement('p');
    actions.append(link);
    block.append(actions);
  }

  return block;
}

async function loadMyRecipes() {
  const container = document.getElementById('my-list');
  container.textContent = '';
  setStatus('list-status', 'Завантаження…');

  const res = await apiFetch('/recipes/mine/?page_size=50');
  if (!res.ok) {
    setStatus('list-status', 'Не вдалося завантажити рецепти.');
    return;
  }
  const data = await res.json();

  if (data.count === 0) {
    setStatus('list-status', 'Ви ще не пропонували рецептів.');
    return;
  }

  setStatus('list-status', '');
  data.results.forEach((recipe) => container.append(recipeBlock(recipe)));
}

async function deleteRecipe(id) {
  const res = await apiFetch(`/recipes/mine/${id}/`, { method: 'DELETE' });
  if (res.ok) {
    if (editingId === id) resetForm();
    await loadMyRecipes();
  } else {
    setStatus('list-status', 'Не вдалося видалити рецепт.');
  }
}

// --- події ---

document.getElementById('add-ingredient').addEventListener('click', () => {
  document.getElementById('ingredients').append(ingredientRow());
});

document.getElementById('cancel-btn').addEventListener('click', resetForm);

document.getElementById('recipe-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  setStatus('form-status', 'Надсилання…');

  const endpoint = editingId ? `/recipes/mine/${editingId}/` : '/recipes/';
  const method = editingId ? 'PATCH' : 'POST';

  const res = await apiFetch(endpoint, {
    method,
    body: JSON.stringify(buildPayload()),
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = Object.values(data).flat().join(' ');
    setStatus('form-status', message || 'Не вдалося зберегти рецепт.');
    return;
  }

  resetForm();
  setStatus('form-status', editingId
    ? 'Зміни збережено, рецепт знову на перевірці.'
    : 'Рецепт надіслано на перевірку.');
  await loadMyRecipes();
});

document.addEventListener('DOMContentLoaded', async () => {
  await Promise.all([
    fillCheckboxes('/categories/', 'categories', 'category'),
    fillCheckboxes('/diet-tags/', 'diet_tags', 'diet_tag'),
    loadProducts(),
  ]);
  document.getElementById('ingredients').append(ingredientRow());
  void loadMyRecipes();
});
