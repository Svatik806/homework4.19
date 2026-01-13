const searchInput = document.getElementById("search");
const loaderText = document.getElementById("loader");
const pokemonList = document.getElementById("pokemonList");
const modal = document.getElementById("modal");
const closeBtn = document.getElementById("closeModal");
const modalBody = document.getElementById("modalBody");

let pokemonsData = [];
closeBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});
searchInput.addEventListener("input", onSearch);

async function getPokemons() {
  try {
    const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=151");
    const data = await response.json();
    const urlsForPokemons = data.results.map((pkmn) =>
      fetch(pkmn.url).then((response) => response.json())
    );
    pokemonsData = await Promise.all(urlsForPokemons);
    renderPokemons(pokemonsData);
    loaderText.textContent = "";
  } catch (error) {
    console.error(error);
    loaderText.textContent = "Помилка при завантаженні";
  }
}

function renderPokemons(pokemons) {
  pokemonList.innerHTML = "";

  pokemons.forEach((pokemon) => {
    const card = document.createElement("div");
    card.classList.add("card");

    const types = pokemon.types.map((type) => type.type.name).join(", ");

    card.innerHTML = `
    <img src="${pokemon.sprites.front_default}">
    <h3>${pokemon.name}</h3>
    <p>${types}</p>`;

    card.addEventListener("click", () => {
      openModal(pokemon);
    });

    pokemonList.appendChild(card);
  });
}

async function getPokemonById(id) {
  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon-species/${id}`
    );
    const data = await response.json();

    const entry = data.flavor_text_entries.find(
      (e) => e.language.name === "en"
    );
    return entry.flavor_text.replace(/\n|\f/g, " ");
  } catch (error) {
    console.error(error);
    loaderText.textContent = "Помилка при завантаженні";
  }
}

async function openModal(pokemon) {
  modal.classList.remove("hidden");
  modalBody.textContent = "Завантаження покемона";

  try {
    const description = await getPokemonById(pokemon.id);
    modalBody.innerHTML = `
    <h2>${pokemon.name.toUpperCase()}</h2>
<img src="${pokemon.sprites.front_default}">
<p>${description}</p>
    `;
  } catch (error) {
    console.error(error);
    modalBody.textContent = "Помилка при завантаженні";
  }
}

function closeModal() {
  modal.classList.add("hidden");
}

function onSearch(event) {
  const value = event.target.value.toLowerCase();
  const filtered = pokemonsData.filter((pokemon) =>
    pokemon.name.includes(value)
  );
  renderPokemons(filtered);
}

getPokemons();
