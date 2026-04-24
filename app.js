"use strict";
const cards = document.querySelector(".cards");
const btn = document.querySelector(".btn");
const body = document.body;
const modal_overlay = document.getElementById("modalOverlay");
const close_btn = document.getElementById("closeBtn");
let input = document.querySelector(".input");
let form = document.querySelector(".form");
const api =
  "https://restcountries.com/v3.1/all?fields=name,capital,flags,region,population,subregion";

const getCountrydata = async () => {
  try {
    const res = await fetch(api);
    const data = await res.json();
    writeData(data);
  } catch (error) {
    console.error("Xatolik:", error);
  }
};

const writeData = (data) => {
  cards.innerHTML = "";
  data.forEach((item) => {
    const capital = item.capital?.[0] || "No capital";
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
        <div class="box">
          <img src="${item.flags.svg}" alt="${item.name.common}">
        </div>
        <div class="text">
          <h3>${item.name.common}</h3>
          <p><b>Region:</b> ${item.region}</p>
          <p><b>Capital:</b> ${capital}</p>
          <p><b>Population:</b> ${item.population.toLocaleString()}</p>
        </div>
      `;

    card.addEventListener("click", () => {
      document.getElementById("modalFlag").src = item.flags.svg;
      document.getElementById("modalName").innerText = item.name.common;
      document.getElementById("modalRegion").innerText =
        "Region: " + item.region;
      document.getElementById("modalSubRegion").innerText =
        "Subregion: " + (item.subregion || "N/A");
      document.getElementById("modalPop").innerText =
        "Population: " + item.population.toLocaleString();

      modal_overlay.classList.add("open");
    });

    cards.appendChild(card);
  });
};

close_btn.addEventListener("click", () => {
  modal_overlay.classList.remove("open");
});

modal_overlay.addEventListener("click", (e) => {
  if (e.target === modal_overlay) modal_overlay.classList.remove("open");
});

if (localStorage.getItem("mode") === "active") {
  body.classList.add("active");
}

btn.addEventListener("click", () => {
  body.classList.toggle("active");

  if (body.classList.contains("active")) {
    localStorage.setItem("mode", "active");
  } else {
    localStorage.setItem("mode", "light");
  }
});

getCountrydata();

form.addEventListener("submit", (e) => {
  console.log("Событие сработало!");
  e.preventDefault();
  const value = input.value.trim();
  if (!value) return;

  fetch(`https://restcountries.com/v3.1/name/${value}`)
    .then((res) => res.json())
    .then((data) => writeData(data))
    .catch(() => (cards.innerHTML = "<p>Country not found</p>"));
  input.value = "";
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const value = input.value.trim().toLowerCase();

  if (!value) {
    getCountrydata(); // Если поиск пустой, возвращаем все страны
    return;
  }

  try {
    // Используем тот же набор полей, что и в основном запросе
    const res = await fetch(
      `https://restcountries.com/v3.1/name/${value}?fields=name,capital,flags,region,population,subregion`,
    );

    if (!res.ok) throw new Error("Not found"); // Проверка на 404 ошибку

    const data = await res.json();
    writeData(data);
  } catch (error) {
    cards.innerHTML = `<h2 style="color: red; grid-column: 1/-1; text-align: center;">Country not found...</h2>`;
  }

  input.value = "";
});

const regionSelect = document.getElementById("regionSelect");

regionSelect.addEventListener("change", async (e) => {
  const region = e.target.value;
  let url = api;

  if (region !== "all") {
    url = `https://restcountries.com/v3.1/region/${region}?fields=name,capital,flags,region,population,subregion`;
  }

  try {
    const res = await fetch(url);
    const data = await res.json();
    writeData(data);
  } catch (error) {
    console.error("Error filtering regions:", error);
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  ы;
  const value = input.value.trim();

  if (!value) {
    getCountrydata();
    return;
  }

  try {
    const res = await fetch(`https://restcountries.com/v3.1/name/${value}`);

    if (!res.ok) {
      throw new Error("Страна не найдена");
    }
    const data = await res.json();
    writeData(data);
  } catch (error) {
    cards.innerHTML = `
            <div class="error-msg" style="color: white; text-align: center; width: 100%; grid-column: 1/-1;">
                <h2>Сорри, страна "${value}" не найдена... 🏳️‍🌈</h2>
            </div>`;
  }
});

input.addEventListener("input", async (e) => {
  const value = e.target.value.trim();

  if (value.length > 2) {
    const res = await fetch(`https://restcountries.com/v3.1/name/${value}`);
    if (res.ok) {
      const data = await res.json();
      writeData(data);
    }
  } else if (value.length === 0) {
    getCountrydata();
  }
});
