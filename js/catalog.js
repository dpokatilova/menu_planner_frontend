const PAGE_SIZE = 12;
let currentPage = 1;
let totalPages = 1;

function setStatus(text) {
  document.getElementById('status').textContent = text;
}

function buildQuery() {
  const params = new URLSearchParams();

  const fields = {
    search: document.getElementById('search').value.trim(),
    category: document.getElementById('category').value,
    max_time: document.getElementById('max_time').value,
    max_calories: document.getElementById('max_calories').value,
    ordering: document.getElementById('ordering').value,
  };
  for (const [key, value] of Object.entries(fields)) {
    if (value) params.set(key, value);
  }

  // кілька обмежень передаються через кому: рецепт має мати всі
  const dietTags = [
    ...document.querySelectorAll('input[name="diet_tag"]:checked'),
  ].map((input) => input.value);
  if (dietTags.length) params.set('diet_tag', dietTags.join(','));

  params.set('page', String(currentPage));
  params.set('page_size', String(PAGE_SIZE));
  return params.toString();
}

function recipeCard(recipe) {
  const card = document.createElement('article');
  card.className = 'card';

  const link = document.createElement('a');
  link.href = `recipe.html?id=${recipe.id}`;
  link.textContent = recipe.title;

  const title = document.createElement('h2');
  title.append(link);

  const meta = document.createElement('p');
  const parts = [];
  if (recipe.cooking_time_min) parts.push(`${recipe.cooking_time_min} хв`);
  if (recipe.calories) parts.push(`${recipe.calories} ккал`);
  meta.textContent = parts.join(' · ');

  const tags = document.createElement('p');
  tags.textContent = recipe.diet_tags.map((tag) => tag.name).join(', ');

  card.append(title, meta, tags);
  return card;
}

async function loadRecipes() {
  setStatus('Завантаження…');
  const container = document.getElementById('recipes');
  container.textContent = '';

  try {
    const res = await apiFetch(`/recipes/?${buildQuery()}`);
    if (!res.ok) {
      setStatus('Не вдалося завантажити рецепти.');
      return;
    }
    const data = await res.json();

    totalPages = Math.max(1, Math.ceil(data.count / PAGE_SIZE));
    document.getElementById('prev').disabled = !data.previous;
    document.getElementById('next').disabled = !data.next;
    document.getElementById('page-info').textContent =
      `Сторінка ${currentPage} з ${totalPages}`;

    if (data.count === 0) {
      setStatus('Нічого не знайдено.');
      return;
    }

    setStatus(`Знайдено рецептів: ${data.count}`);
    data.results.forEach((recipe) => container.append(recipeCard(recipe)));
  } catch {
    setStatus('Помилка з’єднання з сервером.');
  }
}

async function fillCategories() {
  const res = await apiFetch('/categories/');
  if (!res.ok) return;
  const categories = await res.json();
  const select = document.getElementById('category');
  categories.forEach((category) => {
    const option = document.createElement('option');
    option.value = category.slug;
    option.textContent = category.name;
    select.append(option);
  });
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

document.getElementById('filters').addEventListener('submit', (event) => {
  event.preventDefault();
  currentPage = 1;
  void loadRecipes();
});

document.getElementById('reset').addEventListener('click', () => {
  document.getElementById('filters').reset();
  currentPage = 1;
  void loadRecipes();
});

document.getElementById('prev').addEventListener('click', () => {
  if (currentPage > 1) {
    currentPage -= 1;
    void loadRecipes();
  }
});

document.getElementById('next').addEventListener('click', () => {
  if (currentPage < totalPages) {
    currentPage += 1;
    void loadRecipes();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  void fillCategories();
  void fillDietTags();
  void loadRecipes();
});
