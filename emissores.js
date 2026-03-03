"use strict";

// Lista de emissores (colaboradores que podem criar solicitações)
const EMISSORES = [
  "Andreza",
  "Barbara",
  "Cecilia",
  "Cynthia",
  "Elaine",
  "Elisangela",
  "Geovanna",
  "Juliana",
  "Juliane",
  "Milene",
  "Renan",
  "Sthefanie",
  "Tamires",
  "Thiago",
].sort((a, b) => a.localeCompare(b, "pt-BR"));

window.EMISSORES = EMISSORES;