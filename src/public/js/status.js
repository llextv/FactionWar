import fetchAPI from "./API/API.js";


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
    console.error(error);
  }
};


const fetchValues = async() => {
  try {
    let req = await fetchAPI("/api/v2/data");

    //let json = await req.json();
    let json = mockAPI;
    jsonval = json;
    applyValues();
  }catch(error){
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
  jsonval["wars"].forEach(element => {
    let el = document.createElement("li");
    el.innerText = element.attacker + " vs " + element.defender;
    war.appendChild(el);
  });

  // assault
  jsonval["assaults"].forEach(element => {
    let el = document.createElement("li");
    el.innerText = element.name;
    assault.appendChild(el);
  });
  
  // items
  jsonval["items"].forEach(element => {
    let el = document.createElement("li");
    el.innerText = element.name;
    items.appendChild(el);
  });

  // bases
  jsonval["bases"].forEach(element => {
    let el = document.createElement("li");
    el.innerText = element.name;
    base.appendChild(el);
  });

  // basetypes
  jsonval["baseTypes"].forEach(element => {
    let el = document.createElement("li");
    el.innerText = element.name;
    baseType.appendChild(el);
  });

  console.log("[LOG] - All data loaded");
}