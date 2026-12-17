// 1. Vlastní typy a struktura jednoho záznamu
type Kategorie = "Rekreační" | "Pokročilý" | "Výkonnostní" | "Elitní";
type Razeni = "rychlost-sestupne" | "rychlost-vzestupne" | "jmeno";

interface Disciplina {
  id: string;
  nazev: string;
  metry: number;
}

interface ZaznamBehu {
  jmeno: string;
  disciplina: string;
  metry: number;
  casSekundy: number;
  rychlost: number; // km/h
  tempo: number;    // sekundy na 1 km
  kategorie: Kategorie;
}

// 2. Pole objektů: nabídka disciplín a paměť aplikace
const discipliny: Disciplina[] = [
  { id: "1500", nazev: "1 500 m", metry: 1500 },
  { id: "3000", nazev: "3 000 m", metry: 3000 },
  { id: "5000", nazev: "5 km", metry: 5000 },
  { id: "10000", nazev: "10 km", metry: 10000 },
  { id: "pulmaraton", nazev: "Půlmaraton", metry: 21097.5 },
  { id: "maraton", nazev: "Maraton", metry: 42195 }
];

const zaznamy: ZaznamBehu[] = [];

const stylyKategorii: Record<Kategorie, string> = {
  "Rekreační": "text-bg-secondary",
  "Pokročilý": "text-bg-info",
  "Výkonnostní": "text-bg-warning",
  "Elitní": "text-bg-danger"
};

// 3. Funkce pro výpočty a kategorii
function vypocitejRychlost(metry: number, sekundy: number): number {
  return (metry / 1000) / (sekundy / 3600);
}

function vypocitejTempo(metry: number, sekundy: number): number {
  return sekundy / (metry / 1000);
}

function urciKategorii(rychlost: number): Kategorie {
  if (rychlost < 10) {
    return "Rekreační";
  }
  if (rychlost < 14) {
    return "Pokročilý";
  }
  if (rychlost < 18) {
    return "Výkonnostní";
  }
  return "Elitní";
}

function dvouciferne(cislo: number): string {
  return String(cislo).padStart(2, "0");
}

function formatCas(celkemSekund: number): string {
  const hodiny = Math.floor(celkemSekund / 3600);
  const minuty = Math.floor((celkemSekund % 3600) / 60);
  const sekundy = celkemSekund % 60;
  if (hodiny > 0) {
    return `${hodiny}:${dvouciferne(minuty)}:${dvouciferne(sekundy)}`;
  }
  return `${minuty}:${dvouciferne(sekundy)}`;
}

function formatTempo(sekundyNaKm: number): string {
  const zaokrouhleno = Math.round(sekundyNaKm);
  const minuty = Math.floor(zaokrouhleno / 60);
  const sekundy = zaokrouhleno % 60;
  return `${minuty}:${dvouciferne(sekundy)} /km`;
}

// 4. Přístup k HTML prvkům (typování DOM)
const formular = document.querySelector("#beh-form") as HTMLFormElement;
const jmenoInput = document.querySelector("#jmeno") as HTMLInputElement;
const disciplinaSelect = document.querySelector("#disciplina") as HTMLSelectElement;
const hodinyInput = document.querySelector("#hodiny") as HTMLInputElement;
const minutyInput = document.querySelector("#minuty") as HTMLInputElement;
const sekundyInput = document.querySelector("#sekundy") as HTMLInputElement;
const razeniInput = document.querySelector("#razeni") as HTMLSelectElement;
const radky = document.querySelector("#radky") as HTMLTableSectionElement;
const tabulka = document.querySelector("#tabulka") as HTMLTableElement;
const prazdne = document.querySelector("#prazdne") as HTMLParagraphElement;
const pocet = document.querySelector("#pocet") as HTMLParagraphElement;
const stav = document.querySelector("#stav") as HTMLParagraphElement;
const vymazat = document.querySelector("#vymazat") as HTMLButtonElement;

if (!formular || !jmenoInput || !disciplinaSelect || !hodinyInput ||
    !minutyInput || !sekundyInput || !razeniInput || !radky ||
    !tabulka || !prazdne || !pocet || !stav || !vymazat) {
  throw new Error("V HTML chybí některý požadovaný prvek.");
}

// Nabídka disciplín se naplní z pole objektů
discipliny.forEach((d: Disciplina) => {
  const option = document.createElement("option");
  option.value = d.id;
  option.textContent = d.nazev;
  disciplinaSelect.appendChild(option);
});
disciplinaSelect.value = "5000";

function nastavStav(text: string, chyba: boolean = false): void {
  stav.textContent = text;
  stav.classList.toggle("alert-danger", chyba);
  stav.classList.toggle("alert-primary", !chyba);
}

