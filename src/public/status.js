const SERVER_API = "";

const mockAPI = {
  "factions": [
    {name: "faction--1", money: 100},
    {name: "faction--2", money: 10000},
    {name: "faction--3", money: 1000000}
  ],
  "war": [
    {attacker: "faction--1", defender: "faction--2"},
    {attacker: "faction--2", defender: "faction--3"}
  ],
  "assault": [
    {name: "assault--1", winner: "faction--1"},
    {name: "assault--2", winner: "faction--2"}
  ],
  "items": [
    {name: "item--1"},
    {name: "item--2"}
  ],
  "base": [
    {name: "base--1", faction: "faction--1"},
    {name: "base--2", faction: "faction--2"}
  ],
  "baseType": [
    {name: "base--1", cost: 12000},
    {name: "base--2", cost: 430000}
  ]
}

let faction;
let war;
let assault;

let items;

let base;
let baseType;

let jsonval;

document.addEventListener("DOMContentLoaded", () => {
  try {
    getElements();
    await fetchValues();
  }catch(error){
    console.error(error);
  }
});

const getElements = () => {
  try {
    faction = document.getElementById("faction-list");
    war = document.getElementById("war-list");
    assault = document.getElementById("assault-list");

    items = document.getElementById("items-list");

    base = document.getElementById("base-list");
    baseType = document.getElementById("basetype-list");

    if(!faction || !war || !assault || !items || !base || !baseType) throw new Error("Undefined elements");
  }catch(error){
    console.error(error);
  }
};


const fetchValues = async() => {
  try {
    let req = await fetch(SERVER_API + "/api/v2/data");

    //let json = await req.json();
    let json = mockAPI;
    jsonval = json;
  }catch(error){
    console.error(error);
  }
};