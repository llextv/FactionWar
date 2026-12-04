import fetchAPI from "./API/API.js";
import modal from "./utils/modal.js";


let faction;
let war;
let assault;

let items;

let base;
let baseType;

let jsonval;

document.addEventListener("DOMContentLoaded", async () => {
  try {
    getElements();
    await fetchValues();
  }catch(error){
    modal.toggleModal(error);
    console.error(error);
  }
});

const getElements = () => {
  try {
    faction = document.querySelector(".faction-list");
    war = document.querySelector(".war-list");
    assault = document.querySelector(".assault-list");

    items = document.querySelector(".items-list");

    base = document.querySelector(".base-list");
    baseType = document.querySelector(".basetype-list");

    if(!faction || !war || !assault || !items || !base || !baseType) throw new Error("Undefined elements");
  }catch(error){
    modal.toggleModal(error);
    console.error(error);
  }
};


const fetchValues = async() => {
  try {
    let res = await fetchAPI("/statsstatus");

    jsonval = res;
    applyValues();
  }catch(error){
    modal.toggleModal(error);
    console.error(error);
  }
};

const applyValues = () => {
  if(!jsonval) throw new Error("Unable to fetch values");

  // factions
  jsonval["factions"].forEach(element => {
    let el = document.createElement("li");
    el.innerText = element.name;
    faction.appendChild(el);
  });

  // faction wars
  jsonval["war"].forEach(element => {
    let el = document.createElement("li");
    el.innerText = element.attackerFaction.name + " vs " + element.defenderFaction.name;
    war.appendChild(el);
  });

  // assault
  jsonval["assault"].forEach(element => {
    let el = document.createElement("li");
    el.innerText = element.warId;
    assault.appendChild(el);
  });
  
  // items
  jsonval["items"].forEach(element => {
    let el = document.createElement("li");
    el.innerText = element.name;
    items.appendChild(el);
  });

  // bases
  jsonval["base"].forEach(element => {
    let el = document.createElement("li");
    el.innerText = element.typeId + " - " + element.type.type;
    base.appendChild(el);
  });

  // basetypes
  jsonval["basetype"].forEach(element => {
    let el = document.createElement("li");
    el.innerText = element.type;
    baseType.appendChild(el);
  });

  console.log("[LOG] - All data loaded");
}