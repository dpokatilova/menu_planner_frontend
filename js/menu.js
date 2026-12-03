requireAuth();

let currentMenu = null;

function setStatus(id, text) {
  document.getElementById(id).textContent = text;
}

async function loadMenus() {
  const list = document.getElementById('menu-list');
  list.textContent = '';

  const res = await apiFetch('/menus/');
  if (!res.ok) return;
  const data = await res.json();

  if (data.count === 0) {
    const item = document.createElement('li');
    item.textContent = 'Меню ще немає. Створіть перше.';
    list.append(item);
    return;
  }

  data.results.forEach((menu) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent =
      `Тиждень з ${menu.week_start} — ${menu.status === 'saved' ? 'збережене' : 'чернетка'}`;
    button.addEventListener('click', () => void openMenu(menu.id));
    item.append(button);
    list.append(item);
  });
}

async function openMenu(id) {
  const res = await apiFetch(`/menus/${id}/`);
  if (!res.ok) {
    setStatus('menu-status', 'Не вдалося відкрити меню.');
    return;
  }
  currentMenu = await res.json();

  document.getElementById('menu-section').hidden = false;
  document.getElementById('menu-title').textContent =
    `Тиждень з ${currentMenu.week_start}`;
  setStatus('menu-status', '');
  document.getElementById('shopping').hidden = true;
  document.getElementById('leftovers').hidden = true;

  fillDays();
  renderTable();
}

function fillDays() {
  const select = document.getElementById('day');
  select.textContent = '';
  for (let i = 0; i < 7; i += 1) {
    const date = addDays(currentMenu.week_start, i);
    const option = document.createElement('option');
    option.value = date;
    option.textContent = `${WEEKDAYS[i]}, ${date}`;
    select.append(option);
  }
}

function findItem(date, meal) {
  return currentMenu.items.find(
    (item) => item.date === date && item.meal_type === meal,
  );
}

function renderTable() {
  const table = document.getElementById('menu-table');
  table.textContent = '';

  const head = table.insertRow();
  head.insertCell().textContent = 'День';
  Object.values(MEAL_LABELS).forEach((label) => {
    head.insertCell().textContent = label;
  });

  for (let i = 0; i < 7; i += 1) {
    const date = addDays(currentMenu.week_start, i);
    const row = table.insertRow();
    row.insertCell().textContent = WEEKDAYS[i];

    Object.keys(MEAL_LABELS).forEach((meal) => {
      const cell = row.insertCell();
      const item = findItem(date, meal);
      if (!item) {
        cell.textContent = '—';
        return;
      }
      const name = document.createElement('span');
      name.textContent = item.recipe_title;

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.title = 'Прибрати';
      remove.addEventListener('click', () => void removeItem(item.id));

      cell.append(name, ' ', remove);
    });
  }
}

async function fillRecipes() {
  const res = await apiFetch('/recipes/?page_size=50&ordering=title_lower');
  if (!res.ok) return;
  const data = await res.json();
  const select = document.getElementById('recipe');
  data.results.forEach((recipe) => {
    const option = document.createElement('option');
    option.value = recipe.id;
    option.textContent = recipe.title;
    select.append(option);
  });
}

document.getElementById('create-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const weekStart = document.getElementById('week-start').value;

  const res = await apiFetch('/menus/', {
    method: 'POST',
    body: JSON.stringify({ week_start: weekStart }),
  });
  const data = await res.json();

  if (!res.ok) {
    const message = data.week_start ? data.week_start.join(' ') : 'Не вдалося створити меню.';
    setStatus('create-status', message);
    return;
  }

  setStatus('create-status', '');
  await loadMenus();
  await openMenu(data.id);
});

document.getElementById('add-form').addEventListener('submit', async (event) => {
  event.preventDefault();

  const res = await apiFetch(`/menus/${currentMenu.id}/items/`, {
    method: 'POST',
    body: JSON.stringify({
      recipe: Number(document.getElementById('recipe').value),
      date: document.getElementById('day').value,
      meal_type: document.getElementById('meal').value,
    }),
  });

  if (!res.ok) {
    const data = await res.json();
    const message = Object.values(data).flat().join(' ');
    setStatus('menu-status', message || 'Не вдалося додати рецепт.');
    return;
  }

  setStatus('menu-status', '');
  await openMenu(currentMenu.id);
});

async function removeItem(itemId) {
  const res = await apiFetch(`/menus/${currentMenu.id}/items/${itemId}/`, {
    method: 'DELETE',
  });
  if (res.ok) await openMenu(currentMenu.id);
}

document.getElementById('save-btn').addEventListener('click', async () => {
  const res = await apiFetch(`/menus/${currentMenu.id}/save/`, { method: 'POST' });
  if (!res.ok) {
    const message = Object.values(data).flat().join(' ');
    setStatus('create-status', message || 'Не вдалося створити меню.');
    return;
  }
  setStatus('menu-status', 'Меню збережено в історію.');
  await loadMenus();
});

document.getElementById('shopping-btn').addEventListener('click', async () => {
  const res = await apiFetch(`/menus/${currentMenu.id}/shopping-list/`);
  if (!res.ok) {
    setStatus('menu-status', 'Не вдалося отримати список покупок.');
    return;
  }
  const data = await res.json();

  const list = document.getElementById('shopping-list');
  list.textContent = '';

  if (data.items.length === 0) {
    const item = document.createElement('li');
    item.textContent = 'Меню порожнє.';
    list.append(item);
  } else {
    data.items.forEach((row) => {
      const item = document.createElement('li');
      let text = `${row.product_name} — ${formatAmount(row.amount, row.unit)}`;
      if (row.packages_needed) {
        text += ` (упаковок: ${row.packages_needed})`;
      }
      item.textContent = text;
      list.append(item);
    });
  }

  document.getElementById('shopping').hidden = false;
});

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('week-start').value = nextMonday();
  void fillRecipes();
  void loadMenus();
});

document.getElementById('leftovers-btn').addEventListener('click', async () => {
  const res = await apiFetch(`/menus/${currentMenu.id}/leftovers/`);
  if (!res.ok) {
    setStatus('menu-status', 'Не вдалося розрахувати залишки продуктів.');
    return;
  }
  const data = await res.json();

  const list = document.getElementById('leftovers-list');
  list.textContent = '';

  if (!data.leftovers || data.leftovers.length === 0) {
    const item = document.createElement('li');
    item.textContent = 'Залишків не буде — усі куплені упаковки витратяться повністю.';
    list.append(item);
  } else {
    data.leftovers.forEach((row) => {
      const item = document.createElement('li');
      const name = row.product_name || row.name;
      const line = document.createElement('strong');
      line.textContent = `${name} — залишиться ${formatAmount(row.leftover, row.unit)}`;
      item.append(line);

      if (row.suggestions && row.suggestions.length > 0) {
        const sub = document.createElement('div');
        sub.textContent = 'Що можна приготувати із залишку: ';
        row.suggestions.forEach((recipe, index) => {
          if (index > 0) sub.append(', ');
          const link = document.createElement('a');
          link.href = `recipe.html?id=${recipe.recipe_id}`;
          link.textContent = recipe.title;
          sub.append(link);
        });
        item.append(sub);
      }

      list.append(item);
    });
  }

  document.getElementById('leftovers').hidden = false;
});