// 5. Seřazení pole podle vybrané možnosti
function seradZaznamy(): void {
  const razeni = razeniInput.value as Razeni;
  if (razeni === "rychlost-sestupne") {
    zaznamy.sort((a, b) => b.rychlost - a.rychlost);
  } else if (razeni === "rychlost-vzestupne") {
    zaznamy.sort((a, b) => a.rychlost - b.rychlost);
  } else {
    zaznamy.sort((a, b) =>
      a.jmeno.localeCompare(b.jmeno, "cs", { sensitivity: "base" })
    );
  }
}

// 6. Zobrazení celého pole v tabulce
function vykresliTabulku(): void {
  seradZaznamy();
  radky.replaceChildren();

  zaznamy.forEach((zaznam: ZaznamBehu, index: number) => {
    const tr = document.createElement("tr");
    const hodnoty: string[] = [
      String(index + 1),
      zaznam.jmeno,
      zaznam.disciplina,
      formatCas(zaznam.casSekundy),
      formatTempo(zaznam.tempo),
      `${zaznam.rychlost.toFixed(1).replace(".", ",")} km/h`
    ];

    hodnoty.forEach((hodnota: string, sloupec: number) => {
      const td = document.createElement("td");
      td.textContent = hodnota;
      if (sloupec === 1) {
        td.classList.add("fw-semibold");
      }
      if (sloupec === 5) {
        td.classList.add("fw-bold", "text-danger");
      }
      tr.appendChild(td);
    });

    const tdKategorie = document.createElement("td");
    const odznak = document.createElement("span");
    odznak.className = `badge ${stylyKategorii[zaznam.kategorie]}`;
    odznak.textContent = zaznam.kategorie;
    tdKategorie.appendChild(odznak);
    tr.appendChild(tdKategorie);

    radky.appendChild(tr);
  });

  const n = zaznamy.length;
  pocet.textContent = `${n} ${n === 1 ? "výkon" : n >= 2 && n <= 4 ? "výkony" : "výkonů"}`;
  tabulka.hidden = n === 0;
  prazdne.hidden = n !== 0;
}

// 7. Odeslání formuláře
formular.addEventListener("submit", (udalost: SubmitEvent): void => {
  udalost.preventDefault();

  const jmeno = jmenoInput.value.trim();
  const hodiny = hodinyInput.valueAsNumber;
  const minuty = minutyInput.valueAsNumber;
  const sekundy = sekundyInput.valueAsNumber;
  const disciplina = discipliny.find((d: Disciplina) => d.id === disciplinaSelect.value);

  if (jmeno.length === 0 || disciplina === undefined) {
    nastavStav("Zadejte jméno a vyberte disciplínu.", true);
    return;
  }

  if (
    !Number.isInteger(hodiny) || hodiny < 0 ||
    !Number.isInteger(minuty) || minuty < 0 || minuty > 59 ||
    !Number.isInteger(sekundy) || sekundy < 0 || sekundy > 59
  ) {
    nastavStav("Čas zadejte v celých číslech: minuty a sekundy 0 až 59.", true);
    return;
  }

  const casSekundy = hodiny * 3600 + minuty * 60 + sekundy;
  if (casSekundy <= 0) {
    nastavStav("Čas musí být větší než nula.", true);
    return;
  }

  const rychlost = vypocitejRychlost(disciplina.metry, casSekundy);
  const tempo = vypocitejTempo(disciplina.metry, casSekundy);
  if (!Number.isFinite(rychlost) || rychlost <= 0 || !Number.isFinite(tempo)) {
    nastavStav("Z těchto údajů nelze vypočítat platný výsledek.", true);
    return;
  }

  const zaznam: ZaznamBehu = {
    jmeno,
    disciplina: disciplina.nazev,
    metry: disciplina.metry,
    casSekundy,
    rychlost,
    tempo,
    kategorie: urciKategorii(rychlost)
  };

  zaznamy.push(zaznam);
  vykresliTabulku();
  nastavStav(
    `${jmeno}: ${disciplina.nazev} za ${formatCas(casSekundy)}, tempo ${formatTempo(tempo)} ` +
    `(${zaznam.kategorie}). Výkon přidán.`
  );
  formular.reset();
  disciplinaSelect.value = "5000";
  jmenoInput.focus();
});

// 8. Řazení a vymazání záznamů
razeniInput.addEventListener("change", (): void => {
  vykresliTabulku();
});

vymazat.addEventListener("click", (): void => {
  zaznamy.length = 0;
  vykresliTabulku();
  nastavStav("Všechny výkony byly vymazány.");
});

// První vykreslení při načtení stránky
vykresliTabulku();
